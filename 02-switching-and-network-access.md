# Domain 2 – Switching and Network Access (25%)

## 2.1 Switch-to-switch and switch-to-router links

### Layer 2 and Layer 3 physical interfaces (2.1.a)

Catalyst switch ports are **Layer 2 (`switchport`) by default**. **`no switchport`** turns a port on a Layer 3 switch into a **routed port**: no VLAN, no STP, its own IP. Router ports are always Layer 3. A Layer 3 switch routes only after **`ip routing`**.

```ios
SW1(config)#ip routing
SW1(config)#interface GigabitEthernet1/0/48
SW1(config-if)#no switchport
SW1(config-if)#ip address 10.0.12.1 255.255.255.252
SW1(config-if)#no shutdown
```

Verify with `show ip interface brief` and `show interfaces GigabitEthernet1/0/48 switchport` (`Switchport: Disabled`).

### 802.1Q trunks (2.1.b)

802.1Q inserts a **4-byte tag** with a 12-bit VLAN ID. The **native VLAN** (default **VLAN 1**) is sent **untagged** and must match at both ends.

```ios
SW1(config)#interface GigabitEthernet1/0/24
SW1(config-if)#switchport trunk encapsulation dot1q
SW1(config-if)#switchport mode trunk
SW1(config-if)#switchport trunk native vlan 99
SW1(config-if)#switchport trunk allowed vlan 10,20,30,99
```

- `switchport trunk encapsulation dot1q` exists only on older platforms that also support ISL (3560, 3750). There, `switchport mode trunk` with encapsulation left at auto is rejected ("An interface whose trunk encapsulation is "Auto" can not be configured to "trunk" mode"). Switches that support only 802.1Q (for example Catalyst 2960 and most Catalyst 9000 models) do not need it.
- **`switchport trunk allowed vlan 40` replaces the whole list.** Use **`switchport trunk allowed vlan add 40`** to extend it (also `remove`, `except`, `all`, `none`).

**DTP** (Cisco) negotiates trunking:

| Local mode | Far end access | Far end dynamic auto | Far end dynamic desirable | Far end trunk |
| --- | --- | --- | --- | --- |
| access | Access | Access | Access | Mismatch |
| dynamic auto | Access | **Access** | Trunk | Trunk |
| dynamic desirable | Access | Trunk | Trunk | Trunk |
| trunk | Mismatch | Trunk | Trunk | Trunk |

**dynamic auto** waits, **dynamic desirable** asks, so two auto ports never trunk. Current Catalyst switches default to dynamic auto. **`switchport nonegotiate`** stops DTP (use it with `mode trunk` or `mode access`). Best practice: hard-code every port as access or trunk.

```ios
SW1#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      99
Po1         on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/24    10,20,30,99
Po1         10,20,30,99

Port        Vlans allowed and active in management domain
Gi1/0/24    10,20,99
Po1         10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20,99
Po1         10,99
```

| Section | A VLAN missing here means |
| --- | --- |
| Mode / Status | Port not listed: it is not trunking. `on` = `mode trunk`; `desirable`/`auto` = formed by DTP |
| Vlans allowed on trunk | Not in the allowed list |
| Allowed and active | VLAN **not created on this switch** (VLAN 30 above) |
| Forwarding and not pruned | **STP blocks it** on that port (VLAN 20 on Po1), or VTP pruned it |

A **native VLAN mismatch** leaves the trunk up. CDP logs it and Rapid PVST+ blocks both native VLANs on the port (`*PVID_Inc`). Without that protection (for example with STP disabled), untagged frames would leak between the two native VLANs.

```ios
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/24 (99), with SW2 GigabitEthernet1/0/24 (1).
```

### LACP EtherChannel (2.1.c)

EtherChannel bundles up to **8 active links** into one **port-channel**; STP sees one link.

| Mode | Protocol | Forms a channel with |
| --- | --- | --- |
| active | LACP (IEEE 802.3ad) | active or passive |
| passive | LACP | active only |
| desirable | PAgP (Cisco) | desirable or auto |
| auto | PAgP | desirable only |
| on | None (static) | on only |

```ios
SW1(config)#interface range GigabitEthernet1/0/1 - 2
SW1(config-if-range)#channel-group 1 mode active
Creating a port-channel interface Port-channel 1
SW1(config-if-range)#interface port-channel 1
SW1(config-if)#switchport mode trunk
SW1(config-if)#switchport trunk native vlan 99
SW1(config-if)#switchport trunk allowed vlan 10,20,30,99
SW1(config-if)#interface range GigabitEthernet1/0/3 - 4
SW1(config-if-range)#no switchport
SW1(config-if-range)#channel-group 2 mode active
SW1(config-if-range)#interface port-channel 2
SW1(config-if)#no switchport
SW1(config-if)#ip address 10.0.0.1 255.255.255.252
```

- **Layer 2**: configure the port-channel; its settings are copied to the members.
- **Layer 3**: `no switchport` on the members **before** `channel-group`, then the IP on the port-channel. Routers use the same commands.
- **Members must match**: speed, duplex, Layer 2 or Layer 3, access or trunk mode, access VLAN, **allowed VLANs** and **native VLAN**. A member that differs is **suspended** (`s`).
- **Load balancing** is per flow by hash, so one flow uses one link (`port-channel load-balance src-dst-ip`, `show etherchannel load-balance`). The default depends on the platform.
- `on` facing active or passive never forms a channel and can cause a loop or an err-disabled `channel-misconfig` port.

```ios
SW1#show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Number of channel-groups in use: 2
Number of aggregators:           2

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP        Gi1/0/1(P)      Gi1/0/2(s)
2      Po2(RU)         LACP        Gi1/0/3(P)      Gi1/0/4(P)
```

**`SU`** = Layer 2 in use, **`RU`** = Layer 3 in use, `SD` = Layer 2 down. On members, **`P`** = bundled, **`s`** = suspended (settings differ), **`I`** = stand-alone (no LACP partner), **`D`** = down, `H` = hot-standby. Gi1/0/2 is suspended: compare `show run interface` for Gi1/0/1 and Gi1/0/2. `show lacp neighbor` shows the partner.

### Switch virtual interfaces (2.1.d)

```ios
SW1(config)#ip routing
SW1(config)#vlan 10
SW1(config-vlan)#name USERS
SW1(config-vlan)#interface vlan 10
SW1(config-if)#ip address 192.168.10.1 255.255.255.0
SW1(config-if)#no shutdown
```

An SVI is **up/up** only when the **VLAN exists** (and is not shut down), the SVI is not `shutdown`, and at least one **Layer 2 port in the VLAN is up and STP forwarding** (an access port, or a trunk carrying the VLAN).

```ios
SW1#show ip interface brief | include Vlan
Vlan1                  unassigned      YES unset  administratively down down
Vlan10                 192.168.10.1    YES manual up                    up
Vlan30                 192.168.30.1    YES manual up                    down
```

Vlan30 is up/down: VLAN 30 was never created on SW1 (it is also missing from "allowed and active" above).

**Router-on-a-stick** uses one trunk and one subinterface per VLAN; the switch port must be a trunk.

```ios
R1(config)#interface GigabitEthernet0/0/1.10
R1(config-subif)#encapsulation dot1q 10
R1(config-subif)#ip address 192.168.10.1 255.255.255.0
R1(config-subif)#interface GigabitEthernet0/0/1.99
R1(config-subif)#encapsulation dot1q 99 native
R1(config-subif)#ip address 192.168.99.1 255.255.255.0
```

## 2.2 Edge-host ports

### Desktops, printers, IoT and IP phones (2.2.a, 2.2.c)

```ios
SW1(config)#interface GigabitEthernet1/0/5
SW1(config-if)#switchport mode access
SW1(config-if)#switchport access vlan 10
SW1(config-if)#switchport voice vlan 110
SW1(config-if)#spanning-tree portfast
SW1(config-if)#spanning-tree bpduguard enable
SW1(config-if)#power inline auto
```

- `switchport access vlan` puts one untagged data VLAN on the port. If the VLAN does not exist yet, IOS creates it ("Access VLAN does not exist. Creating vlan 10"); if it is deleted later, the port goes `inactive`.
- **Voice VLAN**: the phone learns VLAN 110 from **CDP** (or **LLDP-MED**), tags its voice frames with it and passes the PC's untagged frames in the access VLAN. The port stays an **access port** and is not listed in `show interfaces trunk`.
- **PortFast and BPDU guard** on every edge port (see 2.5).

```ios
SW1#show interfaces GigabitEthernet1/0/5 switchport
Name: Gi1/0/5
Switchport: Enabled
Administrative Mode: static access
Operational Mode: static access
Negotiation of Trunking: Off
Access Mode VLAN: 10 (USERS)
Voice VLAN: 110 (VOICE)
```

### Power over Ethernet

| Standard | Name | Power at the switch port | Power at the device |
| --- | --- | --- | --- |
| 802.3af | PoE (Type 1) | 15.4 W | 12.95 W |
| 802.3at | PoE+ (Type 2) | 30 W | 25.5 W |
| 802.3bt Type 3 | PoE++ / Cisco UPOE (4-pair) | 60 W | 51 W |
| 802.3bt Type 4 | PoE++ / Cisco UPOE+ (4-pair) | 90 W | 71.3 W |

The switch is the **PSE**, the phone, AP or camera the **PD**; the difference is lost in the cable. **`power inline auto`** (default) detects and classifies a PD; `power inline auto max 15400` caps it (milliwatts); **`power inline static [max 30000]`** reserves power in advance; **`power inline never`** disables PoE on the port.

```ios
SW1#show power inline

Module   Available     Used     Remaining
          (Watts)     (Watts)    (Watts)
------   ---------   --------   ---------
1           740.0       67.0       673.0
Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/1   auto   off        0.0     n/a                 n/a   30.0
Gi1/0/5   auto   on         7.0     Ieee PD             2     30.0
Gi1/0/6   auto   on         30.0    Ieee PD             4     30.0
Gi1/0/8   static on         30.0    Ieee PD             0     30.0
Gi1/0/9   off    off        0.0     n/a                 n/a   30.0
```

`auto` + `off` means no PD detected; Admin `off` means `power inline never`. A PD needing more than the port or switch budget is refused (`Oper` shows `power-deny` or `faulty`).

### Access points, virtualized hosts and appliances (2.2.b, 2.2.d, 2.2.e)

- **Autonomous (standalone) AP**: SSIDs map to VLANs on the AP, so use a **trunk** with native VLAN = AP management VLAN.
- **Controller-based AP (local mode)**: the AP tunnels all client traffic to the WLC in **CAPWAP** (**UDP 5246 control**, DTLS-encrypted; **UDP 5247 data**). The AP port is an **access port** in the AP management VLAN; the **WLC** port is the trunk.
- **FlexConnect with local switching**: client traffic leaves the AP in local VLANs, so the AP port is a **trunk**.
- **Virtualized hosts**: vSwitch port groups are VLAN-tagged, so use an **802.1Q trunk**, usually an **LACP** bundle, with `spanning-tree portfast trunk`. On VMware, LACP needs a distributed switch; a standard vSwitch uses no channel or a static `on` channel with IP-hash teaming.
- **Firewalls, servers, load balancers**: access port or trunk, often an **LACP port channel** for bandwidth and redundancy.

```ios
SW1(config)#interface range GigabitEthernet1/0/11 - 12
SW1(config-if-range)#channel-group 11 mode active
SW1(config-if-range)#interface port-channel 11
SW1(config-if)#description ESXi-01 uplinks
SW1(config-if)#switchport mode trunk
SW1(config-if)#switchport trunk allowed vlan 10,20,30
SW1(config-if)#spanning-tree portfast trunk
```

| Edge host | Port setup |
| --- | --- |
| Desktop, printer, IoT device | Access port, data VLAN, PortFast + BPDU guard, PoE auto for powered IoT |
| AP, standalone (autonomous) | Trunk, native VLAN = management, SSID VLANs allowed; PoE+ |
| AP, controller-based (local mode) | Access port in the AP management VLAN; CAPWAP to the WLC; PoE+ |
| IP phone with PC behind it | Access VLAN for data + `switchport voice vlan`; PoE; PortFast |
| Virtualized host | 802.1Q trunk with the port-group VLANs, often LACP; `portfast trunk` |
| Network appliance (firewall, server) | Access port or trunk; LACP port channel for redundancy |

## 2.3 CDP and LLDP

| Feature | CDP | LLDP |
| --- | --- | --- |
| Standard | Cisco proprietary | IEEE 802.1AB (multivendor) |
| Default on Cisco IOS / IOS XE | **Enabled** globally and per interface | **Disabled** on most Catalyst and IOS XE devices |
| Enable globally | `cdp run` | `lldp run` |
| Per interface | `cdp enable` | `lldp transmit` and `lldp receive` (separately) |
| Advertisement timer | **60 s** (`cdp timer`) | **30 s** (`lldp timer`) |
| Holdtime | **180 s** (`cdp holdtime`) | **120 s** (`lldp holdtime`) |
| Voice VLAN to phones | CDP | LLDP-MED |
| Show neighbours | `show cdp neighbors [detail]` | `show lldp neighbors [detail]` |

Both are Layer 2 and work without IP. Disable them on untrusted ports (`no cdp enable`, `no lldp transmit`, `no lldp receive`): they reveal hostname, model, software and IP address.

```ios
SW1#show cdp neighbors
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,
                  D - Remote, C - CVTA, M - Two-port Mac Relay

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW2              Gig 1/0/24        151             R S I  C9300-48P Gig 1/0/24
R1               Gig 1/0/47        133              R S I ISR4331/K Gig 0/0/1

Total cdp entries displayed : 2

SW1#show cdp neighbors GigabitEthernet1/0/47 detail
-------------------------
Device ID: R1
Entry address(es):
  IP address: 10.0.12.2
Platform: cisco ISR4331/K9,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet1/0/47,  Port ID (outgoing port): GigabitEthernet0/0/1
Holdtime : 133 sec

Version :
Cisco IOS Software [Dublin], ISR Software (X86_64_LINUX_IOSD-UNIVERSALK9-M), Version 17.12.4, RELEASE SOFTWARE (fc1)

SW1#show lldp neighbors
Capability codes:
    (R) Router, (B) Bridge, (T) Telephone, (C) DOCSIS Cable Device
    (W) WLAN Access Point, (P) Repeater, (S) Station, (O) Other

Device ID           Local Intf     Hold-time  Capability      Port ID
SW2                 Gi1/0/24       105        B,R             Gi1/0/24
R1                  Gi1/0/47       98         R               Gi0/0/1

Total entries displayed: 2
```

**Local Intrfce is on this switch; Port ID is on the neighbour.** The holdtime counts down and resets with each advertisement. `detail` adds the IP address, platform, software version, native VLAN and duplex.

### Validating a diagram

```text
  SW1 Gi1/0/24 --------------- Gi1/0/24 SW2
  SW1 Gi1/0/48 --------------- Gi0/0/1  R1
```

1. Run `show cdp neighbors` (or LLDP) on each device and compare **Device ID**, **Local Intrfce** and **Port ID** with each line of the diagram.
2. Here R1 appears on **Gi1/0/47**, not Gi1/0/48: the diagram is wrong or the cable is in the wrong port. Correct one of them.
3. A missing neighbour means the link is down, the protocol is disabled on one end, or the device is non-Cisco (use LLDP).
4. Use `detail` to confirm the IP addresses, models and software versions recorded in the documentation.

## 2.4 Troubleshooting with show commands, ping, traceroute and captures

| Command | What it answers |
| --- | --- |
| `show interfaces status` | Connected or not, VLAN, speed and duplex per port |
| `show interfaces Gi1/0/5` | Up/down reason, error counters, duplex |
| `show ip interface brief` | Layer 3 interfaces, IPs, up/up or not |
| `show vlan brief` | Does the VLAN exist; which access ports are in it (trunks not listed) |
| `show interfaces trunk` | Trunking ports, native VLAN, allowed/active/forwarding VLANs |
| `show mac address-table` | On which port and VLAN a MAC was learned |
| `show ip arp` / `show arp` | IP-to-MAC mappings; did ARP complete? |
| `show logging` | Link flaps, err-disable, mismatches, duplicate IPs |
| `show spanning-tree vlan 10` | Root bridge, port roles and states |
| `show etherchannel summary` | Port-channel and member status |

```ios
SW1#show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Gi1/0/13, Gi1/0/14
10   USERS                            active    Gi1/0/5, Gi1/0/9
20   SERVERS                          active    Gi1/0/20
99   NATIVE                           active
110  VOICE                            active    Gi1/0/5
1002 fddi-default                     act/unsup
1003 token-ring-default               act/unsup
1004 fddinet-default                  act/unsup
1005 trnet-default                    act/unsup

SW1#show mac address-table dynamic vlan 10
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  10    0050.7966.6800    DYNAMIC     Gi1/0/5
  10    5254.0012.3456    DYNAMIC     Gi1/0/24
Total Mac Addresses for this criterion: 2

SW1#show ip arp
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  192.168.10.1            -   00a3.d14f.2a01  ARPA   Vlan10
Internet  192.168.10.11          12   0050.7966.6800  ARPA   Vlan10
Internet  192.168.10.12           0   Incomplete      ARPA

SW1#show logging | include BPDU|ERR|MISMATCH
*Dec 26 19:05:40.102: %SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet1/0/7 with BPDU Guard enabled. Disabling port.
*Dec 26 19:05:40.105: %PM-4-ERR_DISABLE: bpduguard error detected on Gi1/0/7, putting Gi1/0/7 in err-disable state
*Dec 26 19:09:03.551: %CDP-4-DUPLEX_MISMATCH: duplex mismatch discovered on GigabitEthernet1/0/20 (not half duplex), with SW3 GigabitEthernet0/1 (half duplex).
```

- Gi1/0/5 under both VLAN 10 and 110 is an access port with a voice VLAN. Trunks do not appear in `show vlan brief`.
- Many MACs on one port means an uplink or downstream switch. Dynamic MAC entries age out after **300 seconds**.
- **`Incomplete`** means the ARP request got no reply: host down, in another VLAN, or on a shut port.

### Ping and extended ping

| Ping character | Meaning |
| --- | --- |
| `!` | Echo reply received |
| `.` | Timed out waiting for a reply |
| `U` | Destination unreachable received |
| `Q` | Source quench (destination too busy) |
| `M` | Could not fragment (DF set, packet larger than a link MTU) |
| `?` | Unknown packet type |
| `&` | Packet lifetime exceeded (TTL expired) |

A first ping of **`.!!!!`** is normal: the first echo is lost while ARP resolves. **Extended ping** sets the source, count, size and DF bit. Sourcing from a LAN interface tests the **return route** to that LAN.

```ios
R1#ping
Protocol [ip]:
Target IP address: 192.168.20.10
Repeat count [5]: 100
Datagram size [100]: 1500
Timeout in seconds [2]:
Extended commands [n]: y
Source address or interface: 192.168.10.1
Type of service [0]:
Set DF bit in IP header? [no]: yes
Validate reply data? [no]:
Data pattern [0x0000ABCD]:
Loose, Strict, Record, Timestamp, Verbose[none]:
Sweep range of sizes [n]:
Type escape sequence to abort.
Sending 100, 1500-byte ICMP Echos to 192.168.20.10, timeout is 2 seconds:
Packet sent with a source address of 192.168.10.1
Packet sent with the DF bit set
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
Success rate is 100 percent (100/100), round-trip min/avg/max = 1/2/4 ms
```

One-line form: `ping 192.168.20.10 source GigabitEthernet0/0/1 repeat 100 size 1500 df-bit`.

### Traceroute

```ios
R1#traceroute 203.0.113.50
Type escape sequence to abort.
Tracing the route to 203.0.113.50
VRF info: (vrf in name/id, vrf out name/id)
  1 10.0.12.2 1 msec 1 msec 1 msec
  2 10.0.23.3 2 msec 1 msec 2 msec
  3 10.0.23.3 !H  *  !H
```

- Three probes per hop. IOS and Linux send UDP probes (ports from 33434); Windows `tracert` sends ICMP echoes.
- **`*`** = no reply: a silent device, an ACL that drops, or loss beyond a failure. Lines of `* * *` point at the hop after the last one that answered.
- **`!H`** = host unreachable from that router: it cannot deliver to the host. The `*` between them is ICMP rate limiting. Also `!N` (network unreachable) and `!A` (administratively prohibited, usually an ACL).

### Packet capture output

IOS XE **Embedded Packet Capture** captures on the device; the exported `.pcap` opens in Wireshark.

```ios
SW1#monitor capture CAP interface GigabitEthernet1/0/5 both
SW1#monitor capture CAP match ipv4 any any
SW1#monitor capture CAP start
SW1#monitor capture CAP stop
SW1#monitor capture CAP export flash:cap.pcap
SW1#show monitor capture CAP buffer brief
Starting the packet display ........ Press Ctrl + Shift + 6 to exit

  1   0.000000 00:50:79:66:68:00 -> ff:ff:ff:ff:ff:ff ARP 60 Who has 192.168.10.1? Tell 192.168.10.11
  2   0.000412 00:a3:d1:4f:2a:01 -> 00:50:79:66:68:00 ARP 60 192.168.10.1 is at 00:a3:d1:4f:2a:01
  3   0.000903 192.168.10.11 -> 192.168.20.10 ICMP 98 Echo (ping) request  id=0x0001, seq=1/256, ttl=64
  4   0.002110 192.168.20.10 -> 192.168.10.11 ICMP 98 Echo (ping) reply    id=0x0001, seq=1/256, ttl=63
  5   1.204000 192.168.10.11 -> 192.168.20.10 TCP 74 51514 -> 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
  6   1.205300 192.168.20.10 -> 192.168.10.11 TCP 60 443 -> 51514 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0
  7   5.000000 0.0.0.0 -> 255.255.255.255 DHCP 342 DHCP Discover - Transaction ID 0x3e1f4c2a
```

- **Lines 1–2**: ARP request (broadcast "Who has") and reply ("is at"). A request with no reply means the target is down or in another VLAN.
- **Lines 3–4**: ICMP echo request and reply. `ttl=63` from a host starting at 64 means one router hop.
- **Lines 5–6**: **SYN answered by RST**: the host is reachable but the port is closed or the connection is rejected. A SYN with no answer means it is filtered.
- **Line 7**: DHCP Discover from 0.0.0.0. No Offer after it means a server, relay or snooping problem.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Same-VLAN hosts on two switches cannot talk; VLAN not "allowed and active" | VLAN not created on one switch | Create the VLAN |
| VLAN missing from "Vlans allowed on trunk" | Allowed list replaced without `add` | `switchport trunk allowed vlan add` |
| Host MAC missing from the MAC table | Host off, wrong port or VLAN, port down | Check cable, port and VLAN |
| Ping to a remote LAN works from R1 but fails when sourced from R1's LAN | Far router has no **return route** to that LAN | Add the route |
| Large pings with DF set return `M` | Path MTU smaller than the packet | Fix the MTU or send smaller packets |
| `%PM-4-ERR_DISABLE` in the log | BPDU guard or port security shut the port | Remove the cause; `shutdown` / `no shutdown` |

## 2.5 Rapid PVST+

Rapid PVST+ runs **one RSTP (802.1w) instance per VLAN**, so each VLAN can have its own root and blocked ports.

### Bridge ID and root bridge (2.5.a)

- **Bridge ID** = **priority** (4 bits) + **system ID extension** (12 bits, the **VLAN ID**) + **MAC** (48 bits). The default priority **32768** shows as **32778** in VLAN 10.
- Priority is set in **multiples of 4096** (0–61440); other values are rejected.
- **Root bridge** = **lowest bridge ID**: lowest priority, then lowest MAC.

```ios
SW1(config)#spanning-tree mode rapid-pvst
SW1(config)#spanning-tree vlan 10 root primary
SW2(config)#spanning-tree vlan 10 root secondary
SW3(config)#spanning-tree vlan 20 priority 4096
```

`root primary` sets **24576**, or **4096 below the current root** if the root is already at 24576 or lower. `root secondary` sets **28672**. Both are **one-time macros** saved as `spanning-tree vlan 10 priority …`; they do not react to switches added later.

### Port roles and states (2.5.a, 2.5.b)

1. Elect the **root bridge**. All its ports are **designated**.
2. Each other switch picks one **root port** by: lowest **root path cost**, then lowest **sender bridge ID**, then lowest **sender port ID** (neighbour's port priority, default 128, then port number).
3. Each segment gets one **designated port**: the switch with the lowest root cost, then lowest BID, then lowest port ID.
4. The remaining ports are **alternate** or **backup** and discard.

| Port role | What it does |
| --- | --- |
| Root | Best path from a non-root switch to the root bridge; forwards |
| Designated | Forwarding port for a segment, sends BPDUs onto it; all root bridge ports |
| Alternate | Discards; another path to the root, takes over at once if the root port fails |
| Backup | Discards; backs up this switch's own designated port on a shared segment |
| Disabled | Administratively down; no role |

| State | Forwards frames | Learns MACs |
| --- | --- | --- |
| Discarding | No | No |
| Learning | No | Yes |
| Forwarding | Yes | Yes |

RSTP merges the 802.1D blocking, listening and disabled states into **discarding**. Timers: hello 2 s, max age 20 s, forward delay 15 s; RSTP declares a neighbour lost after **3 missed hellos (6 s)**.

| Link speed | Default STP cost |
| --- | --- |
| 10 Mb/s | 100 |
| 100 Mb/s | 19 |
| 1 Gb/s | 4 |
| 10 Gb/s | 2 |

These are **short** costs. `spanning-tree pathcost method long` uses 2,000,000 (10 Mb/s), 200,000 (100 Mb/s), 20,000 (1 Gb/s) and 2,000 (10 Gb/s); `show spanning-tree summary` shows the method. Tune with `spanning-tree vlan 10 cost` and `spanning-tree vlan 10 port-priority` on an interface.

**RSTP link types**: **point-to-point** (full duplex, uses the rapid handshake), **shared** (half duplex, legacy timers) and **edge** (PortFast). **Proposal/agreement**: a designated port sends a proposal, the downstream switch **syncs** (discards on its non-edge designated ports) and returns an agreement, and the link forwards in well under a second.

```ios
SW2#show spanning-tree vlan 10

VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     00a3.d14f.1000
             Cost        4
             Port        24 (GigabitEthernet1/0/24)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     00a3.d14f.2000
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec
             Aging Time  300 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/5             Desg FWD 4         128.5    P2p Edge
Gi1/0/23            Altn BLK 4         128.23   P2p
Gi1/0/24            Root FWD 4         128.24   P2p
```

- `protocol rstp` = Rapid PVST+ (`ieee` would be classic PVST+).
- Root priority **24586** = 24576 + 10 (`root primary`), reached via **Gi1/0/24** at cost 4. SW2 is not the root; the root shows "This bridge is the root".
- **`BLK` means discarding** in RSTP output. `P2p Edge` = a PortFast port on a full-duplex link.

### PortFast, BPDU guard, root guard and loop guard (2.5.c, 2.5.d)

```ios
SW2(config)#spanning-tree portfast default
SW2(config)#spanning-tree portfast bpduguard default
SW2(config)#errdisable recovery cause bpduguard
SW2(config)#interface GigabitEthernet1/0/5
SW2(config-if)#spanning-tree portfast
SW2(config-if)#spanning-tree bpduguard enable
SW2(config-if)#interface GigabitEthernet1/0/23
SW2(config-if)#spanning-tree guard loop
```

```ios
SW1(config)#interface port-channel 11
SW1(config-if)#spanning-tree portfast trunk
SW1(config-if)#interface GigabitEthernet1/0/10
SW1(config-if)#spanning-tree guard root
```

- **PortFast** sends an **access** port straight to forwarding; trunks need **`spanning-tree portfast trunk`**. `spanning-tree portfast default` enables it on all access ports. Some IOS 15.2 releases use `spanning-tree portfast edge`.
- **BPDU guard** **err-disables** the port on **any** BPDU. The interface command works with or without PortFast; the global `spanning-tree portfast bpduguard default` covers **PortFast** ports only. Recover with `shutdown` / `no shutdown` or `errdisable recovery cause bpduguard` (default 300 s).
- **Root guard** goes on **designated ports** that must never lead to the root. A **superior BPDU** makes the port **root-inconsistent** (discarding, shown as `BKN*` and `*ROOT_Inc`); it **recovers by itself** when the superior BPDUs stop.
- **Loop guard** goes on **root and alternate ports**. If BPDUs stop (for example a unidirectional fiber), the port goes **loop-inconsistent** instead of forwarding; it recovers when BPDUs return. `spanning-tree loopguard default` enables it globally.
- Root guard and loop guard **cannot both** be enabled on one port.

| Feature | Configure on | What it does |
| --- | --- | --- |
| PortFast | Edge ports to hosts (`portfast trunk` for hypervisors and trunked APs) | Skips discarding and learning; no topology change on flap |
| BPDU guard | PortFast edge ports | Err-disables the port when any BPDU arrives |
| Root guard | Designated ports facing switches that must never be root | Superior BPDU puts the port into root-inconsistent until it stops |
| Loop guard | Root and alternate ports on switch-to-switch links | Lost BPDUs put the port into loop-inconsistent instead of forwarding |
| BPDU filter | Rarely; edge ports only | Stops sending BPDUs; per interface it also ignores received BPDUs, risking loops |

```ios
%SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet1/0/10 on VLAN0010.

SW1#show spanning-tree inconsistentports

Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0010             GigabitEthernet1/0/10    Root Inconsistent

Number of inconsistent ports (segments) in the system : 1
```

`show spanning-tree interface Gi1/0/5 detail` confirms PortFast and BPDU guard on a port; `show spanning-tree summary` shows the global defaults.

## Exam patterns

| Question pattern | Pick this |
| --- | --- |
| Turn a Catalyst port into a routed port | `no switchport` |
| Needed before SVIs route between VLANs | `ip routing` |
| Older switch rejects `switchport mode trunk` | Set `switchport trunk encapsulation dot1q` first |
| Add VLAN 40 to an existing trunk list | `switchport trunk allowed vlan add 40` |
| Both ends dynamic auto | No trunk; the link is an access link |
| dynamic desirable facing dynamic auto | Trunk |
| Stop DTP on a static trunk | `switchport nonegotiate` |
| `%CDP-4-NATIVE_VLAN_MISMATCH` | Native VLAN differs on the two trunk ends |
| VLAN allowed but not "allowed and active" | VLAN not created on this switch |
| VLAN allowed and active but not forwarding | Blocked by STP (or pruned) |
| LACP mode that starts negotiation | active |
| LACP passive facing passive | No channel |
| Static EtherChannel with no protocol | Mode `on` at both ends |
| `Po1(SU)` | Layer 2 port-channel in use |
| `Po2(RU)` | Layer 3 port-channel in use |
| Member flag `(s)` | Suspended: settings differ from the bundle |
| Member flag `(I)` | Stand-alone: no LACP partner |
| Layer 3 EtherChannel | `no switchport` on members, IP on the port-channel |
| SVI up/down | VLAN missing or no up, forwarding port in it |
| Router-on-a-stick subinterface for VLAN 10 | `encapsulation dot1q 10` |
| How the phone learns its voice VLAN | CDP (or LLDP-MED) |
| 802.3at PoE+ power at the switch port | 30 W |
| 802.3af power at the device | 12.95 W |
| 802.3bt Type 4 power at the switch port | 90 W |
| Disable PoE on a port | `power inline never` |
| Switch port for a local-mode AP | Access port in the AP management VLAN |
| Switch port for a FlexConnect local-switching AP | Trunk, native VLAN = AP management VLAN |
| CAPWAP ports | UDP 5246 control, UDP 5247 data |
| Switch port for a hypervisor with many port groups | 802.1Q trunk, often LACP |
| CDP timers | 60 s advertisements, 180 s holdtime |
| LLDP timers | 30 s advertisements, 120 s holdtime |
| Enable LLDP on a Catalyst switch | `lldp run` |
| Neighbour's interface in CDP output | Port ID column |
| Neighbour's IP and software version | `show cdp neighbors detail` |
| Ping shows `U` | Destination unreachable received |
| Ping shows `M` | Could not fragment: DF set, MTU too small |
| Test the return path to a LAN | Extended ping sourced from the LAN interface |
| `Incomplete` in `show ip arp` | ARP request got no reply |
| Capture shows SYN then RST | Port closed or connection rejected |
| Default priority shown for VLAN 10 | 32778 |
| `root primary` when the root has 32768 | Sets 24576 |
| `root secondary` | Sets 28672 |
| Root port tie-breakers in order | Root cost, sender BID, sender port ID |
| Discarding port with another path to root | Alternate |
| `BLK` in Rapid PVST+ output | Discarding |
| Default short STP cost of 1 Gb/s | 4 |
| PortFast port with BPDU guard receives a BPDU | Port goes err-disabled |
| Root guard port receives a superior BPDU | Root-inconsistent; recovers when BPDUs stop |
| Protect alternate ports from unidirectional links | Loop guard |

## Exam traps

- **`switchport trunk allowed vlan 40` overwrites the list.** Without `add`, every other VLAN stops crossing the trunk. Use `add`, `remove` or `except` to edit it.
- **Two dynamic auto ports never trunk.** Both wait for the other to ask, so the link becomes an access link. At least one end must be `trunk` or `dynamic desirable`.
- **A native VLAN mismatch leaves the trunk up.** Look for the CDP message and STP `*PVID_Inc` blocking rather than a down interface.
- **LACP passive plus passive, or `on` plus active, gives no channel.** Passive needs an active partner, and `on` only works with `on`.
- **An SVI needs a live port in its VLAN.** Even with `no shutdown`, it stays down if the VLAN does not exist or no port in it is up and forwarding.
- **A voice VLAN port is an access port.** It does not appear in `show interfaces trunk`, but it appears under both VLANs in `show vlan brief`.
- **CDP Port ID is the neighbour's interface.** Local Intrfce is on the switch where you ran the command.
- **Root port ties use the neighbour's values.** After root path cost, compare the sender's bridge ID and then the sender's port ID.
- **`root primary` is not dynamic.** It writes a fixed priority once; a switch added later with a lower priority still wins. Use root guard to enforce the design.
- **BPDU guard err-disables; root guard and loop guard do not.** Inconsistent ports recover on their own, while an err-disabled port needs `shutdown` / `no shutdown` or errdisable recovery.

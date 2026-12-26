# Domain 1 – Network Infrastructure and Connectivity (25%)

## Subnetting method (background)

Troubleshooting in 1.3, 1.4 and 1.7 depends on fast subnetting. Use the **block size** (the "magic number") method.

1. Find the **interesting octet**: the octet where the mask is neither 255 nor 0.
2. **Block size = 256 − the mask value** in that octet.
3. **Network** = the largest multiple of the block size that is less than or equal to the address's value in that octet. Octets to the right become 0.
4. **Broadcast** = the next network − 1. Usable hosts are everything in between.

Mask octet values: 128, 192, 224, 240, 248, 252, 254, 255 (1 to 8 bits set).

Worked example: which subnet is host `172.16.45.200/21` in?

| Step | Work |
| --- | --- |
| Mask | /21 = 8 + 8 + 5 bits = `255.255.248.0` |
| Interesting octet | Third octet (248) |
| Block size | 256 − 248 = **8** |
| Multiples of 8 | … 32, 40, 48 … The value 45 sits between 40 and 48 |
| Network | **172.16.40.0** |
| Broadcast | Next network 172.16.48.0 − 1 = **172.16.47.255** |
| Usable range | 172.16.40.1 – 172.16.47.254 |
| Usable hosts | 11 host bits: 2^11 − 2 = **2,046** |

Fourth-octet example: `192.168.10.77/28` has block size 16. The multiples are 64 and 80, so the network is **.64**, the broadcast **.79** and the hosts **.65 – .78**.

- **Sizing**: pick the smallest h where 2^h − 2 ≥ hosts needed. 50 hosts needs **/26** (62); 500 hosts needs **/23** (510).
- **Subnets**: borrowing s bits gives 2^s subnets. A /24 cut into /27s gives 8.
- **Same subnet?** Only if both addresses give the **same network with the same mask**. A PC at `10.1.1.70/26` (subnet .64 – .127) cannot use gateway `10.1.1.1` (subnet .0 – .63).

## 1.1 Interface and cable issues

### Status and autonegotiation

`show interfaces` line 1 gives the state: **up/up** works; **administratively down** means `shutdown`; **down/down** is Layer 1 (`notconnect`) or `err-disabled`; **up/down** is a Layer 2 problem (serial encapsulation or keepalive; rare on Ethernet). In `show interfaces status`, **`inactive`** means the access VLAN does not exist, and an **`a-` prefix** means the speed or duplex was autonegotiated.

```ios
SW1#show interfaces status

Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/1      PC-Sales-01        connected    10         a-full a-1000 10/100/1000BaseTX
Gi1/0/3                         notconnect   10           auto   auto 10/100/1000BaseTX
Gi1/0/4      Old-Server         connected    20         a-half  a-100 10/100/1000BaseTX
Gi1/0/5                         err-disabled 10           auto   auto 10/100/1000BaseTX
Gi1/0/6                         disabled     1            auto   auto 10/100/1000BaseTX
Te1/1/1      Core-1             connected    trunk        full    10G SFP-10GBase-SR
```

- **Both ends auto**: best common speed and duplex. Recommended.
- **One end hard-coded, the other auto**: the auto end still senses the **speed** but cannot learn the duplex. It falls back to **half duplex at 10/100 Mb/s** and **full at 1000 Mb/s**. At 10/100 that is a **duplex mismatch**. Gi1/0/4 above (`a-half a-100`) faces a server hard-coded to 100/full.
- **Both ends hard-coded to different speeds**: the link stays **down/down**.
- Hard-coding both `speed` and `duplex` disables autonegotiation on that port.

**Duplex mismatch**: the link is up but slow. The **half-duplex side counts collisions and late collisions**; the **full-duplex side counts CRC errors and runts**.

```ios
SW1#show interfaces GigabitEthernet1/0/4
GigabitEthernet1/0/4 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 00a3.d14f.2a04 (bia 00a3.d14f.2a04)
  Description: Old-Server
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 255/255, txload 3/255, rxload 2/255
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  Input queue: 0/2000/0/0 (size/max/drops/flushes); Total output drops: 0
     401722 packets input, 291877410 bytes, 0 no buffer
     0 runts, 0 giants, 0 throttles
     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     566310 packets output, 498233016 bytes, 0 underruns
     417 output errors, 2315 collisions, 1 interface resets
     0 babbles, 417 late collision, 0 deferred
```

Counter meanings: **runts** are frames under 64 bytes; **giants** exceed 1518 bytes (1522 tagged); **CRC** means the frame check failed; **input errors** total runts, giants, CRC, frame, overrun and ignored; a **late collision** happens after the first 64 bytes; **output drops** mean the egress queue overflowed (congestion, not cabling).

### Copper cabling and pinouts

| Cable | Medium | Typical max distance | Typical use |
| --- | --- | --- | --- |
| Cat5e UTP | Copper, 4 twisted pairs | 100 m at 1 Gb/s (also 2.5 Gb/s) | Desktop and printer ports |
| Cat6 UTP | Copper, 4 twisted pairs | 100 m at 1 Gb/s; 55 m at 10 Gb/s | Access ports, mGig APs |
| Cat6a | Copper, 4 twisted pairs | 100 m at 10 Gb/s | 10GBASE-T, Wi-Fi 6/7 APs, servers |
| MMF OM3 | Multimode fiber, 50 µm, 850 nm | 300 m (10GBASE-SR) | Inside buildings, data centres |
| MMF OM4 | Multimode fiber, 50 µm, 850 nm | 400 m (10GBASE-SR) | Data centres, 40/100 Gb short reach |
| SMF OS2 | Single-mode fiber, 9 µm, 1310/1550 nm | 10 km (10GBASE-LR), 40 km (ER) | Between buildings, campus, WAN |
| DAC / twinax | Copper twinax with fixed SFP+ ends | 1–5 m passive, about 10 m active | Top-of-rack switch to server |

- **Straight-through** (same standard, T568A or T568B, at both ends) joins **unlike** devices: PC to switch, router to switch.
- **Crossover** (T568A at one end, T568B at the other) joins **like** devices: switch to switch, PC to PC, router to router, and **PC to router**.
- 10/100BASE-T uses pins **1,2 and 3,6**. **1000BASE-T uses all four pairs**, so a bad pair 4,5 or 7,8 stops gigabit; the link may come up at 100 Mb/s or not at all.
- **Auto-MDIX** swaps the pairs itself, so either cable works. It is on by default on current Cisco switches (`mdix auto`); older platforms may need speed and duplex left on auto for it to work.
- A **rollover** cable (pins 1–8 reversed) is the console cable. A **split pair** passes a continuity test but causes crosstalk and CRC errors.

### Fiber, SFPs and optical power

- **Multimode** uses 850 nm light and reaches hundreds of metres. **Single-mode** uses 1310/1550 nm lasers and reaches kilometres.
- Connectors: **LC** (small, the usual SFP connector), **SC** (square push-pull), **ST** (older bayonet), **MPO/MTP** (multi-fiber, 40/100 Gb SR4).
- Optics: **SFP** 1 Gb, **SFP+** 10 Gb, **SFP28** 25 Gb, **QSFP+** 40 Gb, **QSFP28** 100 Gb. Both ends need the **same optic type and wavelength** (SR to LR gives no link) and the matching fiber type. Transmit must reach receive: swapped strands give no light.
- **Power is in dBm, loss in dB. Every 3 dB of loss halves the power.** Typical losses: about 3 dB/km for MMF at 850 nm, about 0.4 dB/km for SMF at 1310 nm, up to 0.75 dB per connector pair.
- **Rx too low**: dirty connector, tight bend, bad splice, run too long. **Rx too high**: a long-reach optic on a short SMF run overloads the receiver; add an attenuator.

```ios
SW1#show interfaces transceiver
++ : high alarm, +  : high warning, -  : low warning, -- : low alarm.

                                           Optical   Optical
            Temperature  Voltage  Current  Tx Power  Rx Power
Port        (Celsius)    (Volts)  (mA)     (dBm)     (dBm)
---------   -----------  -------  -------  --------  --------
Te1/1/1       31.2       3.29       6.1      -2.4      -2.9
Te1/1/2       33.0       3.30       6.0      -2.5     -14.6 --
```

Te1/1/2 transmits normally but receives **−14.6 dBm with a low alarm (`--`)**. A 10GBASE-SR receiver needs about −9.9 dBm or better: clean the connectors and check the patch leads and run length.

### Err-disabled ports

**BPDU guard**, **port security** (shutdown mode), UDLD, EtherChannel misconfiguration, link flap and DHCP snooping or ARP inspection rate limits can put a port in **err-disabled**. Find it with `show interfaces status err-disabled` and `show logging`. Fix the cause, then `shutdown` and `no shutdown`, or use `errdisable recovery cause <cause>` (default interval **300 seconds**).

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Link up but slow; **late collisions** on one end, **CRC and runts** on the other | **Duplex mismatch** (one end hard-coded) | Both ends auto, or hard-code both identically |
| Rising **CRC / input errors**, duplex matches | Damaged cable, EMI, bad port or SFP, dirty fiber | Replace the cable or optic, clean the fiber |
| **Giants** rising | MTU or jumbo frame mismatch | Match the MTU on both ends |
| **Late collisions**, duplex matches | Copper run longer than 100 m | Shorten the run or use fiber |
| **Output drops**, no input errors | Congestion | More bandwidth, EtherChannel, QoS |
| `notconnect` / **down/down** | Unplugged or broken cable, far end shut, missing SFP | Check the cable and the far end |
| **down/down** after hard-coding speed | **Speed mismatch** | Match the speeds or set both to auto |
| `err-disabled` | BPDU guard, port security, UDLD, link flap | Fix the cause, then `shutdown` / `no shutdown` |
| **up/down** | Layer 2 problem (encapsulation, keepalive) | Match the encapsulation |
| Fiber down, **Rx low alarm** | Dirty connector, too much **dB loss**, run too long | Clean, check the loss budget, longer-reach optic |
| Fiber down, SR optic at one end and LR at the other | **Wrong SFP** or fiber type | Same optic and fiber type at both ends |
| No link switch to switch on old hardware | **Wrong cable type** (straight-through, no Auto-MDIX) | Crossover cable or `mdix auto` |
| Gigabit port links only at 100 Mb/s, or CRC errors after re-termination | **Pinout** fault: bad pair 4,5 or 7,8, or a split pair | Re-terminate to T568A/B and test |

## 1.2 Hypervisors, VMs and containers

| Type | Runs on | Examples | Typical use |
| --- | --- | --- | --- |
| **Type 1 (bare metal)** | Directly on the server hardware | VMware ESXi, Microsoft Hyper-V, KVM, Xen | Data centres, production |
| **Type 2 (hosted)** | As an application on a host OS | VMware Workstation/Fusion, VirtualBox, Parallels | Labs and desktops |

| Aspect | Virtual machine | Container |
| --- | --- | --- |
| Virtualises | **Hardware**: vCPU, vRAM, vNIC, virtual disk | **The OS**: isolated user space |
| Operating system | Its **own full guest OS** | **Shares the host OS kernel** |
| Size and start | Gigabytes, boots in minutes | Megabytes, starts in seconds |
| Managed by | Hypervisor (vCenter) | Container engine (Docker, containerd), orchestrated by Kubernetes |

- A **hypervisor** shares one server's CPU, memory, storage and NICs among isolated VMs. VMs are more strongly isolated than containers.
- A **virtual switch (vSwitch)** in the hypervisor connects VM vNICs to each other and to the physical NICs (uplinks): VMware standard or distributed switch, Hyper-V Virtual Switch, Linux bridge, Open vSwitch.
- vSwitch **port groups are tagged with VLAN IDs**, so the physical switch port facing the host is an **802.1Q trunk** (see 2.2). VM-to-VM traffic in one VLAN on one host never leaves the host.

## 1.3 IPv4 addressing and subnetting

| Prefix | Mask | Block size | Usable hosts |
| --- | --- | --- | --- |
| /16 | 255.255.0.0 | 1 in the 2nd octet (65,536 addresses) | 65,534 |
| /20 | 255.255.240.0 | 16 in the 3rd octet (4,096 addresses) | 4,094 |
| /22 | 255.255.252.0 | 4 in the 3rd octet (1,024 addresses) | 1,022 |
| /23 | 255.255.254.0 | 2 in the 3rd octet (512 addresses) | 510 |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |
| /31 | 255.255.255.254 | 2 | 2 (point-to-point links, RFC 3021) |
| /32 | 255.255.255.255 | 1 | 1 (host route, loopback) |

| Range | Prefix | Notes |
| --- | --- | --- |
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 | RFC 1918 private |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 | RFC 1918 private. **172.32.0.0 is public.** |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 | RFC 1918 private |
| 169.254.0.0 – 169.254.255.255 | 169.254.0.0/16 | **APIPA**: the host self-assigned because DHCP failed |
| 127.0.0.0 – 127.255.255.255 | 127.0.0.0/8 | Loopback; never on the wire |
| 100.64.0.0 – 100.127.255.255 | 100.64.0.0/10 | Carrier-grade NAT shared space (RFC 6598), not RFC 1918 |

Private addresses need **NAT** to reach the internet. Apart from these and the documentation and multicast ranges, addresses are **public**.

```ios
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ip address 192.168.10.1 255.255.255.0
R1(config-if)#no shutdown
R1(config-if)#interface GigabitEthernet0/0/0
R1(config-if)#ip address dhcp
R1(config-if)#no shutdown
R1(config-if)#end
R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   203.0.113.10    YES DHCP   up                    up
GigabitEthernet0/0/1   192.168.10.1    YES manual up                    up
GigabitEthernet0/0/2   unassigned      YES unset  administratively down down
```

- **Method** shows where the address came from: `manual`, `DHCP`, `NVRAM` (startup config) or `unset`.
- IOS rejects a subnet's network or broadcast address on an interface ("Bad mask" error) and an address that **overlaps** another interface's subnet.
- A duplicate is logged as `%IP-4-DUPADDR: Duplicate address 192.168.10.1 on GigabitEthernet0/0/1, sourced by 0050.7966.6800`. Windows marks its address `(Duplicate)`.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Reaches its own subnet but nothing beyond | **Default gateway** wrong or missing | Gateway = router IP on that subnet |
| Gateway lies outside the host's computed subnet | **Wrong mask** or wrong gateway | Match the mask and gateway to the real subnet |
| Reaches some local peers but not others | **Mask too long**: same-subnet peers look remote | Correct the mask |
| Host shows **169.254.x.x** | **DHCP failed** (APIPA) | Check the server, relay and VLAN (1.7) |
| Intermittent loss; ARP entry flips between MACs | **Duplicate IP** | Find the MAC and re-address one device |
| Private host cannot reach the internet | No NAT for the private range | Configure NAT/PAT on the edge |

Worked diagnosis: PC `192.168.5.140 255.255.255.128`, gateway `192.168.5.1`. The block is 128, so the PC is in **.128 – .255** and the gateway in **.0 – .127**. If the router is `192.168.5.1/24`, change the PC mask to `255.255.255.0`.

## 1.4 IPv6 addressing and prefix sizing

### Format and address types

An IPv6 address is **128 bits** in eight 16-bit hextets. To shorten it:

1. **Drop leading zeros** in each hextet: `0db8` becomes `db8`, `0a00` becomes `a00` (never drop trailing zeros).
2. Replace **one** run of all-zero hextets with `::`, **only once**.

`2001:0db8:0000:0000:0a00:0000:0000:0001` becomes `2001:db8::a00:0:0:1`. `2001:db8:0:0:a00::1` is also valid (RFC 5952 prefers the longest run, the first if tied). `2001:db8::a00::1` is **invalid**.

| Type | Prefix | Use |
| --- | --- | --- |
| Global unicast | 2000::/3 | Public, routable (2000:: to 3FFF::) |
| Unique local | FC00::/7 (FD00::/8 in practice) | Private, like RFC 1918 |
| Link-local | FE80::/10 | One link only; on every IPv6 interface; NDP and next hops |
| Loopback | ::1/128 | The local host |
| Unspecified | ::/128 | No address yet (source of DAD probes) |
| Multicast | FF00::/8 | One-to-many; IPv6 has no broadcast |
| All-nodes | FF02::1 | Every IPv6 device on the link (RAs) |
| All-routers | FF02::2 | Every router on the link (RSs) |
| Solicited-node | FF02::1:FF00:0/104 | FF02::1:FF + last 24 bits of the address; NDP and DAD |

**Prefix sizing**: an ISP gets a /32; a **site gets a /48** (16 subnet bits = **65,536 /64s**); a small site or home gets a /56 (256 /64s); **every LAN is a /64** (SLAAC and EUI-64 need exactly /64); **point-to-point links use /127** (RFC 6164); loopbacks use /128.

### Modified EUI-64

Worked example: MAC `001A.2B3C.4D5E` on prefix `2001:db8:acad:20::/64`.

1. Split the MAC in half: `001A2B` and `3C4D5E`.
2. Insert **`FFFE`** in the middle: `001A2B` `FFFE` `3C4D5E`.
3. **Flip the 7th bit** of the first byte (the U/L bit): `00` = `0000 0000` becomes `0000 0010` = `02`.
4. Write it as hextets: `021A:2BFF:FE3C:4D5E`.
5. Add the prefix: **`2001:db8:acad:20:21a:2bff:fe3c:4d5e`**. The link-local is `fe80::21a:2bff:fe3c:4d5e`.

Flipping the 7th bit changes the **second hex digit**: 0↔2, 1↔3, 4↔6, 5↔7, 8↔A, 9↔B, C↔E, D↔F. A MAC starting `C8` gives `CA`.

### Assignment methods

| Method | Address from | DNS and other settings | Default gateway | RA flag |
| --- | --- | --- | --- | --- |
| Static | Manual | Manual | Manual or RA | – |
| **SLAAC** | Host: RA prefix + EUI-64 or random ID | RA (RDNSS) if supported | **RA** | – |
| **Stateless DHCPv6** | SLAAC | **DHCPv6** server | **RA** | **O = 1** |
| **Stateful DHCPv6** | **DHCPv6** server | DHCPv6 server | **RA** | **M = 1** |

**DHCPv6 never provides a default gateway**; hosts learn it from the RA. Hosts send Router Solicitations to **FF02::2**; routers send Router Advertisements to **FF02::1**, and only when **`ipv6 unicast-routing`** is on. **DAD** checks each new address before use.

```ios
R1(config)#ipv6 unicast-routing
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ipv6 address 2001:db8:acad:10::1/64
R1(config-if)#ipv6 address fe80::1 link-local
R1(config-if)#interface GigabitEthernet0/0/2
R1(config-if)#ipv6 address 2001:db8:acad:20::/64 eui-64
R1(config-if)#interface GigabitEthernet0/0/0
R1(config-if)#ipv6 address autoconfig default
R1(config-if)#interface GigabitEthernet0/0/3
R1(config-if)#ipv6 enable
R1(config-if)#end
R1#show ipv6 interface brief
GigabitEthernet0/0/1   [up/up]
    FE80::1
    2001:DB8:ACAD:10::1
GigabitEthernet0/0/2   [up/up]
    FE80::21A:2BFF:FE3C:4D5E
    2001:DB8:ACAD:20:21A:2BFF:FE3C:4D5E
GigabitEthernet0/0/3   [up/up]
    FE80::21A:2BFF:FE3C:4D5F
```

- `eui-64` builds the interface ID from the interface MAC. Any `ipv6 address` also creates a link-local (IOS uses EUI-64 for it).
- `ipv6 address autoconfig` makes the interface a **SLAAC client** (`default` adds a default route from the RA). `ipv6 address dhcp` makes it a DHCPv6 client.
- `ipv6 enable` creates **only a link-local address**.
- Stateless DHCPv6: an `ipv6 dhcp pool` with `dns-server`, then `ipv6 dhcp server NAME` and **`ipv6 nd other-config-flag`** on the interface. Stateful sets **`ipv6 nd managed-config-flag`**. A relay uses `ipv6 dhcp relay destination` on the client-facing interface.
- `show ipv6 interface` lists joined groups: FF02::2 confirms the router role, FF02::1:FF00:1 is the solicited-node group for `::1`.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Hosts have only an FE80:: address | No RAs: `ipv6 unicast-routing` missing | Enable it |
| SLAAC fails on a /56 or /80 LAN | SLAAC needs a **/64** | Use /64 on every LAN |
| Stateful DHCPv6 host has no default gateway | No RA on the link | Make sure the router sends RAs |
| SLAAC host has no DNS server | O flag not set or no DHCPv6 pool | `ipv6 nd other-config-flag` + stateless pool |
| EUI-64 address differs from your calculation | 7th bit not flipped or FFFE misplaced | Split, insert FFFE, flip the 7th bit |
| `ping FE80::2` prompts for an output interface | Link-local is unique only per link | Give the exit interface |

## 1.5 Wireless principles

### Bands and channels (1.5.a)

| Band | Non-overlapping channels | Notes |
| --- | --- | --- |
| 2.4 GHz | **1, 6, 11** (20 MHz) | 11 channels in the US (13 in much of Europe), only 5 MHz apart. Best range and penetration; crowded (Bluetooth, microwaves). 20 MHz only |
| 5 GHz | Up to 25 at 20 MHz in the US, fewer when bonded | UNII-1 36–48; UNII-2 52–64 and UNII-2 Extended 100–144 need **DFS**; UNII-3 149–165. Shorter range, less interference |
| 6 GHz | 59 at 20 MHz, 14 at 80 MHz, 7 at 160 MHz (US) | **Wi-Fi 6E and 7 only**; **WPA3 or OWE mandatory**; no legacy clients |

- Standards: 802.11b/g (2.4 GHz), 802.11a (5), 802.11n Wi-Fi 4 (2.4/5), 802.11ac Wi-Fi 5 (5), 802.11ax Wi-Fi 6 (2.4/5) and 6E (adds 6), 802.11be Wi-Fi 7 (2.4/5/6).
- **Channel width** 20, 40, 80, 160 (320 in Wi-Fi 7) MHz: wider means more throughput but **fewer non-overlapping channels**. Use 20 MHz in 2.4 GHz, 20–40 MHz in dense 5 GHz designs.
- Neighbouring APs use different non-overlapping channels; a WLC's RRM assigns channels and power automatically.

### RF characteristics (1.5.b)

| Term | Meaning |
| --- | --- |
| **dBm** | Power relative to 1 mW: 0 dBm = 1 mW, 10 dBm = 10 mW, 20 dBm = 100 mW, 30 dBm = 1 W |
| **EIRP** | Transmit power − cable loss + antenna gain (dBi): 20 dBm − 3 dB + 6 dBi = 23 dBm |
| **RSSI** | Received signal in negative dBm. −67 dBm or better for voice/video; −80 dBm is poor |
| **SNR** | Signal − noise floor: −67 − (−92) = **25 dB**. Aim for 25 dB for voice, 20 dB for data |
| **Attenuation** | Any loss of signal strength through distance or obstacles |
| **Free-space path loss** | The wave spreads out: doubling the distance costs about 6 dB; 5/6 GHz lose more than 2.4 GHz |
| **Absorption** | Water, people and concrete soak up energy; worse at higher frequencies |
| **Reflection** | Bounces off metal and glass (lifts, shelving) |
| **Multipath** | Reflected copies arrive late and can cancel; MIMO (802.11n on) exploits it |

**Rule of 3s and 10s**: **+3 dB doubles**, **−3 dB halves**, **+10 dB is ×10**, **−10 dB is ÷10**. From 20 dBm (100 mW): 17 dBm = 50 mW, 23 dBm = 200 mW, 30 dBm = 1 W. And 13 dBm = 10 + 3 = 20 mW.

### Security protocols (1.5.c)

| Protocol | Authentication | Encryption | Notes |
| --- | --- | --- | --- |
| WEP | Open or shared static key | RC4 | Broken; never use |
| WPA | PSK or 802.1X | TKIP (RC4-based) | Stop-gap for WEP hardware; deprecated |
| WPA2 | Personal: **PSK**. Enterprise: **802.1X/EAP** | **AES-CCMP** | A captured 4-way handshake allows offline PSK guessing. PMF optional |
| WPA3-Personal | **SAE** | AES-CCMP | Resists offline guessing, forward secrecy, **PMF required** |
| WPA3-Enterprise | **802.1X/EAP** | AES-CCMP, or GCMP-256 in 192-bit mode | PMF required |
| OWE (Enhanced Open) | None (unauthenticated Diffie-Hellman) | AES, per client | Encrypted guest SSID with no password |

- **802.1X** roles: **supplicant** (client), **authenticator** (AP or WLC), **authentication server** (RADIUS, such as Cisco ISE). EAP methods: **EAP-TLS** (certificates on both sides, strongest), **PEAP** (server certificate, password inside a TLS tunnel), EAP-FAST, EAP-TTLS.
- **PMF** (802.11w) blocks spoofed deauthentication and disassociation frames.
- **WPA3 transition mode** lets WPA2 and WPA3 clients share one SSID.

### Causes of interference (1.5.d)

| Cause | Effect | Fix |
| --- | --- | --- |
| **Co-channel** | APs on the **same channel** share airtime (CSMA/CA) | Channel plan, lower power, narrower channels, fewer SSIDs |
| **Adjacent-channel** | **Overlapping** channels (1 and 3) corrupt frames, causing retries | Only 1, 6, 11 in 2.4 GHz |
| **Non-Wi-Fi** | Microwave ovens (about 2.45 GHz), Bluetooth, cordless phones, cameras raise the noise floor | Remove the source, use 5/6 GHz, spectrum analysis (CleanAir) |
| **DFS radar** | On UNII-2/2e the AP must **leave the channel** for 30 minutes; clients drop | Avoid DFS channels near airports and weather radar |

## 1.6 Client connectivity on Windows, macOS and Linux

Work bottom-up: **link or association → IP settings → ping the gateway → ping a remote IP → resolve a name**. The first step that fails shows the broken layer.

| Task | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Show IP configuration | `ipconfig /all` | `ifconfig en0`, `ipconfig getifaddr en0`, `networksetup -getinfo Wi-Fi` | `ip addr` |
| Renew DHCP | `ipconfig /release`, `ipconfig /renew` | `sudo ipconfig set en0 DHCP` | `nmcli connection up <name>` or `dhclient` |
| Show routes / gateway | `route print` | `netstat -rn` | `ip route` |
| DNS lookup and resolver | `nslookup`, `ipconfig /flushdns` | `nslookup`, `dig`, `scutil --dns` | `dig`, `nslookup`, `resolvectl status` |
| ARP / neighbour cache | `arp -a` | `arp -a` (`ndp -a` for IPv6) | `ip neigh` |
| Trace route | `tracert` | `traceroute` | `traceroute`, `tracepath` |
| Show Wi-Fi details | `netsh wlan show interfaces` | `sudo wdutil info` (replaces `airport -I`) | `nmcli device wifi list`, `iw dev wlan0 link` |

```bash
C:\> ipconfig /all
   Autoconfiguration IPv4 Address. . : 169.254.37.112(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :
C:\> netsh wlan show interfaces
    State                  : connected
    SSID                   : CORP
    Authentication         : WPA2-Enterprise
    Cipher                 : CCMP
    Channel                : 44
    Signal                 : 62%
```

This client **is associated** (802.1X succeeded) but has an **APIPA address and no gateway**: the fault is DHCP or the VLAN behind the WLAN, not Wi-Fi security.

```bash
$ ip addr show wlan0
    inet 10.20.30.57/24 brd 10.20.30.255 scope global dynamic noprefixroute wlan0
$ ip route
default via 10.20.30.1 dev wlan0 proto dhcp metric 600
10.20.30.0/24 dev wlan0 proto kernel scope link src 10.20.30.57 metric 600
```

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| 169.254.x.x (macOS "Self-assigned IP") | DHCP unreachable: VLAN, relay, pool, snooping | Fix DHCP (1.7) and the port VLAN |
| Pings the gateway, not remote IPs | Routing or ACL beyond the gateway | `tracert` / `traceroute`, check routes |
| Works by IP, fails by name | DNS server wrong or unreachable | `nslookup` / `dig`; fix the DNS setting |
| Repeated password prompt, 4-way handshake fails | **PSK mismatch** | Re-enter the passphrase |
| Old client cannot join a WPA3-only SSID | No **SAE** or PMF support | Update drivers or use WPA3 transition mode |
| 802.1X fails for one user | Wrong credentials, expired certificate, wrong **EAP method** in the profile | Fix the credentials, certificate or profile |
| 802.1X fails for every user | RADIUS server certificate not trusted, RADIUS unreachable, shared secret mismatch | Fix trust or the RADIUS settings |
| Saved profile fails after the SSID moved to WPA3 | Profile keeps the old security type | Forget the network and rejoin |

## 1.7 DHCPv4 client, server and relay

**DORA**: the client broadcasts a **Discover** (source 0.0.0.0, UDP 68 to 255.255.255.255, UDP 67); the server sends an **Offer**; the client broadcasts a **Request** (so other servers see its choice); the server sends an **Acknowledge** and the lease starts. The client renews at **50%** of the lease (unicast) and rebinds at **87.5%** (broadcast). Other messages: **NAK**, **Decline** (address already in use), **Release**.

```ios
R1(config)#ip dhcp excluded-address 192.168.10.1 192.168.10.10
R1(config)#ip dhcp pool VLAN10
R1(dhcp-config)#network 192.168.10.0 255.255.255.0
R1(dhcp-config)#default-router 192.168.10.1
R1(dhcp-config)#dns-server 192.168.50.10 192.168.50.11
R1(dhcp-config)#domain-name corp.example.com
R1(dhcp-config)#lease 7
```

- `ip dhcp excluded-address` is **global** and keeps static addresses (gateway, printers) out of the pool.
- The server picks the pool whose **`network`** matches the receiving interface or, for relayed requests, the **giaddr**.
- The default lease is **1 day** (`lease days hours minutes`, or `lease infinite`).
- The server pings an address before offering it. A reply records a **conflict**, and the address is not used until `clear ip dhcp conflict *`.

**Relay**: routers do not forward broadcasts. `ip helper-address` on the **client-facing interface or SVI** turns the Discover into a **unicast** to the server and sets **giaddr** to that interface's IP. It also forwards a few other UDP broadcasts (TFTP, DNS, NetBIOS) by default.

```ios
SW1(config)#interface vlan 10
SW1(config-if)#ip address 192.168.10.1 255.255.255.0
SW1(config-if)#ip helper-address 10.99.0.5
R2(config)#interface GigabitEthernet0/0/0
R2(config-if)#ip address dhcp
```

A router that is a DHCP **client** installs the learned default route with **AD 254**; check it with `show ip interface brief` (Method `DHCP`) and `show dhcp lease`.

```ios
R1#show ip dhcp binding
Bindings from all pools not associated with VRF:
IP address      Client-ID/              Lease expiration        Type       State      Interface
                Hardware address/
                User name
192.168.10.11   0100.5079.6668.00       Jan 02 2027 08:14 PM    Automatic  Active     GigabitEthernet0/0/1
R1#show ip dhcp pool

Pool VLAN10 :
 Utilization mark (high/low)    : 100 / 0
 Subnet size (first/next)       : 0 / 0
 Total addresses                : 254
 Leased addresses               : 231
 Excluded addresses             : 10
 Pending event                  : none
 1 subnet is currently in the pool :
 Current index        IP address range                    Leased/Excluded/Total
 192.168.10.242       192.168.10.1     - 192.168.10.254    231    / 10     / 254
R1#show ip dhcp conflict
IP address        Detection method   Detection time          VRF
192.168.10.15     Ping               Dec 26 2026 07:42 PM
```

- The client ID is **`01` + the MAC** (`01` = Ethernet).
- When **leased + excluded = total**, the pool is **exhausted**.
- `debug ip dhcp server events` shows assignments and conflicts live (`DHCPD: assigned IP address 192.168.10.11 to client 0100.5079.6668.00.`); `debug ip dhcp server packet` shows each message.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Clients in a remote VLAN get 169.254.x.x | **No `ip helper-address`**, or it is on the server-facing interface | Helper on the client-facing interface or SVI |
| Helper present, still no offers | Server has no route back to the **giaddr** subnet, or wrong helper IP | Add the route; fix the helper |
| Server ignores relayed requests | **No pool `network` matches the giaddr** | Fix the `network` statement |
| New clients fail, existing ones work | **Pool exhausted** | Bigger subnet, shorter lease, clear stale bindings |
| A client gets the gateway's address | Static addresses **not excluded** | `ip dhcp excluded-address` |
| Clients get addresses but cannot leave the subnet | Wrong **`default-router`** | Correct it in the pool |
| Offers dropped at the access switch | **DHCP snooping**: uplink **not trusted** | `ip dhcp snooping trust` on the uplink |
| Relay or IOS server drops option 82 packets from a snooping switch | Option 82 inserted with giaddr 0.0.0.0 | `no ip dhcp snooping information option` on the access switch |

## Exam patterns

| Question pattern | Pick this |
| --- | --- |
| Late collisions on a switch port | Duplex mismatch; this side is half duplex |
| CRC errors and runts on a full-duplex port | Duplex mismatch: the far end is half duplex |
| CRC errors rising, duplex matches | Bad cable, EMI, or faulty port/SFP |
| Giants rising | MTU or jumbo frame mismatch |
| One end hard-coded 100/full, other end auto | Auto end falls back to half duplex |
| Both ends hard-coded to different speeds | Link down/down (notconnect) |
| Output drops but no input errors | Congestion, not a cabling fault |
| `show interfaces status` shows `inactive` | Access VLAN does not exist |
| Optical Rx power low alarm | Dirty connector, excess loss or run too long |
| 10GBASE-SR at one end, 10GBASE-LR at the other | No link: optics must match |
| 3 dB of loss | Halves the power |
| Switch to switch with no Auto-MDIX | Crossover cable |
| Max copper run for Cat5e/6/6a | 100 m |
| 10GBASE-T at 100 m | Cat6a |
| Fiber for 10 km between buildings | Single-mode fiber (10GBASE-LR) |
| Hypervisor installed directly on server hardware | Type 1 (ESXi, Hyper-V, KVM) |
| Hypervisor running on a desktop OS | Type 2 (VMware Workstation, VirtualBox) |
| Shares the host OS kernel | Container |
| Connects VM vNICs to the physical NICs | Virtual switch (vSwitch) |
| Usable hosts in a /27 | 30 |
| Smallest mask for 50 hosts | /26 (255.255.255.192) |
| Broadcast address of 172.16.45.200/21 | 172.16.47.255 |
| Point-to-point IPv4 link with no wasted addresses | /31 (RFC 3021) |
| Host has a 169.254.x.x address | DHCP failed (APIPA) |
| Reaches local hosts only | Wrong or missing default gateway |
| Is 172.32.1.1 private? | No; 172.16.0.0/12 ends at 172.31.255.255 |
| Modified EUI-64 steps | Split MAC, insert FFFE, flip the 7th bit |
| EUI-64 interface ID for MAC 001A.2B3C.4D5E | 021A:2BFF:FE3C:4D5E |
| IPv6 link-local prefix | FE80::/10 |
| IPv6 prefix length for a LAN | /64 |
| IPv6 point-to-point router link | /127 |
| Typical IPv6 site allocation | /48 (65,536 /64 subnets) |
| Interface needs only a link-local address | `ipv6 enable` |
| Hosts get only FE80:: addresses | `ipv6 unicast-routing` missing, so no RAs |
| Default gateway for a stateful DHCPv6 client | Router Advertisement |
| Non-overlapping 2.4 GHz channels | 1, 6, 11 |
| Band where WPA3 or OWE is mandatory | 6 GHz |
| 100 mW in dBm | 20 dBm |
| Signal −67 dBm, noise −92 dBm | SNR 25 dB |
| WPA3-Personal authentication | SAE |
| AP leaves its 5 GHz channel suddenly | DFS radar detection |
| SSID, auth, cipher and signal on Windows | `netsh wlan show interfaces` |
| DNS resolver settings on macOS | `scutil --dns` |
| DHCP message order | Discover, Offer, Request, Acknowledge |
| Where `ip helper-address` goes | Client-facing interface or SVI |
| Leased + excluded = total in `show ip dhcp pool` | Pool exhausted |
| Offers dropped by a snooping switch | Uplink not trusted: `ip dhcp snooping trust` |
| AD of a DHCP-learned default route on IOS | 254 |

## Exam traps

- **The auto side of a half-configured link picks half duplex.** At 10 or 100 Mb/s an autonegotiating port facing a hard-coded port cannot learn the duplex and falls back to half. At 1000 Mb/s it uses full.
- **Late collisions and CRC errors appear on different ends.** The half-duplex end counts late collisions; the full-duplex end counts CRC errors and runts. Check which side the output comes from.
- **Output drops are not a cable fault.** They mean the egress queue overflowed. CRC, runts and input errors point to the physical layer.
- **A /31 is valid on point-to-point links.** It has no network or broadcast address, so both addresses are usable (RFC 3021).
- **172.16.0.0/12 stops at 172.31.255.255.** Addresses such as 172.32.0.1 and 172.15.0.1 are public.
- **Modified EUI-64 flips the 7th bit, not the first.** Insert FFFE in the middle of the MAC, not at the end. `00` becomes `02`, and `02` becomes `00`.
- **`::` may appear only once.** Leading zeros can be dropped in each hextet; trailing zeros cannot.
- **DHCPv6 never hands out a default gateway.** The gateway always comes from the router's RA, so a router without `ipv6 unicast-routing` breaks even stateful DHCPv6 clients.
- **`ip helper-address` goes where the clients are.** Put it on the client-facing interface or SVI, not on the interface toward the DHCP server.
- **+3 dB doubles, +10 dB multiplies by ten.** 20 dBm is 100 mW, 23 dBm is 200 mW and 30 dBm is 1 W.

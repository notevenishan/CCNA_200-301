export interface Exhibit {
  id: string;
  domain: number;
  sectionId: string;
  kind: string;
  lang: string;
  exhibit: string;
  question: string;
  /** Options may contain `inline code`. */
  options: string[];
  correct: number[];
  explain: string;
}

export const exhibits: Exhibit[] = [
  // Domain 1: Network Infrastructure and Connectivity
  {
    id: "ex-duplex-late-collisions",
    domain: 1,
    sectionId: "d1-1-1",
    kind: "show interfaces",
    lang: "ios",
    exhibit: `SW1#show interfaces GigabitEthernet1/0/10
GigabitEthernet1/0/10 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 0c11.2a3b.4c0a (bia 0c11.2a3b.4c0a)
  Description: To R-BRANCH G0/0/1
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 247/255, txload 3/255, rxload 2/255
  Encapsulation ARPA, loopback not set
  Keepalive set (10 sec)
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  5 minute input rate 1180000 bits/sec, 210 packets/sec
  5 minute output rate 1350000 bits/sec, 236 packets/sec
     4382110 packets input, 1873390221 bytes, 0 no buffer
     Received 21877 broadcasts (18011 multicasts)
     0 runts, 0 giants, 0 throttles
     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     5100293 packets output, 2417765012 bytes, 0 underruns
     1876 output errors, 3984 collisions, 2 interface resets
     0 babbles, 1876 late collision, 0 deferred
     0 lost carrier, 0 no carrier, 0 pause output`,
    question:
      "R-BRANCH G0/0/1 is hard-coded to `speed 100` and `duplex full`, and its CRC counter is rising. Users report slow transfers. What is the cause?",
    options: [
      "The copper cable is longer than 100 m and corrupts frames",
      "A speed mismatch between 100 Mb/s and 1000 Mb/s",
      "A duplex mismatch: SW1 negotiated half duplex because the router does not autonegotiate",
      "An MTU mismatch between SW1 and R-BRANCH",
    ],
    correct: [2],
    explain:
      "When the peer is hard-coded, the autonegotiating side can sense the speed but not the duplex, so at 100 Mb/s it falls back to half duplex. Late collisions on the half-duplex side and CRC errors on the full-duplex side are the classic sign. The link is up at 100 Mb/s on both ends, so speed is not mismatched.",
  },
  {
    id: "ex-fiber-rx-low",
    domain: 1,
    sectionId: "d1-1-1",
    kind: "show interfaces transceiver",
    lang: "ios",
    exhibit: `DIST1#show interfaces TenGigabitEthernet1/1/1 transceiver
If device is externally calibrated, only calibrated values are printed.
++ : high alarm, +  : high warning, -  : low warning, -- : low alarm.
NA or N/A: not applicable, Tx: transmit, Rx: receive.
mA: milliamperes, dBm: decibels (milliwatts).

                                           Optical   Optical
          Temperature  Voltage  Current   Tx Power  Rx Power
Port      (Celsius)    (Volts)  (mA)      (dBm)     (dBm)
--------- -----------  -------  --------  --------  --------
Te1/1/1     31.2       3.29      36.1      -2.4     -19.8 --

DIST1#show logging | include Te1/1/1
*Dec 26 03:11:42.906: %LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to down
*Dec 26 03:11:45.112: %LINK-3-UPDOWN: Interface TenGigabitEthernet1/1/1, changed state to up`,
    question: "The 10GBASE-LR single-mode link from DIST1 to CORE1 keeps flapping. What is the most likely cause?",
    options: [
      "The SFP's transmit laser on DIST1 has failed",
      "Too much loss on the receive path, such as a dirty connector, tight bend or damaged fibre",
      "A duplex mismatch between DIST1 and CORE1",
      "The link is configured as an access port instead of a trunk",
    ],
    correct: [1],
    explain:
      "Rx power of -19.8 dBm carries the `--` low-alarm flag, far below what an LR receiver needs. Tx power (-2.4 dBm) is normal, so DIST1's laser is fine. Clean or replace the fibre and connectors on the path from CORE1, and check CORE1's Tx.",
  },
  {
    id: "ex-ipv4-host-outside-subnet",
    domain: 1,
    sectionId: "d1-1-3",
    kind: "show ip interface brief",
    lang: "ios",
    exhibit: `R1#show ip interface brief | exclude unassigned
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   203.0.113.2     YES NVRAM  up                    up
GigabitEthernet0/0/1   192.168.10.1    YES NVRAM  up                    up
R1#show running-config interface GigabitEthernet0/0/1 | include ip address
 ip address 192.168.10.1 255.255.255.192`,
    question:
      "PC-A (192.168.10.45, mask 255.255.255.192, gateway 192.168.10.1) reaches the internet. PC-B (192.168.10.70, mask 255.255.255.192, gateway 192.168.10.1) is on the same switch and VLAN but cannot even ping its gateway. What is the problem?",
    options: [
      "PC-B's gateway must be 192.168.10.65",
      "PC-B needs mask 255.255.255.128 to reach 192.168.10.1",
      "192.168.10.70 is the broadcast address of its subnet",
      "PC-B's address is outside R1's subnet 192.168.10.0/26 (hosts .1 to .62)",
    ],
    correct: [3],
    explain:
      "A /26 has a block size of 64, so R1's subnet is 192.168.10.0 to .63. PC-B's .70 sits in the next block (.64/26), and its gateway is not in that subnet. Changing only PC-B's mask does not help, because R1 has no route back to .70 on that interface.",
  },
  {
    id: "ex-ipv6-eui64",
    domain: 1,
    sectionId: "d1-1-4",
    kind: "show running-config",
    lang: "ios",
    exhibit: `R1#show running-config interface GigabitEthernet0/0/0
Building configuration...

Current configuration : 112 bytes
!
interface GigabitEthernet0/0/0
 no ip address
 negotiation auto
 ipv6 address 2001:DB8:ACAD:10::/64 eui-64
end

R1#show interfaces GigabitEthernet0/0/0 | include address
  Hardware is ISR4331-3x1GE, address is 0c11.2a3b.4c01 (bia 0c11.2a3b.4c01)`,
    question: "Which global unicast address does GigabitEthernet0/0/0 use?",
    options: [
      "2001:DB8:ACAD:10:E11:2AFF:FE3B:4C01",
      "2001:DB8:ACAD:10:C11:2AFF:FE3B:4C01",
      "2001:DB8:ACAD:10:E11:2AFE:FF3B:4C01",
      "FE80::E11:2AFF:FE3B:4C01",
    ],
    correct: [0],
    explain:
      "Modified EUI-64 splits the MAC in half, inserts FFFE in the middle and flips the seventh bit of the first byte (0x0C becomes 0x0E). The FE80:: address is the link-local address, not the global one.",
  },
  {
    id: "ex-client-apipa",
    domain: 1,
    sectionId: "d1-1-6",
    kind: "ipconfig /all",
    lang: "text",
    exhibit: `C:\\> ipconfig /all

Ethernet adapter Ethernet:

   Connection-specific DNS Suffix  . :
   Description . . . . . . . . . . . : Intel(R) Ethernet Connection I219-LM
   Physical Address. . . . . . . . . : 3C-52-82-1A-7F-09
   DHCP Enabled. . . . . . . . . . . : Yes
   Autoconfiguration Enabled . . . . : Yes
   Link-local IPv6 Address . . . . . : fe80::8d4c:2e1f:a03b:61c2%12(Preferred)
   Autoconfiguration IPv4 Address. . : 169.254.97.14(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :
   DNS Servers . . . . . . . . . . . : fec0:0:0:ffff::1%1
                                       fec0:0:0:ffff::2%1
                                       fec0:0:0:ffff::3%1
   NetBIOS over Tcpip. . . . . . . . : Enabled`,
    question:
      "A user in VLAN 30 has no network access. The DHCP server is in the data centre on a different subnet. Which two checks are reasonable next steps? (Choose two.)",
    options: [
      "Set the DNS servers manually, because the fec0:: entries are invalid",
      "Check that the switch port is in the correct access VLAN",
      "Configure a static default gateway of 169.254.0.1 on the PC",
      "Check that the VLAN 30 SVI has an `ip helper-address` pointing to the DHCP server",
      "Replace the cable, because the adapter has no link",
    ],
    correct: [1, 3],
    explain:
      "A 169.254.x.x address means DHCP is enabled but no offer arrived. The link is up, because Windows only assigns APIPA on a connected adapter. Common causes are a port in the wrong VLAN or a missing or wrong DHCP relay on the gateway.",
  },
  {
    id: "ex-wifi-wrong-security",
    domain: 1,
    sectionId: "d1-1-6",
    kind: "Linux nmcli",
    lang: "text",
    exhibit: `$ nmcli -f SSID,CHAN,SIGNAL,SECURITY dev wifi list
SSID          CHAN  SIGNAL  SECURITY
CORP-SECURE   44    82      WPA3
GUEST         6     74      --

$ nmcli connection show CORP-SECURE | grep key-mgmt
802-11-wireless-security.key-mgmt:      wpa-psk

$ nmcli connection up CORP-SECURE
Error: Connection activation failed: Secrets were required, but not provided.`,
    question:
      "After the CORP-SECURE SSID was migrated, this Linux laptop can no longer join it. Other laptops with the correct passphrase connect. Which action fixes it?",
    options: [
      "Move the AP to channel 6 to improve the signal",
      "Run `sudo dhclient -r` and request a new DHCP lease",
      "Run `nmcli connection modify CORP-SECURE 802-11-wireless-security.key-mgmt sae`",
      "Lower the AP's transmit power to reduce co-channel interference",
    ],
    correct: [2],
    explain:
      "The SSID now advertises WPA3-Personal, which uses SAE, but the saved profile still uses WPA2-PSK (`wpa-psk`), so authentication fails before DHCP is even tried. The signal of 82 is strong, so RF changes will not help.",
  },
  {
    id: "ex-dhcp-relay-typo",
    domain: 1,
    sectionId: "d1-1-7",
    kind: "show running-config",
    lang: "ios",
    exhibit: `DSW1#show running-config interface Vlan20
interface Vlan20
 ip address 10.20.20.1 255.255.255.0
 ip helper-address 10.99.0.15
end

DSW1#show running-config interface Vlan30
interface Vlan30
 ip address 10.20.30.1 255.255.255.0
 ip helper-address 10.99.0.51
end

DSW1#ping 10.99.0.15
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.99.0.15, timeout is 2 seconds:
.....
Success rate is 0 percent (0/5)`,
    question:
      "Clients in VLAN 30 receive addresses, but clients in VLAN 20 do not. The DHCP server is 10.99.0.51 and has pools for both subnets. What is the cause?",
    options: [
      "The VLAN 20 helper address points to the wrong IP address",
      "`service dhcp` is disabled on DSW1",
      "The helper address must be configured on DSW1's uplink toward the server",
      "VLAN 20 clients need a static default gateway before DHCP works",
    ],
    correct: [0],
    explain:
      "Vlan20 relays to 10.99.0.15, which does not answer, instead of the server at 10.99.0.51. Disabling `service dhcp` would break relaying for VLAN 30 too. The helper belongs on the interface where client broadcasts arrive, which is the SVI.",
  },

  // Domain 2: Switching and Network Access
  {
    id: "ex-etherchannel-suspended",
    domain: 2,
    sectionId: "d2-2-1",
    kind: "show etherchannel summary",
    lang: "ios",
    exhibit: `SW1#show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)  Gi1/0/2(s)

SW1#show running-config interface GigabitEthernet1/0/1
interface GigabitEthernet1/0/1
 switchport trunk allowed vlan 10,20,30
 switchport mode trunk
 channel-group 1 mode active
end

SW1#show running-config interface GigabitEthernet1/0/2
interface GigabitEthernet1/0/2
 switchport trunk allowed vlan 10,20
 switchport mode trunk
 channel-group 1 mode active
end`,
    question: "Why is Gi1/0/2 not carrying traffic in Port-channel 1?",
    options: [
      "The partner port is configured for LACP passive mode",
      "Gi1/0/2 is administratively down",
      "PAgP is running on Gi1/0/2 instead of LACP",
      "Gi1/0/2's allowed VLAN list differs from Gi1/0/1, so it is suspended",
    ],
    correct: [3],
    explain:
      "The `(s)` flag means suspended: the member's settings do not match the bundle. All members must have identical trunk settings, so configure them on the Port-channel interface. Active with passive does form an LACP channel, and a down port would show `(D)`.",
  },
  {
    id: "ex-trunk-allowed-missing",
    domain: 2,
    sectionId: "d2-2-1",
    kind: "show interfaces trunk",
    lang: "ios",
    exhibit: `SW1#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      1

Port        Vlans allowed on trunk
Gi1/0/24    1,10,20

Port        Vlans allowed and active in management domain
Gi1/0/24    1,10,20

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    1,10,20

SW1#show vlan brief | include ^30
30   SALES                            active    Gi1/0/5, Gi1/0/6`,
    question:
      "Hosts in VLAN 30 on SW2 cannot reach their gateway, which is an SVI on SW1. Gi1/0/24 is the trunk to SW2. Which command on SW1 Gi1/0/24 fixes this without disrupting other VLANs?",
    options: [
      "`switchport trunk allowed vlan 30`",
      "`switchport trunk allowed vlan add 30`",
      "`switchport trunk native vlan 30`",
      "`switchport access vlan 30`",
    ],
    correct: [1],
    explain:
      "VLAN 30 exists on SW1 but is not in the trunk's allowed list. The `add` keyword appends it. Without `add`, the command replaces the list with VLAN 30 only, cutting VLANs 1, 10 and 20.",
  },
  {
    id: "ex-native-vlan-mismatch",
    domain: 2,
    sectionId: "d2-2-1",
    kind: "syslog + show interfaces trunk",
    lang: "ios",
    exhibit: `SW1#
*Dec 26 09:14:22.731: %CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/24 (99), with SW2 GigabitEthernet1/0/24 (1).
SW1#show interfaces GigabitEthernet1/0/24 trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/24    10,20,99

Port        Vlans allowed and active in management domain
Gi1/0/24    10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20`,
    question: "Which two statements are true? (Choose two.)",
    options: [
      "SW1 uses native VLAN 99 on Gi1/0/24 and SW2 uses native VLAN 1",
      "The trunk stays down until the native VLANs match",
      "Spanning tree has blocked VLAN 99 on Gi1/0/24 because of the mismatch",
      "Tagged traffic for VLANs 10 and 20 is dropped",
      "CDP must be disabled to clear the message",
    ],
    correct: [0, 2],
    explain:
      "The CDP message lists each side's native VLAN in brackets. The trunk still forms and tagged VLANs 10 and 20 pass, but Rapid PVST+ blocks the mismatched native VLAN on the port (PVID inconsistent), so 99 is missing from the forwarding list. Without that protection, untagged frames would leak between VLAN 99 and VLAN 1; set the same native VLAN on both ends.",
  },
  {
    id: "ex-voice-vlan-missing",
    domain: 2,
    sectionId: "d2-2-2",
    kind: "show interfaces switchport",
    lang: "ios",
    exhibit: `SW1#show interfaces GigabitEthernet1/0/5 switchport
Name: Gi1/0/5
Switchport: Enabled
Administrative Mode: static access
Operational Mode: static access
Administrative Trunking Encapsulation: dot1q
Operational Trunking Encapsulation: native
Negotiation of Trunking: Off
Access Mode VLAN: 10 (DATA)
Trunking Native Mode VLAN: 1 (default)
Administrative Native VLAN tagging: enabled
Voice VLAN: none
Administrative private-vlan host-association: none
Operational private-vlan: none`,
    question:
      "A Cisco IP phone with a PC behind it is connected to Gi1/0/5. The phone gets an address from the data scope (VLAN 10) instead of the voice scope (VLAN 110). Which command fixes this?",
    options: [
      "`switchport access vlan 110`",
      "`switchport voice vlan 110`",
      "`switchport mode trunk` with `switchport trunk native vlan 110`",
      "`power inline static max 30000`",
    ],
    correct: [1],
    explain:
      "`Voice VLAN: none` means the switch tells the phone (through CDP or LLDP) about no voice VLAN, so the phone uses the access VLAN. Adding `switchport voice vlan 110` makes the phone tag voice in VLAN 110 while the PC stays untagged in VLAN 10. Changing the access VLAN would move the PC instead.",
  },
  {
    id: "ex-cdp-vs-documentation",
    domain: 2,
    sectionId: "d2-2-3",
    kind: "show cdp neighbors",
    lang: "ios",
    exhibit: `SW1#show cdp neighbors
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,
                  D - Remote, C - CVTA, M - Two-port Mac Relay

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW3.example.com  Gig 1/0/23        152             S I    C9300-48P Gig 1/0/1
SW2.example.com  Gig 1/0/24        171             S I    C9300-48P Gig 1/0/1
R1               Gig 1/0/48        138          R B S I   ISR4331   Gig 0/0/1

Total cdp entries displayed : 3`,
    question:
      "The documentation says SW1 Gi1/0/23 connects to SW2 Gi1/0/1 and SW1 Gi1/0/24 connects to SW3 Gi1/0/1. What does the exhibit show?",
    options: [
      "The cables are swapped: Gi1/0/23 goes to SW3 and Gi1/0/24 goes to SW2",
      "SW2 and SW3 connect to SW1 through their own Gi1/0/23 and Gi1/0/24 ports",
      "The documentation is correct, because Port ID shows SW1's local port",
      "R1 connects to SW1 through R1's port Gig 1/0/48",
    ],
    correct: [0],
    explain:
      "Local Intrfce is SW1's port and Port ID is the neighbour's port. SW3 is seen on Gi1/0/23 and SW2 on Gi1/0/24, the reverse of the documentation, while both neighbours use their Gi1/0/1.",
  },
  {
    id: "ex-extended-ping-source",
    domain: 2,
    sectionId: "d2-2-4",
    kind: "ping",
    lang: "ios",
    exhibit: `R1#ping 10.2.2.2
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms
R1#ping 10.2.2.2 source Loopback0
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
Packet sent with a source address of 172.16.1.1
.....
Success rate is 0 percent (0/5)`,
    question:
      "R1 G0/0/0 (10.12.0.1/30) connects to R2 (10.12.0.2/30). Server 10.2.2.2 is on R2's LAN and uses R2 as its gateway. R1 Loopback0 is 172.16.1.1/24. What explains the result?",
    options: [
      "R1 has no route to 10.2.2.0/24",
      "The path MTU drops 100-byte packets",
      "R2's interface toward R1 is down",
      "R2 has no route back to 172.16.1.0/24",
    ],
    correct: [3],
    explain:
      "The first ping is sourced from 10.12.0.1, a subnet R2 is directly connected to, so replies return. Sourcing from Loopback0 fails, which points to the return path: R2 does not know how to reach 172.16.1.0/24. The successful first ping rules out the other options.",
  },
  {
    id: "ex-bpduguard-errdisable",
    domain: 2,
    sectionId: "d2-2-5",
    kind: "syslog",
    lang: "ios",
    exhibit: `SW1#
*Dec 26 10:02:41.115: %SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet1/0/12 with BPDU Guard enabled. Disabling port.
*Dec 26 10:02:41.116: %PM-4-ERR_DISABLE: bpduguard error detected on Gi1/0/12, putting Gi1/0/12 in err-disable state
*Dec 26 10:02:42.119: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet1/0/12, changed state to down
*Dec 26 10:02:43.115: %LINK-3-UPDOWN: Interface GigabitEthernet1/0/12, changed state to down
SW1#show interfaces status err-disabled

Port      Name               Status       Reason               Err-disabled Vlans
Gi1/0/12  Desk-3F-012        err-disabled bpduguard`,
    question: "A user plugged a small unmanaged-looking switch into the desk port. What happened, and how is the port recovered?",
    options: [
      "Port security shut the port because a second MAC address appeared; clear the sticky MAC",
      "Root guard put the port in a root-inconsistent state; it recovers automatically",
      "BPDU guard err-disabled the port; remove the switch, then `shutdown` and `no shutdown`",
      "Loop guard blocked the port; it recovers when BPDUs stop arriving",
    ],
    correct: [2],
    explain:
      "The device sent BPDUs into a PortFast edge port with BPDU guard, so the port was err-disabled (reason `bpduguard`). Remove the cause and bounce the port, or use errdisable recovery. Root guard and loop guard block the port but never err-disable it.",
  },
  {
    id: "ex-stp-root-and-roles",
    domain: 2,
    sectionId: "d2-2-5",
    kind: "show spanning-tree",
    lang: "ios",
    exhibit: `SW3#show spanning-tree vlan 10

VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0c11.2a00.1100
             Cost        4
             Port        1 (GigabitEthernet1/0/1)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     0c11.2a00.3300
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec
             Aging Time  300 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/1             Root FWD 4         128.1    P2p
Gi1/0/2             Altn BLK 4         128.2    P2p
Gi1/0/10            Desg FWD 4         128.10   P2p Edge`,
    question: "Which two statements are true? (Choose two.)",
    options: [
      "SW3 is the root bridge for VLAN 10",
      "The root bridge has a configured priority of 24576 for VLAN 10",
      "Gi1/0/2 forwards traffic as a second path to the root",
      "Gi1/0/10 is a trunk link to another switch",
      "SW3 reaches the root through Gi1/0/1 with a root path cost of 4",
    ],
    correct: [1, 4],
    explain:
      "The Root ID differs from SW3's Bridge ID, so SW3 is not root. Root priority 24586 is 24576 plus the VLAN 10 extended system ID. Gi1/0/2 is an alternate port in the discarding state (shown as BLK), and `Edge` marks a PortFast host port.",
  },

  // Domain 3: IP Routing
  {
    id: "ex-route-longest-prefix",
    domain: 3,
    sectionId: "d3-3-1",
    kind: "show ip route",
    lang: "ios",
    exhibit: `R1#show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2
       E1 - OSPF external type 1, E2 - OSPF external type 2
       * - candidate default, U - per-user static route

Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 10 subnets, 5 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/0/1
C        10.0.13.0/30 is directly connected, GigabitEthernet0/0/2
L        10.0.13.1/32 is directly connected, GigabitEthernet0/0/2
C        10.0.14.0/30 is directly connected, GigabitEthernet0/0/3
L        10.0.14.1/32 is directly connected, GigabitEthernet0/0/3
O        10.1.0.0/16 [110/3] via 10.0.12.2, 00:12:44, GigabitEthernet0/0/1
O        10.1.5.0/24 [110/2] via 10.0.13.2, 00:12:44, GigabitEthernet0/0/2
S        10.1.5.128/26 [1/0] via 10.0.14.2
O        10.1.5.192/26 [110/2] via 10.0.13.2, 00:12:44, GigabitEthernet0/0/2
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0/0`,
    question: "Which next hop does R1 use for a packet to 10.1.5.190?",
    options: [
      "10.0.13.2, using the 10.1.5.0/24 OSPF route",
      "10.0.12.2, using the 10.1.0.0/16 OSPF route",
      "10.0.14.2, using the 10.1.5.128/26 static route",
      "203.0.113.1, using the default route",
    ],
    correct: [2],
    explain:
      "10.1.5.128/26 covers .128 to .191, so it is the longest matching prefix for .190. The 10.1.5.192/26 route starts at .192 and does not match. AD and metric only break ties between routes with the same prefix length.",
  },
  {
    id: "ex-floating-static-wrong-ad",
    domain: 3,
    sectionId: "d3-3-2",
    kind: "show ip route",
    lang: "ios",
    exhibit: `R1#show running-config | include ip route
ip route 0.0.0.0 0.0.0.0 203.0.113.1 5
R1#show ip route 0.0.0.0
Routing entry for 0.0.0.0/0, supernet
  Known via "static", distance 5, metric 0, candidate default path
  Routing Descriptor Blocks:
  * 203.0.113.1
      Route metric is 0, traffic share count is 1
R1#show ip ospf database external | include Link State ID|Advertising
  Link State ID: 0.0.0.0 (External Network Number )
  Advertising Router: 10.255.0.1`,
    question:
      "R1 should use the OSPF default route advertised by HQ (10.255.0.1) and use the ISP link at 203.0.113.1 only as a backup. Which change achieves this?",
    options: [
      "Re-enter the static route with an administrative distance above 110, such as 130",
      "Lower the static route's administrative distance to 1",
      "Add `default-information originate` under OSPF on R1",
      "Increase the OSPF cost on R1's link to HQ",
    ],
    correct: [0],
    explain:
      "A floating static route needs a higher AD than the route it backs up. AD 5 beats OSPF's 110, so the backup is always used. With AD 130 it is installed only when the OSPF default disappears. OSPF cost does not compete with AD.",
  },
  {
    id: "ex-ipv6-static-bad-nexthop",
    domain: 3,
    sectionId: "d3-3-2",
    kind: "show ipv6 route",
    lang: "ios",
    exhibit: `R1#show ipv6 interface brief
GigabitEthernet0/0/0   [up/up]
    FE80::1
    2001:DB8:ACAD:1::1
GigabitEthernet0/0/1   [up/up]
    FE80::1
    2001:DB8:ACAD:12::1
R1#show running-config | include ipv6 route
ipv6 route 2001:DB8:ACAD:3::/64 2001:DB8:ACAD:21::2
R1#show ipv6 route static
IPv6 Routing Table - default - 5 entries
Codes: C - Connected, L - Local, S - Static, U - Per-user Static route
       B - BGP, R - RIP, H - NHRP, I1 - ISIS L1
       I2 - ISIS L2, IA - ISIS interarea, IS - ISIS summary, D - EIGRP
       EX - EIGRP external, ND - ND Default, NDp - ND Prefix, DCE - Destination
       NDr - Redirect, O - OSPF Intra, OI - OSPF Inter, OE1 - OSPF ext 1
       OE2 - OSPF ext 2, ON1 - OSPF NSSA ext 1, ON2 - OSPF NSSA ext 2

R1#`,
    question:
      "Hosts on 2001:DB8:ACAD:1::/64 cannot reach 2001:DB8:ACAD:3::/64 behind R2. R2's interface toward R1 is 2001:DB8:ACAD:12::2. What is the problem?",
    options: [
      "IPv6 static routes must use a link-local next hop",
      "The destination must be configured as a /128 host route",
      "G0/0/1 needs `ipv6 enable` before it can forward",
      "The next hop is mistyped (:21:: instead of :12::), so the route is not installed",
    ],
    correct: [3],
    explain:
      "2001:DB8:ACAD:21::2 is not on any connected prefix, so the recursive lookup fails and the static route never enters the table (no S entries). Global next hops are allowed, and G0/0/1 already has IPv6 addresses.",
  },
  {
    id: "ex-ospf-exstart-mtu",
    domain: 3,
    sectionId: "d3-3-3",
    kind: "show ip ospf neighbor",
    lang: "ios",
    exhibit: `R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        1   EXCHANGE/DR     00:00:35    10.0.12.2       GigabitEthernet0/0/1
R1#show interfaces GigabitEthernet0/0/1 | include MTU
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,

R2#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.1        1   EXSTART/BDR     00:00:38    10.0.12.1       GigabitEthernet0/0/1
R2#show interfaces GigabitEthernet0/0/1 | include MTU
  MTU 1400 bytes, BW 1000000 Kbit/sec, DLY 10 usec,`,
    question: "The adjacency between R1 and R2 never reaches FULL. What is the cause?",
    options: [
      "The hello and dead timers do not match",
      "The interface MTUs do not match (1500 and 1400)",
      "The routers are configured in different areas",
      "Both routers use the same router ID",
    ],
    correct: [1],
    explain:
      "Neighbours stuck in EXSTART or EXCHANGE point to an MTU mismatch: database description packets carry the MTU, and the router with the smaller MTU rejects them. Timer or area mismatches stop the neighbours before 2-Way, so they would not appear at all.",
  },
  {
    id: "ex-ospf-dr-election",
    domain: 3,
    sectionId: "d3-3-3",
    kind: "show ip ospf neighbor",
    lang: "ios",
    exhibit: `R1#show ip ospf interface GigabitEthernet0/0/0 | include Priority|Designated
  Transmit Delay is 1 sec, State DROTHER, Priority 1
  Designated Router (ID) 10.255.0.3, Interface address 10.10.0.3
  Backup Designated router (ID) 10.255.0.4, Interface address 10.10.0.4
R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        0   2WAY/DROTHER    00:00:34    10.10.0.2       GigabitEthernet0/0/0
10.255.0.3        1   FULL/DR         00:00:31    10.10.0.3       GigabitEthernet0/0/0
10.255.0.4        1   FULL/BDR        00:00:39    10.10.0.4       GigabitEthernet0/0/0`,
    question: "R1 (router ID 10.255.0.1) shares a broadcast segment with three routers. Which two statements are true? (Choose two.)",
    options: [
      "R3 is the DR because it has the highest router ID",
      "R1 is the BDR on this segment",
      "R2 can never become DR or BDR on this segment",
      "The 2WAY state between R1 and R2 is normal for two DROTHER routers",
      "R4 should be the DR, so the adjacency with R3 is broken",
    ],
    correct: [2, 3],
    explain:
      "Priority 0 removes R2 from the election. DROTHERs form FULL adjacencies only with the DR and BDR and stay in 2-Way with each other. R3 is DR despite R4's higher router ID because the election does not preempt: R3 was elected before R4 joined.",
  },
  {
    id: "ex-ospf-router-id",
    domain: 3,
    sectionId: "d3-3-3",
    kind: "show ip interface brief",
    lang: "ios",
    exhibit: `R3#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   192.168.50.1    YES NVRAM  up                    up
GigabitEthernet0/0/1   172.16.0.1      YES NVRAM  up                    up
Loopback0              10.255.0.9      YES NVRAM  up                    up
Loopback1              10.255.0.12     YES NVRAM  up                    up
R3#show running-config | section router ospf
router ospf 1
 network 10.255.0.0 0.0.0.255 area 0
 network 172.16.0.0 0.0.0.255 area 0
 network 192.168.50.0 0.0.0.255 area 0`,
    question: "OSPF process 1 has just been started with this configuration. Which router ID does R3 use?",
    options: ["192.168.50.1", "172.16.0.1", "10.255.0.9", "10.255.0.12"],
    correct: [3],
    explain:
      "With no `router-id` command, OSPF picks the highest IP address on an up loopback interface. Only if there were no loopbacks would it use the highest physical interface address (192.168.50.1).",
  },
  {
    id: "ex-hsrp-no-preempt",
    domain: 3,
    sectionId: "d3-3-4",
    kind: "show standby brief",
    lang: "ios",
    exhibit: `R1#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/1     10   110   Standby 10.10.10.3      local           10.10.10.1

R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/1     10   100   Active  local           10.10.10.2      10.10.10.1`,
    question: "R1 is meant to be the active gateway. It came back after a reload but stays in Standby. Why?",
    options: [
      "R1 is not configured to preempt",
      "R2 has a higher priority than R1",
      "The routers use different virtual IP addresses",
      "The routers are in different HSRP groups",
    ],
    correct: [0],
    explain:
      "R1 has the higher priority (110) but no `P` flag. HSRP preemption is off by default, so R1 cannot take over from an active router that is already working. Both routers show group 10 and VIP 10.10.10.1.",
  },

  // Domain 4: Network Services and Security
  {
    id: "ex-aaa-no-local-fallback",
    domain: 4,
    sectionId: "d4-4-1",
    kind: "show running-config",
    lang: "ios",
    exhibit: `R1#show running-config | section aaa
aaa new-model
aaa group server tacacs+ TAC-SERVERS
 server name ISE1
 server name ISE2
aaa authentication login default group TAC-SERVERS
aaa authorization exec default group TAC-SERVERS local
aaa session-id common
R1#show running-config | include username
username backup privilege 15 secret 9 $9$hN3xQ0rT1lV2kE$y8Fh0LwZ2pQe7Rk1sVt5mXc9dJb3uYa6nGi4oHq0wTe`,
    question:
      "Both TACACS+ servers are offline. The administrator cannot log in over SSH with the local account `backup`. Which change fixes this?",
    options: [
      "Add `login local` under `line vty 0 4`",
      "Change the login list to `aaa authentication login default group TAC-SERVERS local`",
      "Remove the `aaa authorization exec` command",
      "Add `transport input ssh` under `line vty 0 4`",
    ],
    correct: [1],
    explain:
      "The default login method list has no fallback, so when the servers do not respond, login fails. Adding `local` makes IOS use the local user database when the servers are unreachable (not when they reject the user). Line-level `login local` is not used once AAA method lists apply.",
  },
  {
    id: "ex-nat-acl-wildcard",
    domain: 4,
    sectionId: "d4-4-3",
    kind: "show ip nat translations",
    lang: "ios",
    exhibit: `R1#show running-config | include ip nat
 ip nat outside
 ip nat inside
ip nat inside source list NAT-USERS interface GigabitEthernet0/0/0 overload
R1#show ip access-lists NAT-USERS
Standard IP access list NAT-USERS
    10 permit 10.1.10.0, wildcard bits 0.0.0.255 (1842 matches)
    20 permit 10.1.20.0, wildcard bits 0.0.0.127 (311 matches)
R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.2:51012     10.1.10.21:51012      198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.2:51544     10.1.20.40:51544      198.51.100.80:443     198.51.100.80:443
udp  203.0.113.2:60211     10.1.10.35:60211      192.0.2.53:53         192.0.2.53:53`,
    question: "Host 10.1.20.40 reaches the internet, but host 10.1.20.200 in the same /24 cannot. What fixes this?",
    options: [
      "Add `ip nat inside` on the VLAN 20 interface",
      "Change line 20 of NAT-USERS to `permit 10.1.20.0 0.0.0.255`",
      "Replace `overload` with a NAT pool, because PAT supports only 254 hosts",
      "Clear the NAT table with `clear ip nat translation *`",
    ],
    correct: [1],
    explain:
      "Wildcard 0.0.0.127 matches only 10.1.20.0 to .127, so .200 is never selected for translation. VLAN 20 is already an inside interface (.40 is translated), and PAT can handle thousands of sessions on one address.",
  },
  {
    id: "ex-dns-missing-record",
    domain: 4,
    sectionId: "d4-4-4",
    kind: "Packet capture",
    lang: "text",
    exhibit: `No.  Time      Source        Destination   Protocol  Info
41   0.000000  10.1.20.57    10.1.1.53     DNS       Standard query 0x1a2b A intranet.example.com
42   0.001834  10.1.1.53     10.1.20.57    DNS       Standard query response 0x1a2b No such name A intranet.example.com SOA dns1.example.com
43   1.204417  10.1.20.57    10.1.1.53     DNS       Standard query 0x5c01 A portal.example.com
44   1.205990  10.1.1.53     10.1.20.57    DNS       Standard query response 0x5c01 A portal.example.com CNAME web01.example.com A 10.1.50.20
45   1.207112  10.1.20.57    10.1.50.20    TCP       51322 → 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
46   1.207901  10.1.50.20    10.1.20.57    TCP       443 → 51322 [SYN, ACK] Seq=0 Ack=1 Win=65160 Len=0 MSS=1460`,
    question:
      "`https://portal.example.com` works but `https://intranet.example.com` fails. Both sites are hosted on web01 (10.1.50.20). What should the DNS administrator do?",
    options: [
      "Create a PTR record for 10.1.50.20",
      "Allow TCP 443 to 10.1.50.20 on the firewall",
      "Correct the MX record for example.com",
      "Create a record for intranet.example.com, such as a CNAME to web01.example.com",
    ],
    correct: [3],
    explain:
      "The server answers `No such name` (NXDOMAIN) for intranet.example.com, so the record is missing. The portal lookup and the TCP handshake to 10.1.50.20:443 succeed, which rules out the firewall. PTR and MX records are not used for forward web lookups.",
  },
  {
    id: "ex-acl-order-hits",
    domain: 4,
    sectionId: "d4-4-6",
    kind: "show access-lists",
    lang: "ios",
    exhibit: `R1#show access-lists BRANCH-IN
Extended IP access list BRANCH-IN
    10 deny tcp 10.20.0.0 0.0.255.255 any eq 22 (57 matches)
    20 deny ip 10.20.30.0 0.0.0.255 host 10.99.0.10 (1204 matches)
    30 permit tcp host 10.20.30.25 host 10.99.0.10 eq 443
    40 permit ip 10.20.0.0 0.0.255.255 any (98211 matches)
R1#show ip interface GigabitEthernet0/0/1 | include access list
  Outgoing access list is not set
  Inbound  access list is BRANCH-IN`,
    question:
      "Host 10.20.30.25 must reach HTTPS on 10.99.0.10, but the connection fails. Which change fixes it while keeping the rest of the policy?",
    options: [
      "None in the ACL; line 40 already permits all 10.20.0.0/16 traffic",
      "Apply BRANCH-IN outbound instead of inbound",
      "Add `15 permit tcp host 10.20.30.25 host 10.99.0.10 eq 443`",
      "Remove the implicit deny at the end of BRANCH-IN",
    ],
    correct: [2],
    explain:
      "ACLs stop at the first match. Line 20 denies the whole 10.20.30.0/24 to 10.99.0.10 before line 30 is checked, which is why line 30 has no matches. Inserting the permit as sequence 15 puts it ahead of the deny.",
  },
  {
    id: "ex-dhcp-snooping-untrusted-uplink",
    domain: 4,
    sectionId: "d4-4-7",
    kind: "show ip dhcp snooping",
    lang: "ios",
    exhibit: `SW1#show ip dhcp snooping
Switch DHCP snooping is enabled
Switch DHCP gleaning is disabled
DHCP snooping is configured on following VLANs:
10
DHCP snooping is operational on following VLANs:
10
Insertion of option 82 is enabled
   circuit-id default format: vlan-mod-port
   remote-id: 0c11.2a3b.4c00 (MAC)
Option 82 on untrusted port is not allowed
Verification of hwaddr field is enabled
Verification of giaddr field is enabled
DHCP snooping trust/rate is configured on the following Interfaces:

Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------
GigabitEthernet1/0/5       no         no              15

SW1#
*Dec 26 08:30:12.417: %DHCP_SNOOPING-5-DHCP_SNOOPING_UNTRUSTED_PORT: DHCP_SNOOPING drop message on untrusted port, message type: DHCPOFFER, MAC sa: 0c11.2a77.0001`,
    question:
      "After DHCP snooping was enabled for VLAN 10, clients stopped getting addresses. Gi1/0/48 is the uplink to DIST1, which relays DHCP for VLAN 10. Which action restores DHCP and keeps the protection?",
    options: [
      "Configure `ip dhcp snooping trust` on Gi1/0/48",
      "Configure `ip dhcp snooping trust` on Gi1/0/5",
      "Raise the rate limit on Gi1/0/5 to 100 pps",
      "Remove VLAN 10 from `ip dhcp snooping vlan`",
    ],
    correct: [0],
    explain:
      "All ports are untrusted by default, and only Gi1/0/5 appears in the trust table (untrusted). Server replies (DHCPOFFER) from the uplink are therefore dropped. Trust only the port that faces the real DHCP server or relay. Removing the VLAN would restore DHCP but drop the protection.",
  },
  {
    id: "ex-port-security-restrict",
    domain: 4,
    sectionId: "d4-4-7",
    kind: "show port-security",
    lang: "ios",
    exhibit: `SW1#show port-security interface GigabitEthernet1/0/7
Port Security              : Enabled
Port Status                : Secure-up
Violation Mode             : Restrict
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 1
Total MAC Addresses        : 1
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : 0050.7966.6802:20
Security Violation Count   : 37`,
    question:
      "The sticky MAC on Gi1/0/7 belongs to the user's PC. A second device, 0050.7966.6802, was connected through a small hub. Which two statements describe Gi1/0/7? (Choose two.)",
    options: [
      "The port still forwards traffic from its sticky MAC address",
      "The port is err-disabled and must be bounced",
      "Frames from 0050.7966.6802 are forwarded but logged",
      "Frames from 0050.7966.6802 are dropped, counted and logged",
      "In protect mode the violation counter would also increase",
    ],
    correct: [0, 3],
    explain:
      "Restrict mode drops frames from unknown MACs, increments the counter and sends syslog and SNMP alerts, while the port stays Secure-up for the allowed sticky MAC. Shutdown mode would err-disable the port, and protect mode drops silently without counting.",
  },

  // Domain 5: AI, and Network Operations and Management
  {
    id: "ex-ai-trunk-replace",
    domain: 5,
    sectionId: "d5-5-1",
    kind: "AI assistant recommendation",
    lang: "text",
    exhibit: `ACC-SW4#show interfaces trunk | include Gi1/0/49
Gi1/0/49    on               802.1q         trunking      999
Gi1/0/49    10,20,30,99
Gi1/0/49    10,20,30,99
Gi1/0/49    10,20,30,99

Assistant - proposed change (awaiting approval)
  Goal:   extend new VLAN 40 (CAMERAS) to the distribution switch
  Device: ACC-SW4
    interface GigabitEthernet1/0/49
     switchport trunk allowed vlan 40
  Risk:   low, no impact on existing traffic`,
    question: "An AI agent proposes this change and waits for approval. What should the engineer do?",
    options: [
      "Approve it, because adding a VLAN to a trunk is a low-risk change",
      "Approve it in a maintenance window, because only spanning tree reconverges",
      "Reject it: the command replaces the allowed list and cuts VLANs 10, 20, 30 and 99; use `switchport trunk allowed vlan add 40`",
      "Reject it, because VLAN 40 must first be set as the trunk's native VLAN",
    ],
    correct: [2],
    explain:
      "Without `add`, `switchport trunk allowed vlan` overwrites the list, so the uplink would carry only VLAN 40 and every existing user VLAN would lose its path. The agent's \"low risk\" claim is not backed by the evidence, which is exactly why state-changing actions need human review.",
  },
  {
    id: "ex-prompt-secrets",
    domain: 5,
    sectionId: "d5-5-2",
    kind: "AI prompt",
    lang: "text",
    exhibit: `Draft prompt for a public AI chatbot (not on the company's approved list):

You are a senior Cisco network engineer. Branch router R-BR2 (ISR 4331,
IOS XE 17.9) drops its IPsec tunnel to HQ every few hours. Here is the
running configuration:

hostname R-BR2
enable secret 9 $9$hN3xQ0rT1lV2kE$y8Fh0LwZ2pQe7Rk1sVt5mXc9dJb3uYa6nGi4oHq0wTe
crypto isakmp key Br4nch2HQ-2026 address 203.0.113.10
snmp-server community N0c-RW-77 RW
interface GigabitEthernet0/0/0
 ip address 198.51.100.2 255.255.255.252

List the three most likely causes in a table with columns Cause, Evidence, Next check.`,
    question: "Which two changes are required before this prompt is sent? (Choose two.)",
    options: [
      "Remove the persona line, because personas reduce accuracy",
      "Send it only to a company-approved AI service",
      "Replace the pre-shared key, community string and secret values with placeholders such as `<removed>`",
      "Remove the platform and release, because they identify the device",
      "Ask for free-form prose instead of a table",
    ],
    correct: [1, 2],
    explain:
      "Data classification comes first: internal configs go only to approved services, and secret values must be masked while keeping the lines. The persona, the platform and release, and the table format all make the prompt better and should stay.",
  },
  {
    id: "ex-ansible-ios-command",
    domain: 5,
    sectionId: "d5-5-5",
    kind: "Ansible playbook run",
    lang: "yaml",
    exhibit: `# check-uplinks.yml
- name: Check uplinks
  hosts: access_switches
  gather_facts: false
  tasks:
    - name: Run show command
      cisco.ios.ios_command:
        commands:
          - show interfaces GigabitEthernet1/0/49 status
      register: uplink

    - name: Print result
      ansible.builtin.debug:
        var: uplink.stdout_lines[0]

# $ ansible-playbook -i inventory.yml check-uplinks.yml
TASK [Run show command] ********************************************************
ok: [acc-sw1]
ok: [acc-sw2]
fatal: [acc-sw3]: UNREACHABLE! => {"changed": false, "msg": "ssh connect failed: Connection timed out", "unreachable": true}

TASK [Print result] ************************************************************
ok: [acc-sw1] => {
    "uplink.stdout_lines[0]": [
        "Port         Name               Status       Vlan       Duplex  Speed Type",
        "Gi1/0/49     Uplink-DIST1       connected    trunk        full    10G SFP-10GBase-SR"
    ]
}
ok: [acc-sw2] => {
    "uplink.stdout_lines[0]": [
        "Port         Name               Status       Vlan       Duplex  Speed Type",
        "Gi1/0/49     Uplink-DIST1       err-disabled 1            full    10G SFP-10GBase-SR"
    ]
}

PLAY RECAP *********************************************************************
acc-sw1  : ok=2    changed=0    unreachable=0    failed=0    skipped=0
acc-sw2  : ok=2    changed=0    unreachable=0    failed=0    skipped=0
acc-sw3  : ok=0    changed=0    unreachable=1    failed=0    skipped=0`,
    question: "Which two statements are true? (Choose two.)",
    options: [
      "The uplink on acc-sw2 is err-disabled",
      "The playbook changed the configuration on acc-sw1",
      "The task failed on acc-sw2 because its uplink is down",
      "Ansible could not open an SSH session to acc-sw3, so no command ran there",
      "`ios_command` shut down the uplink on acc-sw2",
    ],
    correct: [0, 3],
    explain:
      "The task on acc-sw2 succeeded (`ok`) and returned output showing the port err-disabled. `ios_command` only runs exec commands and never changes the config, so `changed=0` everywhere. acc-sw3 timed out on SSH and is counted as unreachable.",
  },
  {
    id: "ex-syslog-trap-level",
    domain: 5,
    sectionId: "d5-5-6",
    kind: "syslog",
    lang: "ios",
    exhibit: `R1#show running-config | include logging
logging buffered 16384 informational
logging trap warnings
logging host 192.0.2.50
R1#show logging | begin Log Buffer
Log Buffer (16384 bytes):

000118: *Dec 26 11:20:03.211: %SYS-5-CONFIG_I: Configured from console by netadmin on vty0 (192.0.2.10)
000119: *Dec 26 11:21:47.903: %LINK-3-UPDOWN: Interface GigabitEthernet0/0/2, changed state to down
000120: *Dec 26 11:21:48.903: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0/2, changed state to down
000121: *Dec 26 11:21:48.907: %OSPF-5-ADJCHG: Process 1, Nbr 10.255.0.2 on GigabitEthernet0/0/2 from FULL to DOWN, Neighbor Down: Interface down or detached
000122: *Dec 26 11:25:30.017: %CDP-4-DUPLEX_MISMATCH: duplex mismatch discovered on GigabitEthernet0/0/1 (not full duplex), with SW1 GigabitEthernet1/0/1 (full duplex).
000123: *Dec 26 11:26:02.664: %SEC_LOGIN-5-LOGIN_SUCCESS: Login Success [user: netadmin] [Source: 192.0.2.10] [localport: 22] at 11:26:02 UTC Sat Dec 26 2026`,
    question: "Which two of these messages were also sent to the syslog server 192.0.2.50? (Choose two.)",
    options: [
      "`%SYS-5-CONFIG_I` (000118)",
      "`%LINK-3-UPDOWN` (000119)",
      "`%LINEPROTO-5-UPDOWN` (000120)",
      "`%OSPF-5-ADJCHG` (000121)",
      "`%CDP-4-DUPLEX_MISMATCH` (000122)",
    ],
    correct: [1, 4],
    explain:
      "`logging trap warnings` sends level 4 and everything more severe (0 to 4). Only the level 3 LINK and level 4 CDP messages qualify. The level 5 messages are kept in the informational buffer but are not sent to the server.",
  },
];

import { dnd, multi, single, type Draft } from "./build.ts";

const questions: Draft[] = [
  // 2.1 Switch-to-switch and switch-to-router connectivity
  single({
    section: "d2-2-1",
    prompt: "Refer to the exhibit. Which problem does the output show?",
    exhibit: `SW1#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/24    1-4094

Port        Vlans allowed and active in management domain
Gi1/0/24    1,10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20

SW1#
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/24 (99), with SW2 GigabitEthernet1/0/24 (1).`,
    lang: "ios",
    options: [
      "VLAN 99 is not allowed on the trunk",
      "One side of the trunk is using ISL encapsulation",
      "The native VLAN is 99 on SW1 but 1 on SW2",
      "DTP negotiation failed, so the port is in access mode",
    ],
    answer: 2,
    explain:
      "The trunk is up (`trunking`) and allows all VLANs, but CDP reports native VLAN 99 locally and 1 on SW2. Rapid PVST+ blocks the mismatched VLANs 1 and 99 on the port (PVID inconsistent), so they are missing from the forwarding list until both sides use the same native VLAN.",
  }),
  single({
    section: "d2-2-1",
    prompt:
      "Refer to the exhibit. VLAN 30 must also be carried on this trunk without disrupting VLANs 10 and 20. Which command should the engineer enter?",
    exhibit: `SW1#show running-config interface GigabitEthernet1/0/48
interface GigabitEthernet1/0/48
 switchport trunk allowed vlan 10,20
 switchport mode trunk`,
    lang: "ios",
    options: [
      "`switchport trunk allowed vlan add 30`",
      "`switchport trunk allowed vlan 30`",
      "`switchport trunk native vlan 30`",
      "`switchport trunk allowed vlan except 10,20`",
    ],
    answer: 0,
    explain:
      "The `add` keyword appends VLAN 30 to the existing list. Without it, `switchport trunk allowed vlan 30` replaces the list and drops VLANs 10 and 20.",
  }),
  single({
    section: "d2-2-1",
    prompt:
      "SW1 Gi1/0/1 and SW2 Gi1/0/1 are both configured with `switchport mode dynamic auto`. What is the operational mode of the link?",
    options: [
      "Trunk, because both ports negotiate with DTP",
      "Access, because neither side actively initiates trunking",
      "Err-disabled, because DTP detects a mode conflict",
      "Trunk, but only if the native VLANs match",
    ],
    answer: 1,
    explain:
      "Dynamic auto only responds to DTP requests and never sends them. With auto on both ends nobody asks to trunk, so the link stays an access link; desirable or trunk on one side is needed.",
  }),
  dnd({
    section: "d2-2-1",
    prompt: "Sort each pair of channel-group modes by whether the two switches form an EtherChannel.",
    groups: {
      "EtherChannel forms": ["active + passive", "active + active", "desirable + auto", "on + on"],
      "No EtherChannel": ["passive + passive", "auto + auto", "active + desirable"],
    },
    code: true,
    explain:
      "LACP needs at least one active side, PAgP needs at least one desirable side, and `on` only works with `on`. LACP and PAgP modes never form a channel with each other.",
  }),
  single({
    section: "d2-2-1",
    prompt: "Refer to the exhibit. Why is Gi1/0/3 not bundled in Po1?",
    exhibit: `SW1#show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        H - Hot-standby (LACP only)
        R - Layer3      S - Layer2
        U - in use      f - failed to allocate aggregator

        M - not in use, minimum links not met
        u - unsuitable for bundling
        w - waiting to be aggregated
        d - default port

Number of channel-groups in use: 1
Number of aggregators:           1

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi1/0/1(P)  Gi1/0/2(P)  Gi1/0/3(s)

SW1#show running-config interface Port-channel1
interface Port-channel1
 switchport trunk allowed vlan 10,20,30
 switchport mode trunk

SW1#show running-config interface GigabitEthernet1/0/3
interface GigabitEthernet1/0/3
 switchport trunk allowed vlan 10,20
 switchport mode trunk
 channel-group 1 mode active`,
    lang: "ios",
    options: [
      "Gi1/0/3 is running PAgP while the other members use LACP",
      "The neighbor has its port on this link shut down",
      "Gi1/0/3 exceeds the maximum of two active LACP members",
      "Gi1/0/3's allowed VLAN list does not match the port channel",
    ],
    answer: 3,
    explain:
      "Flag `s` means suspended: the member's configuration is inconsistent with the bundle. All members must match speed, duplex, mode, native VLAN and allowed VLANs, and here Gi1/0/3 lacks VLAN 30.",
  }),
  single({
    section: "d2-2-1",
    prompt: "Refer to the exhibit. Which change brings Po2 up?",
    exhibit: `SW1#show etherchannel summary | begin Group
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
2      Po2(SD)         LACP      Gi1/0/5(I)  Gi1/0/6(I)

SW1#show running-config interface GigabitEthernet1/0/5 | include channel
 channel-group 2 mode passive

SW2#show running-config interface GigabitEthernet1/0/5 | include channel
 channel-group 2 mode passive`,
    lang: "ios",
    options: [
      "Set the members on one switch to channel-group 2 mode active",
      "Set the members on SW2 to channel-group 2 mode desirable",
      "Set the members on SW2 to channel-group 2 mode on",
      "Enter no shutdown on interface Port-channel2",
    ],
    answer: 0,
    explain:
      "Passive ports only answer LACPDUs, so two passive ends never negotiate and the ports run stand-alone (I). At least one side must be active; desirable is PAgP and `on` does not negotiate LACP.",
  }),
  multi({
    section: "d2-2-1",
    prompt: "Which two statements about a Layer 3 EtherChannel on a Catalyst switch are true? (Choose two.)",
    options: [
      "Each member interface needs its own IP address in the same subnet.",
      "Layer 3 EtherChannels support PAgP only.",
      "Member interfaces must be converted to routed ports with no switchport.",
      "The IP address is configured on the port-channel interface.",
      "show etherchannel summary flags a Layer 3 port channel with S.",
    ],
    answer: [2, 3],
    explain:
      "Members become routed ports with `no switchport`, and the single IP address goes on `interface Port-channelN`. A Layer 3 bundle shows flag R (S is Layer 2), and LACP works fine.",
  }),
  single({
    section: "d2-2-1",
    prompt:
      "Refer to the exhibit. The engineer wants Gi1/0/48 to be a routed point-to-point link to R1. Which interface command must be entered first?",
    exhibit: `SW1(config)#interface GigabitEthernet1/0/48
SW1(config-if)#ip address 10.0.0.1 255.255.255.252
                  ^
% Invalid input detected at '^' marker.`,
    lang: "ios",
    options: ["`ip routing`", "`switchport mode access`", "`no switchport`", "`switchport nonegotiate`"],
    answer: 2,
    explain:
      "Catalyst ports are Layer 2 switchports by default and do not accept an IP address. `no switchport` turns the port into a Layer 3 routed port; `ip routing` is a global command and does not change the port type.",
  }),
  single({
    section: "d2-2-1",
    prompt: "Refer to the exhibit. Why is the Vlan30 SVI up/down, and how is it fixed?",
    exhibit: `SW1#show ip interface brief | include Vlan
Vlan1                  unassigned      YES unset  administratively down down
Vlan10                 10.10.10.1      YES manual up                    up
Vlan30                 10.10.30.1      YES manual up                    down

SW1#show vlan brief

VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Gi1/0/1, Gi1/0/2
10   USERS                            active    Gi1/0/3, Gi1/0/4, Gi1/0/5
99   MGMT                             active
1002 fddi-default                     act/unsup
1003 token-ring-default               act/unsup
1004 fddinet-default                  act/unsup
1005 trnet-default                    act/unsup`,
    lang: "ios",
    options: [
      "Vlan30 is shut down; enter no shutdown on the SVI",
      "VLAN 30 does not exist; create it and put at least one up port in it, or allow it on an up trunk",
      "IP routing is disabled; enter ip routing in global configuration mode",
      "The Vlan30 mask overlaps Vlan10; change the mask",
    ],
    answer: 1,
    explain:
      "An SVI's line protocol comes up only when its VLAN exists and at least one port in that VLAN is up and forwarding. VLAN 30 is missing from `show vlan brief`; the status `up` shows the SVI is not shut down.",
  }),
  single({
    section: "d2-2-1",
    prompt:
      "Refer to the exhibit. Hosts in VLAN 10 and VLAN 20 can ping their own default gateways on DSW1 but cannot ping each other. What is the fix?",
    exhibit: `DSW1#show ip interface brief | include Vlan
Vlan10                 10.10.10.1      YES manual up                    up
Vlan20                 10.10.20.1      YES manual up                    up

DSW1#show ip route
Default gateway is not set

Host               Gateway           Last Use    Total Uses  Interface
ICMP redirect cache is empty`,
    lang: "ios",
    options: [
      "Configure ip default-gateway 10.10.10.1 on DSW1",
      "Change the SVIs into trunk ports",
      "Add ip helper-address to both SVIs",
      "Enable ip routing in global configuration mode",
    ],
    answer: 3,
    explain:
      "The `show ip route` output shows a host-mode switch: IP routing is off, so there is no routing table even though both SVIs are up/up. `ip routing` lets DSW1 route between the connected VLAN subnets.",
  }),
  multi({
    section: "d2-2-1",
    prompt:
      "An engineer configures router-on-a-stick on R1 subinterface Gi0/0/1.20 for VLAN 20, subnet 10.20.0.0/24. Which two commands are required on the subinterface? (Choose two.)",
    options: [
      "`encapsulation dot1Q 20`",
      "`switchport mode trunk`",
      "`switchport trunk native vlan 20`",
      "`ip address 10.20.0.1 255.255.255.0`",
      "`ip helper-address 10.20.0.1`",
    ],
    answer: [0, 3],
    explain:
      "A router subinterface needs `encapsulation dot1Q <vlan>` to match the tag and an IP address to act as the VLAN's gateway. `switchport` commands belong on the switch side of the trunk.",
  }),
  single({
    section: "d2-2-1",
    prompt: "Refer to the exhibit. Why is VLAN 30 missing from the last two sections of the output?",
    exhibit: `SW2#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      1

Port        Vlans allowed on trunk
Gi1/0/24    10,20,30

Port        Vlans allowed and active in management domain
Gi1/0/24    10,20

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20`,
    lang: "ios",
    options: [
      "VLAN 30 has not been created on SW2",
      "Spanning tree is blocking VLAN 30 on Gi1/0/24",
      "The native VLAN must be changed to 30",
      "The trunk is still negotiating with DTP",
    ],
    answer: 0,
    explain:
      "A VLAN appears under `allowed and active` only if it exists in the local VLAN database. An STP-blocked VLAN would still be listed as active and would disappear only from the last section.",
  }),

  // 2.2 Edge-host port attributes
  single({
    section: "d2-2-2",
    prompt:
      "Refer to the exhibit. An IP phone is connected to Gi1/0/10, and a PC is connected to the phone's switch port. Which statement is true?",
    exhibit: `SW1#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 switchport access vlan 10
 switchport mode access
 switchport voice vlan 110
 spanning-tree portfast`,
    lang: "ios",
    options: [
      "The port becomes an 802.1Q trunk that carries every VLAN on the switch",
      "The PC must tag its frames with VLAN 10",
      "The PC sends untagged frames in VLAN 10, and the phone tags voice frames with VLAN 110",
      "The phone sends untagged voice frames in VLAN 10",
    ],
    answer: 2,
    explain:
      "The access VLAN carries the PC's untagged data. The switch tells the phone about voice VLAN 110 through CDP or LLDP-MED, and the phone tags its voice traffic with 802.1Q.",
  }),
  single({
    section: "d2-2-2",
    prompt: "A new access point needs 25.5 W at the device. Which is the lowest PoE standard that supports it?",
    options: ["IEEE 802.3af (PoE)", "IEEE 802.3at (PoE+)", "IEEE 802.3bt Type 4", "IEEE 802.3ad"],
    answer: 1,
    explain:
      "PoE+ (802.3at) supplies 30 W at the switch port and guarantees 25.5 W at the device. 802.3af gives only 12.95 W at the device, and 802.3ad is link aggregation, not PoE.",
  }),
  single({
    section: "d2-2-2",
    prompt: "Refer to the exhibit. A new AP connected to Gi1/0/12 does not power up. What is the cause?",
    exhibit: `SW1#show power inline

Module   Available     Used     Remaining
          (Watts)     (Watts)    (Watts)
------   ---------   --------   ---------
1           370.0      359.6        10.4
Interface Admin  Oper       Power   Device              Class Max
                            (Watts)
--------- ------ ---------- ------- ------------------- ----- ----
Gi1/0/1   auto   on         15.4    IP Phone 8851       3     30.0
Gi1/0/2   auto   on         30.0    C9120AXI-B          4     30.0
Gi1/0/3   auto   on         30.0    C9120AXI-B          4     30.0
<output omitted>
Gi1/0/12  auto   power-deny 0.0     Ieee PD             4     30.0
Gi1/0/13  auto   off        0.0     n/a                 n/a   30.0`,
    lang: "ios",
    options: [
      "Gi1/0/12 is administratively shut down",
      "power inline never is configured on Gi1/0/12",
      "The AP requires an 802.3bt Type 4 port",
      "Only 10.4 W of PoE budget remains, less than the 30 W a class 4 device needs",
    ],
    answer: 3,
    explain:
      "The switch detected a class 4 device but denied power because only 10.4 W of its budget remains. Admin `auto` rules out `power inline never`, which would show Admin `off`.",
  }),
  single({
    section: "d2-2-2",
    prompt:
      "A lightweight AP in FlexConnect mode locally switches WLANs mapped to VLANs 20 and 30. The AP's management address is in VLAN 50. How should its switch port be configured?",
    options: [
      "As an 802.1Q trunk with native VLAN 50 and VLANs 20, 30 and 50 allowed",
      "As an access port in VLAN 50 only",
      "As an access port in VLAN 20 with voice VLAN 30",
      "As a trunk with native VLAN 20 and only VLANs 20 and 30 allowed",
    ],
    answer: 0,
    explain:
      "With local switching, client frames leave the AP tagged with their VLAN, so the port must trunk VLANs 20 and 30. The AP's untagged management traffic uses the native VLAN, 50.",
  }),
  multi({
    section: "d2-2-2",
    prompt: "Which two statements about the switch port for a controller-based AP in local mode are true? (Choose two.)",
    options: [
      "It is normally an access port in the AP management VLAN.",
      "It must be a trunk carrying every client VLAN.",
      "It requires an LACP port channel to the WLC.",
      "It must have a voice VLAN for CAPWAP control traffic.",
      "Client traffic is tunneled to the WLC inside CAPWAP.",
    ],
    answer: [0, 4],
    explain:
      "In local mode, all client traffic travels inside the CAPWAP tunnel to the WLC, so the switch only needs to carry the AP's own management VLAN on an access port.",
  }),
  single({
    section: "d2-2-2",
    prompt:
      "Refer to the exhibit. The hypervisor's standard virtual switch bundles its two uplinks with static link aggregation and does not run LACP. Po5 does not come up. Which change on both members fixes it?",
    exhibit: `SW1#show running-config | section GigabitEthernet1/0/2[01]
interface GigabitEthernet1/0/20
 switchport trunk allowed vlan 100,110,120
 switchport mode trunk
 channel-group 5 mode active
interface GigabitEthernet1/0/21
 switchport trunk allowed vlan 100,110,120
 switchport mode trunk
 channel-group 5 mode active`,
    lang: "ios",
    options: [
      "`channel-group 5 mode passive`",
      "`channel-group 5 mode desirable`",
      "`channel-group 5 mode on`",
      "`switchport mode dynamic auto`",
    ],
    answer: 2,
    explain:
      "A host that does static aggregation sends no LACPDUs, so the switch must use `mode on` (static EtherChannel). Passive still expects LACP, and desirable is PAgP.",
  }),
  dnd({
    section: "d2-2-2",
    prompt: "Drag the recommended port setup onto each edge host.",
    pairs: [
      ["Desktop PC or printer", "Access port in the user VLAN with PortFast"],
      ["IP phone with a PC behind it", "Access VLAN plus a voice VLAN"],
      ["Controller-based AP in local mode", "Access port in the AP management VLAN"],
      ["Hypervisor host running VMs in several VLANs", "802.1Q trunk, often in a port channel"],
    ],
    extra: ["Port in DTP dynamic desirable mode"],
    explain:
      "End hosts get static access ports with PortFast, phones add a voice VLAN, local-mode APs tunnel client traffic so they need only an access port, and hypervisors need a trunk for their VM VLANs. DTP should be off on edge ports.",
  }),
  multi({
    section: "d2-2-2",
    prompt: "Which two commands are recommended on an access port that connects a network printer? (Choose two.)",
    options: [
      "`switchport mode dynamic desirable`",
      "`switchport mode access`",
      "`channel-group 1 mode on`",
      "`switchport voice vlan 110`",
      "`spanning-tree portfast`",
    ],
    answer: [1, 4],
    explain:
      "A static access port stops DTP from negotiating a trunk, and PortFast lets the printer's port forward immediately. A printer needs no voice VLAN or EtherChannel.",
  }),

  // 2.3 CDP and LLDP
  single({
    section: "d2-2-3",
    prompt:
      "Refer to the exhibit. The network documentation states that SW1 Gi1/0/1 connects to R1 Gi0/0/0. Which correction should be made?",
    exhibit: `SW1#show cdp neighbors GigabitEthernet1/0/1 detail
-------------------------
Device ID: R1.example.com
Entry address(es):
  IP address: 10.1.1.1
Platform: cisco ISR4331/K9,  Capabilities: Router Switch IGMP
Interface: GigabitEthernet1/0/1,  Port ID (outgoing port): GigabitEthernet0/0/1
Holdtime : 152 sec

advertisement version: 2
Duplex: full
Management address(es):
  IP address: 10.1.1.1

Total cdp entries displayed : 1`,
    lang: "ios",
    options: [
      "SW1's local interface is Gi1/0/2, not Gi1/0/1",
      "R1's interface on this link is Gi0/0/1, not Gi0/0/0",
      "R1's management address is 10.1.1.2, not 10.1.1.1",
      "The link runs at half duplex, not full duplex",
    ],
    answer: 1,
    explain:
      "`Interface` is the local port (Gi1/0/1, which matches) and `Port ID (outgoing port)` is the neighbor's port. R1 sends from Gi0/0/1, so the documentation is wrong about R1's side.",
  }),
  multi({
    section: "d2-2-3",
    prompt: "Refer to the exhibit. Which two statements are confirmed by the output? (Choose two.)",
    exhibit: `SW2#show lldp neighbors
Capability codes:
    (R) Router, (B) Bridge, (T) Telephone, (C) DOCSIS Cable Device
    (W) WLAN Access Point, (P) Repeater, (S) Station, (O) Other

Device ID           Local Intf     Hold-time  Capability      Port ID
SW1                 Gi1/0/48       120        B,R             Gi1/0/24
AP-Lobby            Gi1/0/12       120        B,W             Gi0
SEP00A3D1E2F3A4     Gi1/0/5        120        B,T             Port 1

Total entries displayed: 3`,
    lang: "ios",
    options: [
      "The IP phone is connected to SW2 port Gi1/0/12.",
      "AP-Lobby is connected to SW2 port Gi1/0/12.",
      "SW2 port Gi1/0/48 connects to SW1 port Gi1/0/24.",
      "SW1 is connected to SW2 port Gi1/0/24.",
      "SW2 sends LLDP advertisements every 120 seconds.",
    ],
    answer: [1, 2],
    explain:
      "`Local Intf` is SW2's port and `Port ID` is the neighbor's port, so AP-Lobby is on Gi1/0/12 and SW1's Gi1/0/24 is on SW2's Gi1/0/48. 120 s is the hold time; the default LLDP timer is 30 s.",
  }),
  multi({
    section: "d2-2-3",
    prompt:
      "Which three pieces of information about a directly connected Cisco neighbor can an engineer learn from `show cdp neighbors detail`? (Choose three.)",
    options: [
      "The neighbor's routing table",
      "The neighbor's hostname (device ID)",
      "The neighbor's running configuration",
      "The neighbor's interface (port ID) on the shared link",
      "The neighbor's MAC address table",
      "The neighbor's management IP address and platform",
    ],
    answer: [1, 3, 5],
    explain:
      "CDP advertises identity details: device ID, port ID, addresses, platform, capabilities and software version. It does not carry routing tables, configurations or MAC tables.",
  }),
  single({
    section: "d2-2-3",
    prompt: "Which configuration stops CDP advertisements only on R1's internet-facing interface Gi0/0/0?",
    options: [
      "no cdp run in global configuration mode",
      "no lldp transmit on Gi0/0/0",
      "cdp holdtime 0 on Gi0/0/0",
      "no cdp enable on Gi0/0/0",
    ],
    answer: 3,
    explain:
      "`no cdp enable` disables CDP on one interface. `no cdp run` turns it off on the whole device, and `no lldp transmit` affects LLDP, not CDP.",
  }),
  single({
    section: "d2-2-3",
    prompt:
      "Refer to the exhibit. The documentation shows SW3 Gi1/0/1 connected to SW1 Gi1/0/1, and SW3 Gi1/0/2 connected to SW4 Gi1/0/24. Which statement is correct?",
    exhibit: `SW3#show cdp neighbors
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,
                  D - Remote, C - CVTA, M - Two-port Mac Relay

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW1.example.com  Gig 1/0/2         163             S I    C9300-48P Gig 1/0/1
SW4.example.com  Gig 1/0/1         141             S I    C9200L-24 Gig 1/0/24
R2.example.com   Gig 1/0/48        128           R B S I  ISR4331   Gig 0/0/2

Total cdp entries displayed : 3`,
    lang: "ios",
    options: [
      "The uplinks are swapped: Gi1/0/1 connects to SW4 Gi1/0/24, and Gi1/0/2 connects to SW1 Gi1/0/1",
      "The documentation is correct; CDP lists neighbors in no particular order",
      "SW4 is connected to SW3 port Gi1/0/24",
      "SW1 is connected to SW3 Gi1/0/1, but SW1's port is Gi1/0/2",
    ],
    answer: 0,
    explain:
      "Read each row as local port to neighbor port: SW3 Gi1/0/2 reaches SW1 Gi1/0/1, and SW3 Gi1/0/1 reaches SW4 Gi1/0/24. The two SW3 uplinks are swapped in the documentation.",
  }),
  dnd({
    section: "d2-2-3",
    prompt: "Sort each characteristic under the discovery protocol it describes.",
    groups: {
      CDP: ["Cisco proprietary", "Default timers 60 s / 180 s", "Enabled by default on Cisco IOS"],
      LLDP: ["IEEE 802.1AB standard", "Default timers 30 s / 120 s", "Enabled globally with lldp run"],
    },
    explain:
      "CDP is Cisco's protocol, on by default, sending every 60 s with a 180 s hold time. LLDP is the vendor-neutral 802.1AB standard, sending every 30 s with a 120 s hold time, and must usually be enabled with `lldp run`.",
  }),

  // 2.4 Troubleshooting with show, ping, traceroute and captures
  single({
    section: "d2-2-4",
    prompt: "Refer to the exhibit. What does the output indicate?",
    exhibit: `R1#ping 10.50.1.10
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.10, timeout is 2 seconds:
U.U.U
Success rate is 0 percent (0/5)`,
    lang: "ios",
    options: [
      "The destination replied to every echo request",
      "No device replied at all, so every request timed out",
      "A router in the path is returning ICMP destination unreachable messages, for example because it has no route",
      "The destination is congested and is sending source quench messages",
    ],
    answer: 2,
    explain:
      "`U` means an ICMP unreachable came back, so some router could not deliver the packet. The dots in between come from IOS rate-limiting unreachables, not from silent drops.",
  }),
  single({
    section: "d2-2-4",
    prompt: "Refer to the exhibit. What is the most likely cause of the failed second ping?",
    exhibit: `R1#ping 10.2.2.2
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms
R1#ping 10.2.2.2 source Loopback0
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
Packet sent with a source address of 192.168.100.1
.....
Success rate is 0 percent (0/5)`,
    lang: "ios",
    options: [
      "R1's Loopback0 is administratively down",
      "R1 has no route to 10.2.2.2",
      "An MTU mismatch drops the larger sourced packets",
      "The destination router has no return route to 192.168.100.1",
    ],
    answer: 3,
    explain:
      "The echoes reach 10.2.2.2 in both tests, but replies to the loopback source 192.168.100.1 never come back, which points to a missing return route. Both pings use 100-byte packets, so MTU is not the issue.",
  }),
  single({
    section: "d2-2-4",
    prompt: "Refer to the exhibit. What does the traceroute show?",
    exhibit: `R1#traceroute 203.0.113.50 numeric
Type escape sequence to abort.
Tracing the route to 203.0.113.50
VRF info: (vrf in name/id, vrf out name/id)
  1 10.0.12.2 1 msec 1 msec 0 msec
  2 10.0.23.3 1 msec 1 msec 1 msec
  3 10.0.23.2 2 msec 1 msec 2 msec
  4 10.0.23.3 2 msec 2 msec 2 msec
  5 10.0.23.2 3 msec 2 msec 3 msec
  6 10.0.23.3 3 msec 3 msec 3 msec`,
    lang: "ios",
    options: [
      "An ACL on 10.0.23.3 is blocking the traceroute probes",
      "A routing loop exists between R2 (10.0.23.2) and R3 (10.0.23.3)",
      "The destination host is powered off",
      "R1 has no route to 203.0.113.50",
    ],
    answer: 1,
    explain:
      "The hops alternate between 10.0.23.2 and 10.0.23.3, so each router points to the other for 203.0.113.50. Packets bounce until the TTL expires.",
  }),
  single({
    section: "d2-2-4",
    prompt:
      "Refer to the exhibit. The documentation shows the host with MAC address 0050.7966.6803 connected to SW1. Where is the host actually connected?",
    exhibit: `SW1#show mac address-table address 0050.7966.6803
          Mac Address Table
-------------------------------------------

Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  20    0050.7966.6803    DYNAMIC     Gi1/0/24
Total Mac Addresses for this criterion: 1

SW1#show cdp neighbors GigabitEthernet1/0/24
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,
                  D - Remote, C - CVTA, M - Two-port Mac Relay

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW2.example.com  Gig 1/0/24        151             S I    C9200L-48 Gig 1/0/48

Total cdp entries displayed : 1`,
    lang: "ios",
    options: [
      "Behind SW2; check SW2's MAC address table to find its access port",
      "Directly on SW1 port Gi1/0/24",
      "On SW2 port Gi1/0/48",
      "In VLAN 24 on SW1",
    ],
    answer: 0,
    explain:
      "SW1 learned the MAC on Gi1/0/24, which CDP shows is the uplink to SW2. The host is somewhere behind SW2; SW2's Gi1/0/48 is just the other end of the uplink.",
  }),
  single({
    section: "d2-2-4",
    prompt:
      "Refer to the exhibit. PC-Sales-03 cannot reach its default gateway 10.10.10.1, the VLAN 10 SVI on DSW1. PC-Sales-01 and PC-Sales-02 work. What is the cause?",
    exhibit: `SW1#show interfaces status

Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/1      PC-Sales-01        connected    10         a-full a-1000 10/100/1000BaseTX
Gi1/0/2      PC-Sales-02        connected    10         a-full a-1000 10/100/1000BaseTX
Gi1/0/3      PC-Sales-03        connected    1          a-full a-1000 10/100/1000BaseTX
Gi1/0/24     Uplink-DSW1        connected    trunk      a-full a-1000 10/100/1000BaseTX`,
    lang: "ios",
    options: [
      "Gi1/0/3 has a duplex mismatch",
      "Gi1/0/3 is err-disabled",
      "Gi1/0/3 is in VLAN 1 instead of VLAN 10",
      "The uplink Gi1/0/24 is not trunking",
    ],
    answer: 2,
    explain:
      "Gi1/0/3 is connected at full duplex but sits in VLAN 1, so the PC cannot reach the VLAN 10 gateway. `switchport access vlan 10` fixes it; the other PCs prove the trunk works.",
  }),
  single({
    section: "d2-2-4",
    prompt:
      "Refer to the exhibit. Users in VLAN 10 report intermittent outages and very high broadcast traffic. Gi1/0/23 and Gi1/0/24 both connect to SW2. What is the most likely cause?",
    exhibit: `SW1#show logging | include MACFLAP
*Dec 26 10:41:07.114: %SW_MATM-4-MACFLAP_NOTIF: Host 0050.7966.6810 in vlan 10 is flapping between port Gi1/0/23 and port Gi1/0/24
*Dec 26 10:41:22.530: %SW_MATM-4-MACFLAP_NOTIF: Host 00a3.d1e2.0010 in vlan 10 is flapping between port Gi1/0/24 and port Gi1/0/23`,
    lang: "ios",
    options: [
      "A duplex mismatch on Gi1/0/23",
      "A native VLAN mismatch on the trunk to SW2",
      "The DHCP pool for VLAN 10 is exhausted",
      "A Layer 2 loop between SW1 and SW2, for example because spanning tree is disabled",
    ],
    answer: 3,
    explain:
      "The same MAC addresses are learned alternately on two ports to the same neighbor, and broadcasts are high: classic signs of a bridging loop. Check that STP is running and blocking one of the redundant links.",
  }),
  dnd({
    section: "d2-2-4",
    prompt: "Drag each meaning onto the IOS ping character that reports it.",
    pairs: [
      ["!", "Echo reply received"],
      [".", "Timed out waiting for a reply"],
      ["U", "ICMP destination unreachable received"],
      ["M", "Could not fragment (DF bit set)"],
      ["Q", "Source quench received"],
    ],
    explain:
      "`!` is success and `.` is a timeout with no answer. `U` and `M` mean a router replied with an unreachable or could-not-fragment message, and `Q` is source quench.",
  }),
  single({
    section: "d2-2-4",
    prompt:
      "Refer to the exhibit. A packet capture on a PC that cannot reach any remote site shows these frames. What do they indicate?",
    exhibit: `No.  Time      Source              Destination        Protocol  Info
1    0.000000  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
2    1.002114  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
3    2.004391  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
4    3.006820  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25`,
    lang: "text",
    options: [
      "The gateway is replying, but the PC's firewall drops the replies",
      "The PC cannot resolve its gateway's MAC address, so the fault is at Layer 2 between the PC and 192.168.10.1",
      "The PC's DNS server is unreachable",
      "Another host is using the PC's IP address",
    ],
    answer: 1,
    explain:
      "The PC repeatedly broadcasts ARP for its gateway and gets no reply, so it cannot send any packet off-subnet. Check the gateway's state, the port's VLAN and the trunk to the gateway.",
  }),
  single({
    section: "d2-2-4",
    prompt: "Refer to the exhibit. What does this capture show?",
    exhibit: `No.  Time      Source       Destination  Protocol  Info
1    0.000000  10.1.1.50    10.2.2.80    TCP       51544 → 8080 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
2    0.000912  10.2.2.80    10.1.1.50    TCP       8080 → 51544 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0`,
    lang: "text",
    options: [
      "The server is reachable, but no application is listening on TCP port 8080",
      "A firewall is silently dropping the SYN",
      "There is no route between the client and the server",
      "The three-way handshake completed and the session closed normally",
    ],
    answer: 0,
    explain:
      "The server answered the SYN immediately with RST, ACK, so IP connectivity works but the port is closed. A silent drop or a routing failure would produce no reply at all.",
  }),
  multi({
    section: "d2-2-4",
    prompt:
      "An engineer suspects that a path cannot carry 1500-byte packets. Which two extended ping options help confirm it? (Choose two.)",
    options: [
      "Increase the timeout to 10 seconds",
      "Change the repeat count to 100",
      "Set the DF bit in the IP header",
      "Change the type of service value",
      "Sweep a range of datagram sizes up to 1500 bytes",
    ],
    answer: [2, 4],
    explain:
      "With DF set, a router that would need to fragment drops the packet and returns `M`. Sweeping sizes shows the largest size that gets through.",
  }),
  multi({
    section: "d2-2-4",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   203.0.113.2     YES NVRAM  up                    up
GigabitEthernet0/0/1   10.1.10.1       YES NVRAM  administratively down down
GigabitEthernet0/0/2   10.1.20.1       YES NVRAM  down                  down
Serial0/1/0            10.1.99.1       YES NVRAM  up                    down
Loopback0              192.168.255.1   YES NVRAM  up                    up`,
    lang: "ios",
    options: [
      "Gi0/0/0 has a Layer 1 problem.",
      "Gi0/0/1 needs the no shutdown command.",
      "Gi0/0/2 was shut down by an administrator.",
      "Serial0/1/0 has a Layer 2 problem such as an encapsulation mismatch.",
      "Loopback0 is down.",
    ],
    answer: [1, 3],
    explain:
      "Administratively down means `shutdown` is applied. Up/down on a serial link means the physical layer is fine but Layer 2 failed, typically mismatched encapsulation or missing keepalives; Gi0/0/2 down/down is a physical issue.",
  }),
  single({
    section: "d2-2-4",
    prompt:
      "Refer to the exhibit. SW5 is a Layer 2 access switch. Admins in 10.99.0.0/24 can SSH to it, but the NOC in 10.50.0.0/24 cannot. The VLAN 99 gateway is 10.99.0.1. What is the fix?",
    exhibit: `SW5#show running-config | include ^interface Vlan|ip address|default-gateway
interface Vlan1
 no ip address
interface Vlan99
 ip address 10.99.0.15 255.255.255.0

SW5#show ip interface brief | include Vlan99
Vlan99                 10.99.0.15      YES NVRAM  up                    up`,
    lang: "ios",
    options: ["`ip routing`", "`ip name-server 10.99.0.1`", "`ip default-gateway 10.99.0.1`", "`ip helper-address 10.99.0.1`"],
    answer: 2,
    explain:
      "A Layer 2 switch is a host on its management VLAN and needs `ip default-gateway` to reply to remote subnets. Local admins work because they are on-link, and no default-gateway line appears in the output.",
  }),

  // 2.5 Rapid PVST+
  single({
    section: "d2-2-5",
    prompt: "Refer to the exhibit. Which priority value was configured on the root bridge for VLAN 10?",
    exhibit: `SW2#show spanning-tree vlan 10

VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     00a3.d1e2.1000
             Cost        4
             Port        24 (GigabitEthernet1/0/24)
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32778  (priority 32768 sys-id-ext 10)
             Address     00a3.d1e2.2000
             Hello Time   2 sec  Max Age 20 sec  Forward Delay 15 sec
             Aging Time  300 sec

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/1             Desg FWD 4         128.1    P2p Edge
Gi1/0/23            Altn BLK 4         128.23   P2p
Gi1/0/24            Root FWD 4         128.24   P2p`,
    lang: "ios",
    options: ["4096", "24586", "32768", "24576"],
    answer: 3,
    explain:
      "The bridge priority field is the configured priority plus the sys-id-ext (the VLAN ID). 24586 − 10 = 24576, which is the value set with `root primary` or `priority 24576`.",
  }),
  single({
    section: "d2-2-5",
    prompt: "Which value is accepted by the command `spanning-tree vlan 20 priority <value>`?",
    options: ["4095", "8192", "10000", "32769"],
    answer: 1,
    explain:
      "The priority occupies 4 bits of the bridge ID because the low 12 bits carry the VLAN ID, so it must be a multiple of 4096 from 0 to 61440. 8192 is 2 × 4096.",
  }),
  multi({
    section: "d2-2-5",
    prompt: "Refer to the exhibit. Which two statements are true for VLAN 1? (Choose two.)",
    exhibit: `VLAN 1 topology (all switches run Rapid PVST+, short path-cost method)
SW1 is the root bridge. All port priorities are default.

Link                              Speed       Port cost
SW1 Gi1/0/1  <-->  SW2 Gi1/0/1    1 Gbps      4
SW1 Gi1/0/2  <-->  SW3 Gi1/0/1    100 Mbps    19
SW2 Gi1/0/2  <-->  SW3 Gi1/0/2    1 Gbps      4`,
    lang: "text",
    options: [
      "SW3 Gi1/0/1 is the root port because it connects directly to the root bridge.",
      "SW3 Gi1/0/2 is the root port.",
      "SW1 Gi1/0/2 is an alternate port.",
      "SW3 Gi1/0/1 is an alternate port in the discarding state.",
      "SW2 Gi1/0/2 is a root port.",
    ],
    answer: [1, 3],
    explain:
      "SW3's cost to the root is 19 directly but 4 + 4 = 8 through SW2, so Gi1/0/2 is its root port. On the SW1–SW3 link, the root bridge's port is designated, so SW3 Gi1/0/1 becomes alternate (discarding).",
  }),
  multi({
    section: "d2-2-5",
    prompt:
      "Which two statements about `spanning-tree vlan 10 root primary` and `spanning-tree vlan 10 root secondary` are true? (Choose two.)",
    options: [
      "root secondary sets the priority to 32768.",
      "The running configuration stores the command as spanning-tree vlan 10 root primary.",
      "root primary sets the priority to 24576, or to 4096 below the current root's priority if that is already lower.",
      "root primary sets the priority to 0 so no other switch can win.",
      "root secondary sets the priority to 28672.",
    ],
    answer: [2, 4],
    explain:
      "The macros calculate a priority and save it as `spanning-tree vlan 10 priority <n>`: 24576 (or lower if needed) for primary and 28672 for secondary. 32768 is the default.",
  }),
  dnd({
    section: "d2-2-5",
    prompt: "Drag each description onto the RSTP port role.",
    pairs: [
      ["Root port", "Best path toward the root bridge on a non-root switch"],
      ["Designated port", "The forwarding port chosen for each segment"],
      ["Alternate port", "Discarding backup path to the root through another switch"],
      ["Backup port", "Discarding backup for a segment where the same switch is already designated"],
      ["Disabled port", "A shut-down port that takes no part in spanning tree"],
    ],
    explain:
      "Every non-root switch has one root port and every segment has one designated port. Alternate ports back up the root port, while backup ports back up a designated port on a shared segment.",
  }),
  single({
    section: "d2-2-5",
    prompt:
      "Refer to the exhibit. A user had connected a small managed switch to Gi1/0/8; it has now been removed. errdisable recovery is not configured. How is the port restored?",
    exhibit: `SW1#show logging | include BPDU|ERR_DISABLE
*Dec 26 14:02:51.338: %SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet1/0/8 with BPDU Guard enabled. Disabling port.
*Dec 26 14:02:51.339: %PM-4-ERR_DISABLE: bpduguard error detected on Gi1/0/8, putting Gi1/0/8 in err-disable state`,
    lang: "ios",
    options: [
      "Enter shutdown and then no shutdown on Gi1/0/8",
      "Enter no spanning-tree portfast on Gi1/0/8",
      "Do nothing; the port recovers automatically once BPDUs stop",
      "Enter clear spanning-tree detected-protocols",
    ],
    answer: 0,
    explain:
      "BPDU guard err-disables the port, and it stays down until an admin bounces it, unless `errdisable recovery cause bpduguard` is set. Automatic recovery when BPDUs stop describes root guard.",
  }),
  single({
    section: "d2-2-5",
    prompt: "Refer to the exhibit. What is the state of Gi1/0/20?",
    exhibit: `SW1#show logging | include ROOTGUARD
*Dec 26 15:10:04.221: %SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet1/0/20 on VLAN0010.

SW1#show spanning-tree inconsistentports

Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0010             GigabitEthernet1/0/20    Root Inconsistent

Number of inconsistent ports (segments) in the system : 1`,
    lang: "ios",
    options: [
      "It stopped receiving BPDUs, so loop guard blocked it",
      "It is err-disabled and must be bounced manually",
      "It received a superior BPDU, so it is blocked for VLAN 10 until those BPDUs stop, then recovers automatically",
      "It has become the new root port for VLAN 10",
    ],
    answer: 2,
    explain:
      "Root guard puts a port into root-inconsistent (blocking) when a superior BPDU arrives, and unblocks it by itself once the superior BPDUs stop. It does not err-disable the port.",
  }),
  multi({
    section: "d2-2-5",
    prompt: "Which two statements about PortFast are true? (Choose two.)",
    options: [
      "A PortFast port moves immediately to the forwarding state when the link comes up.",
      "PortFast disables spanning tree completely on the port.",
      "PortFast is recommended on trunk links between switches.",
      "PortFast should be enabled only on ports that connect to end hosts.",
      "PortFast drops all BPDUs received on the port.",
    ],
    answer: [0, 3],
    explain:
      "PortFast makes an edge port forward at once, so it belongs on host ports only. STP still runs on the port; it keeps sending BPDUs and loses edge status if it receives one.",
  }),
  single({
    section: "d2-2-5",
    prompt:
      "Which feature stops a root or alternate port from becoming designated and forwarding when BPDUs stop arriving because of a unidirectional link?",
    options: ["Root guard", "BPDU guard", "PortFast", "Loop guard"],
    answer: 3,
    explain:
      "Loop guard places a non-designated port into loop-inconsistent (blocking) if its BPDUs stop, instead of letting it age out and forward. Root guard reacts to superior BPDUs, not missing ones.",
  }),
  single({
    section: "d2-2-5",
    prompt: "In RSTP, which port state learns MAC addresses but does not forward user frames?",
    options: ["Discarding", "Learning", "Listening", "Blocking"],
    answer: 1,
    explain:
      "RSTP has three states: discarding, learning and forwarding. Listening and blocking are 802.1D states; IOS still shows discarding ports as BLK.",
  }),
  dnd({
    section: "d2-2-5",
    prompt: "Drag each spanning tree feature onto the ports where it is normally configured.",
    groups: {
      "Edge ports to end hosts": ["PortFast", "BPDU guard"],
      "Designated ports where a superior BPDU must never be accepted": ["Root guard"],
      "Root and alternate ports on links that could become unidirectional": ["Loop guard"],
    },
    explain:
      "PortFast and BPDU guard protect host ports, root guard protects the root bridge's position on downstream-facing designated ports, and loop guard protects non-designated ports from missing BPDUs.",
  }),
  single({
    section: "d2-2-5",
    prompt: "Refer to the exhibit. Which switch becomes the root bridge for VLAN 30?",
    exhibit: `Bridge IDs for VLAN 30

Switch   Bridge priority   MAC address
SW1      32798             0011.2233.4455
SW2      28702             00aa.bbcc.0001
SW3      28702             0010.aaaa.0002
SW4      32798             0000.0c12.3456`,
    lang: "text",
    options: ["SW1", "SW2", "SW3", "SW4"],
    answer: 2,
    explain:
      "The lowest bridge priority wins first: SW2 and SW3 tie at 28702 (28672 + 30). The lower MAC address breaks the tie, and 0010.aaaa.0002 is lower than 00aa.bbcc.0001; SW4's low MAC does not matter because its priority is higher.",
  }),
];

export default questions;

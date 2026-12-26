import { dnd, multi, single, type Draft } from "./build.ts";

const questions: Draft[] = [
  // 1.1 Interface and cable issues
  single({
    section: "d1-1-1",
    prompt:
      "Refer to the exhibit. A file server on Gi1/0/5 has slow transfers. The server team says its NIC is set to 100 Mbps full duplex with autonegotiation disabled. Which action fixes the problem?",
    exhibit: `SW1#show interfaces GigabitEthernet1/0/5
GigabitEthernet1/0/5 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 00a3.d1e2.0105 (bia 00a3.d1e2.0105)
  MTU 1500 bytes, BW 100000 Kbit/sec, DLY 100 usec,
     reliability 255/255, txload 1/255, rxload 1/255
  Encapsulation ARPA, loopback not set
  Keepalive set (10 sec)
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  input flow-control is off, output flow-control is unsupported
  5 minute input rate 412000 bits/sec, 61 packets/sec
  5 minute output rate 389000 bits/sec, 58 packets/sec
     183344 packets input, 41826113 bytes, 0 no buffer
     Received 2104 broadcasts (1876 multicasts)
     0 runts, 0 giants, 0 throttles
     0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     176502 packets output, 39911452 bytes, 0 underruns
     1288 output errors, 3127 collisions, 1 interface resets
     0 babbles, 1288 late collision, 0 deferred
     0 lost carrier, 0 no carrier, 0 pause output`,
    lang: "ios",
    options: [
      "Replace the patch cable with a Cat6a cable",
      "Return the server NIC to autonegotiation, or hard-code both ends to the same speed and duplex",
      "Enable spanning-tree portfast on Gi1/0/5",
      "Raise the MTU on Gi1/0/5 to 9000 bytes",
    ],
    answer: 1,
    explain:
      "With autonegotiation off on the server, the switch detects 100 Mbps but falls back to half duplex, so it logs collisions and late collisions. Matching duplex on both ends (ideally auto/auto) removes the mismatch.",
  }),
  single({
    section: "d1-1-1",
    prompt:
      "Refer to the exhibit. Both ends of the link autonegotiated 1000 Mbps full duplex. The cable runs past a lift motor room, and the CRC counter keeps rising. What should the engineer do?",
    exhibit: `SW1#show interfaces GigabitEthernet1/0/12
GigabitEthernet1/0/12 is up, line protocol is up (connected)
  Hardware is Gigabit Ethernet, address is 00a3.d1e2.010c (bia 00a3.d1e2.010c)
  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec,
     reliability 251/255, txload 3/255, rxload 5/255
  Full-duplex, 1000Mb/s, media type is 10/100/1000BaseTX
     2458831 packets input, 1873120554 bytes, 0 no buffer
     0 runts, 0 giants, 0 throttles
     9172 input errors, 9168 CRC, 4 frame, 0 overrun, 0 ignored
     2210945 packets output, 1502338871 bytes, 0 underruns
     0 output errors, 0 collisions, 0 interface resets
     0 babbles, 0 late collision, 0 deferred`,
    lang: "ios",
    options: [
      "Set both ends to half duplex",
      "Raise the interface MTU so frames are no longer corrupted",
      "Clear the counters, because CRC errors on full duplex are harmless",
      "Replace or re-route the cable, using shielded cable away from the interference source",
    ],
    answer: 3,
    explain:
      "CRC and input errors with no collisions on a full-duplex link point to Layer 1 damage or electrical interference. Duplex and MTU are not the problem here; the cable path is.",
  }),
  single({
    section: "d1-1-1",
    prompt: "Refer to the exhibit. Which port has been shut down by an administrator?",
    exhibit: `SW2#show interfaces status

Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/3      Lab-PC-03          err-disabled 10           auto   auto 10/100/1000BaseTX
Gi1/0/4      Lab-PC-04          notconnect   10           auto   auto 10/100/1000BaseTX
Gi1/0/7      Spare              disabled     10           auto   auto 10/100/1000BaseTX
Gi1/0/9      Printer-2F         connected    10         a-full  a-100 10/100/1000BaseTX`,
    lang: "ios",
    options: ["Gi1/0/3", "Gi1/0/4", "Gi1/0/7", "Gi1/0/9"],
    answer: 2,
    explain:
      "In `show interfaces status`, `disabled` means the `shutdown` command is applied. `err-disabled` was shut by a feature such as BPDU guard, and `notconnect` means no link is detected.",
  }),
  dnd({
    section: "d1-1-1",
    prompt: "Drag each likely cause onto the interface status it produces.",
    pairs: [
      ["administratively down / down", "The shutdown command is applied to the interface"],
      ["down / down (notconnect)", "No cable, or the far end is shut down"],
      ["down / down (err-disabled)", "A feature such as BPDU guard disabled the port"],
      ["up / down", "Layer 1 is fine but Layer 2 failed, such as an encapsulation mismatch"],
      ["up / up (connected)", "The interface is working normally"],
    ],
    explain:
      "The first word is the Layer 1 status and the second is the line protocol (Layer 2). Up/down means the physical link is fine but the data link layer, for example matching encapsulation or keepalives, is not.",
  }),
  single({
    section: "d1-1-1",
    prompt: "Two campus buildings are 6 km apart and need a 10 Gbps link. Which option meets the requirement?",
    options: [
      "10GBASE-LR optics over single-mode fiber",
      "10GBASE-SR optics over OM4 multimode fiber",
      "10GBASE-T over Cat6a copper",
      "A passive 10G twinax direct-attach cable",
    ],
    answer: 0,
    explain:
      "10GBASE-LR on single-mode fiber reaches 10 km. SR on OM4 reaches only about 400 m, 10GBASE-T is limited to 100 m, and passive DAC cables are only a few metres long.",
  }),
  multi({
    section: "d1-1-1",
    prompt: "Which two statements about Auto-MDIX are true? (Choose two.)",
    options: [
      "It detects the cable pinout and swaps the transmit and receive pairs automatically.",
      "It corrects a duplex mismatch between two hard-coded ports.",
      "It lets a straight-through cable work between two switches.",
      "It swaps the transmit and receive strands on a fiber SFP link.",
      "It extends the maximum copper segment length beyond 100 m.",
    ],
    answer: [0, 2],
    explain:
      "Auto-MDIX adjusts the copper pair assignment so either straight-through or crossover cables work between like devices. It does nothing for duplex, fiber strands or distance.",
  }),
  single({
    section: "d1-1-1",
    prompt: "Refer to the exhibit. A new 150 m multimode fiber link between SW1 and SW2 stays down. What is the cause?",
    exhibit: `SW1#show interfaces GigabitEthernet1/1/1 | include line protocol|media
GigabitEthernet1/1/1 is down, line protocol is down (notconnect)
  Full-duplex, 1000Mb/s, link type is auto, media type is 1000BaseSX SFP

SW2#show interfaces GigabitEthernet1/1/1 | include line protocol|media
GigabitEthernet1/1/1 is down, line protocol is down (notconnect)
  Full-duplex, 1000Mb/s, link type is auto, media type is 1000BaseLX SFP`,
    lang: "ios",
    options: [
      "A duplex mismatch between the two SFP ports",
      "A crossover patch cable is required between the switches",
      "The optics do not match: 1000BASE-SX (850 nm) on SW1 and 1000BASE-LX (1310 nm) on SW2",
      "The fiber run exceeds the 100 m limit for Gigabit Ethernet",
    ],
    answer: 2,
    explain:
      "Both ends of a fiber link must use the same optical standard and wavelength. SX and LX transmit at different wavelengths, so the link never comes up; the 100 m limit applies to copper, not fiber.",
  }),
  single({
    section: "d1-1-1",
    prompt:
      "Refer to the exhibit. The storage array at the far end of this link was recently reconfigured. What explains the counters?",
    exhibit: `SW3#show interfaces TenGigabitEthernet1/1/1
TenGigabitEthernet1/1/1 is up, line protocol is up (connected)
  Hardware is Ten Gigabit Ethernet, address is 00a3.d1e2.3301 (bia 00a3.d1e2.3301)
  MTU 1500 bytes, BW 10000000 Kbit/sec, DLY 10 usec,
     reliability 255/255, txload 12/255, rxload 18/255
  Full-duplex, 10Gb/s, link type is auto, media type is SFP-10GBase-SR
     88231954 packets input, 99812733120 bytes, 0 no buffer
     0 runts, 48211 giants, 0 throttles
     48211 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets`,
    lang: "ios",
    options: [
      "A duplex mismatch is causing late collisions",
      "The far end sends jumbo frames larger than this port's MTU",
      "A damaged fiber is corrupting frames in transit",
      "Collisions are cutting frames below 64 bytes",
    ],
    answer: 1,
    explain:
      "Giants are frames larger than the port's maximum frame size. With 0 CRC errors and a full-duplex link, the far end is sending oversized (jumbo) frames, so the MTUs must be matched.",
  }),
  single({
    section: "d1-1-1",
    prompt: "Refer to the exhibit. The two switches are connected with a Cat6 cable. What is the result on the link?",
    exhibit: `SW1#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 speed 100
 duplex full

SW2#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 speed 1000
 duplex full`,
    lang: "ios",
    options: [
      "The link comes up at 100 Mbps half duplex",
      "The link comes up at 100 Mbps full duplex and logs late collisions",
      "The link comes up at 1000 Mbps because the faster setting wins",
      "The link stays down because the speeds do not match",
    ],
    answer: 3,
    explain:
      "Speed must match for the link to come up. With both ends hard-coded to different speeds there is nothing to negotiate, so the ports stay down/down (notconnect).",
  }),

  // 1.2 Hypervisors, VMs and containers
  single({
    section: "d1-1-2",
    prompt: "Which statement describes a type 1 hypervisor?",
    options: [
      "It runs directly on the server hardware without a host operating system, as VMware ESXi does.",
      "It runs as an application on top of a desktop operating system, as Oracle VirtualBox does.",
      "It shares the host operating system kernel among isolated application processes.",
      "It emulates network hardware only and cannot run guest operating systems.",
    ],
    answer: 0,
    explain:
      "A type 1 (bare-metal) hypervisor is installed directly on the hardware. A type 2 hypervisor runs on top of a host OS, and kernel sharing describes containers.",
  }),
  multi({
    section: "d1-1-2",
    prompt: "Which two statements describe containers when compared with virtual machines? (Choose two.)",
    options: [
      "Each container includes its own full guest operating system.",
      "Containers share the host operating system kernel.",
      "Containers require a type 1 hypervisor to run.",
      "Containers usually start faster and use fewer resources than VMs.",
      "Containers give stronger isolation than VMs because each has its own kernel.",
    ],
    answer: [1, 3],
    explain:
      "Containers package an application and its libraries but share the host kernel, so they are small and start quickly. VMs each run a full guest OS and give stronger isolation.",
  }),
  dnd({
    section: "d1-1-2",
    prompt: "Sort each item under the technology it describes.",
    groups: {
      "Type 1 hypervisor": ["VMware ESXi", "Runs on bare-metal hardware"],
      "Type 2 hypervisor": ["Oracle VirtualBox", "Runs on top of a host operating system"],
      Container: ["Docker", "Shares the host kernel"],
    },
    explain:
      "ESXi is a bare-metal (type 1) hypervisor, VirtualBox is a hosted (type 2) hypervisor, and Docker runs containers that share the host kernel instead of booting a guest OS.",
  }),
  single({
    section: "d1-1-2",
    prompt: "How does traffic from a virtual machine on a hypervisor host reach the physical network?",
    options: [
      "Each VM must be given its own dedicated physical NIC.",
      "The hypervisor routes all VM traffic through the host's loopback interface.",
      "A virtual switch in the hypervisor connects the VM's virtual NIC to the host's physical NIC uplinks.",
      "The VM's virtual NIC uses the same MAC address as the physical NIC.",
    ],
    answer: 2,
    explain:
      "The hypervisor's virtual switch connects each vNIC (with its own MAC) to the physical uplinks. That is why the physical switch port to a host is often an 802.1Q trunk carrying several VM VLANs.",
  }),

  // 1.3 IPv4 addressing and subnetting
  single({
    section: "d1-1-3",
    prompt: "What is the network address of the subnet that contains host `172.16.45.200/21`?",
    options: ["172.16.40.0", "172.16.44.0", "172.16.45.0", "172.16.32.0"],
    answer: 0,
    explain:
      "A /21 mask is 255.255.248.0, a block size of 8 in the third octet. Subnets start at .32, .40 and .48, so 45 falls in 172.16.40.0–172.16.47.255.",
  }),
  single({
    section: "d1-1-3",
    prompt: "A VLAN must support 500 hosts. Which mask provides enough addresses while wasting the fewest?",
    options: ["255.255.252.0 (/22)", "255.255.254.0 (/23)", "255.255.255.0 (/24)", "255.255.255.128 (/25)"],
    answer: 1,
    explain:
      "A /23 has 2^9 − 2 = 510 usable addresses, enough for 500. A /24 gives only 254, and a /22 gives 1022, which wastes more.",
  }),
  single({
    section: "d1-1-3",
    prompt:
      "Refer to the exhibit. The PC can ping other hosts in its own subnet but nothing outside it. What is the problem?",
    exhibit: `C:\\>ipconfig

Windows IP Configuration

Ethernet adapter Ethernet:

   Connection-specific DNS Suffix  . : corp.example.com
   Link-local IPv6 Address . . . . . : fe80::9c1d:4e2a:73b0:51c8%7
   IPv4 Address. . . . . . . . . . . : 192.168.10.70
   Subnet Mask . . . . . . . . . . . : 255.255.255.192
   Default Gateway . . . . . . . . . : 192.168.10.129`,
    lang: "text",
    options: [
      "192.168.10.70 is the broadcast address of the PC's subnet",
      "The PC has an APIPA address because DHCP failed",
      "The link-local IPv6 address is blocking IPv4 traffic",
      "The default gateway 192.168.10.129 is not in the PC's subnet, 192.168.10.64/26",
    ],
    answer: 3,
    explain:
      "With a /26 mask, 192.168.10.70 belongs to 192.168.10.64–127. The gateway 192.168.10.129 is in the next subnet, so the PC cannot reach it with ARP and off-subnet traffic fails.",
  }),
  single({
    section: "d1-1-3",
    prompt: "Which address can be assigned to a host in subnet `192.168.5.96/28`?",
    options: ["192.168.5.96", "192.168.5.111", "192.168.5.110", "192.168.5.112"],
    answer: 2,
    explain:
      "A /28 has a block size of 16, so the subnet runs from .96 (network) to .111 (broadcast). The usable range is .97–.110, and .112 starts the next subnet.",
  }),
  multi({
    section: "d1-1-3",
    prompt: "Which two addresses are in RFC 1918 private ranges? (Choose two.)",
    options: ["100.64.1.1", "198.51.100.10", "172.31.255.10", "169.254.10.5", "10.255.0.1"],
    answer: [2, 4],
    explain:
      "RFC 1918 defines 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31) and 192.168.0.0/16. 100.64.0.0/10 is CGNAT shared space, 169.254.0.0/16 is APIPA link-local, and 198.51.100.0/24 is documentation space.",
  }),
  single({
    section: "d1-1-3",
    prompt:
      "An engineer applies VLSM to `192.168.50.0/24`, allocating the largest subnets first from the start of the range. The LANs need 100, 50 and 20 hosts, plus one point-to-point link. Which subnet is assigned to the 20-host LAN?",
    options: ["192.168.50.192/27", "192.168.50.160/27", "192.168.50.192/28", "192.168.50.224/27"],
    answer: 0,
    explain:
      "100 hosts need a /25 (.0–.127), 50 hosts a /26 (.128–.191), and 20 hosts a /27, the next free block at .192–.223. A /28 gives only 14 hosts.",
  }),
  single({
    section: "d1-1-3",
    prompt: "Refer to the exhibit. Which static configuration is valid for a new host on the LAN-ENG segment?",
    exhibit: `R1#show running-config interface GigabitEthernet0/0/1
interface GigabitEthernet0/0/1
 description LAN-ENG
 ip address 172.20.14.1 255.255.254.0`,
    lang: "ios",
    options: [
      "IP 172.20.16.10, mask 255.255.254.0, gateway 172.20.14.1",
      "IP 172.20.15.200, mask 255.255.254.0, gateway 172.20.14.1",
      "IP 172.20.15.255, mask 255.255.254.0, gateway 172.20.14.1",
      "IP 172.20.13.50, mask 255.255.254.0, gateway 172.20.14.1",
    ],
    answer: 1,
    explain:
      "The /23 on Gi0/0/1 covers 172.20.14.0–172.20.15.255, so 172.20.15.200 is a valid host. 172.20.15.255 is the broadcast, and .16.10 and .13.50 belong to other /23 subnets.",
  }),
  single({
    section: "d1-1-3",
    prompt:
      "An engineer divides `10.8.0.0/23` into /27 subnets. How many subnets result, and how many usable host addresses does each have?",
    options: ["8 subnets, 30 hosts each", "16 subnets, 32 hosts each", "32 subnets, 14 hosts each", "16 subnets, 30 hosts each"],
    answer: 3,
    explain:
      "Going from /23 to /27 borrows 4 bits, giving 2^4 = 16 subnets. Each /27 has 32 addresses, of which 30 are usable after removing the network and broadcast addresses.",
  }),
  dnd({
    section: "d1-1-3",
    prompt: "Drag each usable host count onto the prefix length that provides it.",
    pairs: [
      ["/20", "4094"],
      ["/22", "1022"],
      ["/25", "126"],
      ["/27", "30"],
      ["/29", "6"],
    ],
    explain:
      "Usable hosts are 2^(32 − prefix) − 2. For example, a /22 has 10 host bits: 1024 − 2 = 1022, and a /29 has 3 host bits: 8 − 2 = 6.",
  }),

  // 1.4 IPv6 addressing
  single({
    section: "d1-1-4",
    prompt: "Refer to the exhibit. Which global unicast address does the interface use?",
    exhibit: `R1#show running-config interface GigabitEthernet0/0/0
interface GigabitEthernet0/0/0
 ipv6 address 2001:DB8:ACAD:10::/64 eui-64

R1#show interfaces GigabitEthernet0/0/0 | include address
  Hardware is ISR4331-3x1GE, address is 1c6a.7a0f.44d1 (bia 1c6a.7a0f.44d1)`,
    lang: "ios",
    options: [
      "2001:db8:acad:10:1c6a:7aff:fe0f:44d1",
      "2001:db8:acad:10:1e6a:7aff:fe0f:44d1",
      "2001:db8:acad:10:1e6a:7afe:ff0f:44d1",
      "2001:db8:acad:10:3c6a:7aff:fe0f:44d1",
    ],
    answer: 1,
    explain:
      "Modified EUI-64 splits the MAC in half, inserts FFFE, and flips the seventh bit of the first byte: 0x1C becomes 0x1E. The interface ID is 1E6A:7AFF:FE0F:44D1.",
  }),
  single({
    section: "d1-1-4",
    prompt: "Which is the correctly compressed form of `2001:0db8:0000:0000:0000:0a00:0000:0100`?",
    options: ["2001:db8::a00::100", "2001:db8::a:0:1", "2001:db8::a00:0:100", "2001:db8::a00:100"],
    answer: 2,
    explain:
      "Drop leading zeros only (0a00 becomes a00, 0100 becomes 100) and replace the longest run of zero groups, the three in the middle, with :: once. Trailing zeros cannot be removed, and :: may appear only once.",
  }),
  dnd({
    section: "d1-1-4",
    prompt: "Drag each IPv6 address type onto an example address.",
    pairs: [
      ["FE80::1A2B:3CFF:FE4D:5E6F", "Link-local unicast"],
      ["FD12:3456:789A:1::10", "Unique local unicast"],
      ["2001:DB8:CAFE:1::10", "Global unicast"],
      ["FF02::2", "All-routers multicast"],
      ["::1", "Loopback"],
    ],
    explain:
      "FE80::/10 is link-local, FC00::/7 (FD00::/8 in practice) is unique local, 2000::/3 is global unicast, FF02::2 is the all-routers group, and ::1 is loopback.",
  }),
  single({
    section: "d1-1-4",
    prompt:
      "Refer to the exhibit. `ipv6 unicast-routing` is enabled on R1. How do hosts on Gi0/0/1 obtain their IPv6 addresses and DNS server?",
    exhibit: `R1#show running-config interface GigabitEthernet0/0/1
interface GigabitEthernet0/0/1
 ipv6 address 2001:DB8:ACAD:20::1/64
 ipv6 nd other-config-flag
 ipv6 dhcp server LAN20-INFO

R1#show running-config | section ipv6 dhcp pool
ipv6 dhcp pool LAN20-INFO
 dns-server 2001:DB8:ACAD:99::53
 domain-name corp.example.com`,
    lang: "ios",
    options: [
      "They build addresses with SLAAC and get DNS settings from stateless DHCPv6",
      "They get both addresses and DNS settings from stateful DHCPv6",
      "They use only link-local addresses because no prefix is advertised",
      "They build addresses with SLAAC but cannot learn a DNS server",
    ],
    answer: 0,
    explain:
      "The RA advertises the /64 prefix for SLAAC and sets the O flag (other-config) but not the M flag. The pool has DNS options but no address prefix, so it is stateless DHCPv6.",
  }),
  multi({
    section: "d1-1-4",
    prompt: "Which two statements about IPv6 prefix sizing are true? (Choose two.)",
    options: [
      "A /64 holds 2^32 interface IDs.",
      "SLAAC requires the LAN prefix to be a /64.",
      "A /48 site prefix can be divided into 256 /64 subnets.",
      "A /127 is recommended for point-to-point links between routers.",
      "A /126 is required before hosts can use SLAAC.",
    ],
    answer: [1, 3],
    explain:
      "SLAAC builds a 64-bit interface ID, so the LAN must be a /64. RFC 6164 recommends /127 on router-to-router links; a /48 contains 65,536 /64 subnets, and a /64 holds 2^64 interface IDs.",
  }),
  single({
    section: "d1-1-4",
    prompt:
      "Refer to the exhibit. Hosts on both LANs use SLAAC but have only link-local addresses and cannot reach each other. Which command fixes the problem?",
    exhibit: `R1#show running-config | include ipv6
 ipv6 address 2001:DB8:ACAD:10::1/64
 ipv6 address 2001:DB8:ACAD:20::1/64

R1#show ipv6 interface brief
GigabitEthernet0/0/0   [up/up]
    FE80::2A3:D1FF:FEE2:1
    2001:DB8:ACAD:10::1
GigabitEthernet0/0/1   [up/up]
    FE80::2A3:D1FF:FEE2:2
    2001:DB8:ACAD:20::1`,
    lang: "ios",
    options: ["`ipv6 enable`", "`ipv6 nd managed-config-flag`", "`ip routing`", "`ipv6 unicast-routing`"],
    answer: 3,
    explain:
      "Without the global `ipv6 unicast-routing` command, IOS does not forward IPv6 or send router advertisements, so hosts cannot run SLAAC. `ipv6 enable` only creates a link-local address, which the interfaces already have.",
  }),
  single({
    section: "d1-1-4",
    prompt: "An engineer enters only `ipv6 enable` on a router interface. What is the result?",
    options: [
      "The interface gets a global unicast address by using SLAAC",
      "The interface gets an automatically generated link-local address and can process IPv6 on the local link",
      "The router starts forwarding IPv6 packets between all interfaces",
      "The interface requests an address from a DHCPv6 server",
    ],
    answer: 1,
    explain:
      "`ipv6 enable` turns on IPv6 and creates a link-local address (EUI-64 based on routers) but no global address. Forwarding between interfaces needs `ipv6 unicast-routing`.",
  }),
  multi({
    section: "d1-1-4",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show ipv6 interface GigabitEthernet0/0/0
GigabitEthernet0/0/0 is up, line protocol is up
  IPv6 is enabled, link-local address is FE80::1
  No Virtual link-local address(es):
  Global unicast address(es):
    2001:DB8:ACAD:1::1, subnet is 2001:DB8:ACAD:1::/64
  Joined group address(es):
    FF02::1
    FF02::2
    FF02::1:FF00:1
  MTU is 1500 bytes
  ICMP error messages limited to one every 100 milliseconds
  ICMP redirects are enabled
  ICMP unreachables are sent
  ND DAD is enabled, number of DAD attempts: 1
  ND reachable time is 30000 milliseconds (using 30000)
  ND advertised reachable time is 0 (unspecified)
  ND advertised retransmit interval is 0 (unspecified)
  ND router advertisements are sent every 200 seconds
  ND router advertisements live for 1800 seconds
  ND advertised default router preference is Medium
  Hosts use stateless autoconfig for addresses.`,
    lang: "ios",
    options: [
      "The router has ipv6 unicast-routing enabled.",
      "The global unicast address was built with modified EUI-64.",
      "Hosts on this link must use stateful DHCPv6 to get addresses.",
      "The link-local address was configured manually.",
      "The interface address uses a /127 prefix.",
    ],
    answer: [0, 3],
    explain:
      "A router joins FF02::2 and sends RAs only when `ipv6 unicast-routing` is on. FE80::1 is not an EUI-64 value, so it was set manually; the RA tells hosts to use SLAAC on the /64.",
  }),

  // 1.5 Wireless principles
  single({
    section: "d1-1-5",
    prompt:
      "Three neighboring APs use 20 MHz channels in the 2.4 GHz band in North America. Which channel plan avoids overlap?",
    options: ["1, 5, 9", "2, 7, 12", "1, 6, 11", "1, 4, 8"],
    answer: 2,
    explain:
      "2.4 GHz channels are 5 MHz apart but about 20–22 MHz wide, so only 1, 6 and 11 do not overlap in North America. The other plans place APs on overlapping channels.",
  }),
  single({
    section: "d1-1-5",
    prompt:
      "An AP radio transmits at 20 dBm. The antenna cable and connectors lose 3 dB, and the antenna has a gain of 6 dBi. What is the EIRP?",
    options: ["23 dBm", "29 dBm", "17 dBm", "26 dBm"],
    answer: 0,
    explain:
      "EIRP = transmit power − cable loss + antenna gain = 20 − 3 + 6 = 23 dBm (about 200 mW). Each +3 dB roughly doubles power and each +10 dB multiplies it by ten.",
  }),
  single({
    section: "d1-1-5",
    prompt:
      "Refer to the exhibit. A Linux laptop reports slow Wi-Fi. A site survey shows a noise floor of −92 dBm at the user's desk. Which conclusion is correct?",
    exhibit: `$ iw dev wlan0 link
Connected to 00:3a:7d:12:34:5f (on wlan0)
        SSID: CORP-WLAN
        freq: 5180
        RX: 18432340 bytes (102341 packets)
        TX: 4234120 bytes (31211 packets)
        signal: -79 dBm
        rx bitrate: 6.0 MBit/s
        tx bitrate: 13.0 MBit/s MCS 1`,
    lang: "text",
    options: [
      "The client is on the 2.4 GHz band, so a microwave oven is the likely cause",
      "The SNR is 171 dB, so the RF link is healthy and the fault is upstream",
      "A −79 dBm signal is stronger than the usual −67 dBm design target, so AP power should be reduced",
      "The SNR is only 13 dB, too low for good data rates; the client is too far from the AP or the signal is attenuated",
    ],
    answer: 3,
    explain:
      "SNR = −79 − (−92) = 13 dB, well below the 20–25 dB needed for good data rates, which explains the 6 Mbps rate. 5180 MHz is 5 GHz channel 36, and −79 dBm is weaker than −67 dBm, not stronger.",
  }),
  dnd({
    section: "d1-1-5",
    prompt: "Drag each description onto the RF behavior it describes.",
    pairs: [
      ["Absorption", "Energy is soaked up by water, people or thick walls"],
      ["Reflection", "The signal bounces off a metal surface such as a filing cabinet"],
      ["Multipath", "Copies of the same signal arrive at slightly different times"],
      ["Scattering", "An uneven surface spreads the signal in many directions"],
      ["Free space path loss", "Signal strength drops as distance from the AP grows"],
    ],
    explain:
      "Absorption converts RF energy to heat, reflection bounces it off smooth dense surfaces, and scattering spreads it from rough ones. Multipath is the result of reflected copies arriving out of step, and free space path loss grows with distance.",
  }),
  multi({
    section: "d1-1-5",
    prompt:
      "A designer compares 20 MHz and 80 MHz channel widths for a dense 5 GHz office deployment. Which two statements are true? (Choose two.)",
    options: [
      "80 MHz channels give longer range than 20 MHz channels.",
      "80 MHz channels give a higher maximum data rate per client.",
      "80 MHz channels can be used on 2.4 GHz with three non-overlapping channels.",
      "80 MHz channels avoid DFS restrictions on 5 GHz.",
      "80 MHz channels leave fewer non-overlapping channels, increasing co-channel interference in dense deployments.",
    ],
    answer: [1, 4],
    explain:
      "Bonding channels raises peak throughput but uses up the channel pool, so neighboring APs must share channels. Dense designs often prefer 20 or 40 MHz for that reason.",
  }),
  multi({
    section: "d1-1-5",
    prompt: "Which three statements about WPA3 are true? (Choose three.)",
    options: [
      "WPA3-Personal uses Simultaneous Authentication of Equals (SAE) instead of plain PSK authentication.",
      "WPA3 still supports TKIP for backward compatibility.",
      "WPA3-Enterprise authenticates users with 802.1X/EAP and a RADIUS server.",
      "A captured WPA3-Personal handshake allows an offline dictionary attack on the passphrase.",
      "Networks on the 6 GHz band must use WPA3 or Enhanced Open (OWE).",
      "WPA3-Personal requires a RADIUS server to validate the passphrase.",
    ],
    answer: [0, 2, 4],
    explain:
      "SAE resists offline dictionary attacks, WPA3-Enterprise uses 802.1X/EAP, and 6 GHz allows only WPA3 or OWE. TKIP is not allowed in WPA3, and Personal mode needs no RADIUS server.",
  }),
  single({
    section: "d1-1-5",
    prompt:
      "Every day around lunchtime, laptops near the break room lose connectivity on 2.4 GHz, while clients on 5 GHz are unaffected. What is the most likely cause?",
    options: [
      "A DFS radar event forcing the APs off channel 52",
      "A microwave oven leaking energy near 2.45 GHz",
      "Co-channel interference between APs on channel 36",
      "An AP using an 80 MHz channel width on 5 GHz",
    ],
    answer: 1,
    explain:
      "Microwave ovens operate around 2.45 GHz and interfere with 2.4 GHz Wi-Fi when in use. The other options all describe 5 GHz events, but 5 GHz clients are working.",
  }),

  // 1.6 Client connectivity
  single({
    section: "d1-1-6",
    prompt: "Refer to the exhibit. A user cannot reach any network resources. What is the cause?",
    exhibit: `C:\\>ipconfig /all

Ethernet adapter Ethernet:

   Connection-specific DNS Suffix  . :
   Description . . . . . . . . . . . : Intel(R) Ethernet Connection I219-LM
   Physical Address. . . . . . . . . : 3C-52-82-1A-2B-3C
   DHCP Enabled. . . . . . . . . . . : Yes
   Autoconfiguration Enabled . . . . : Yes
   Link-local IPv6 Address . . . . . : fe80::4d2a:91c3:7e10:1f22%12(Preferred)
   Autoconfiguration IPv4 Address. . : 169.254.37.118(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :
   DNS Servers . . . . . . . . . . . : fec0:0:0:ffff::1%1
                                       fec0:0:0:ffff::2%1
                                       fec0:0:0:ffff::3%1
   NetBIOS over Tcpip. . . . . . . . : Enabled`,
    lang: "text",
    options: [
      "The PC has a duplicate IP address on the LAN",
      "The PC has a static IP address with the wrong subnet mask",
      "The PC did not get a reply from a DHCP server and assigned itself an APIPA address",
      "The DNS servers are unreachable, so IPv4 is disabled",
    ],
    answer: 2,
    explain:
      "DHCP is enabled but the adapter shows an Autoconfiguration (APIPA) address in 169.254.0.0/16 with no gateway. The DHCP exchange failed, so check the server, relay and VLAN.",
  }),
  single({
    section: "d1-1-6",
    prompt: "Refer to the exhibit. Why does the ping to 198.51.100.20 fail?",
    exhibit: `$ ip addr show eth0
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 52:54:00:3a:91:7c brd ff:ff:ff:ff:ff:ff
    inet 10.4.8.25/24 brd 10.4.8.255 scope global eth0
       valid_lft forever preferred_lft forever
$ ip route
10.4.8.0/24 dev eth0 proto kernel scope link src 10.4.8.25
$ ping -c 2 10.4.8.1
PING 10.4.8.1 (10.4.8.1) 56(84) bytes of data.
64 bytes from 10.4.8.1: icmp_seq=1 ttl=255 time=0.612 ms
64 bytes from 10.4.8.1: icmp_seq=2 ttl=255 time=0.540 ms

--- 10.4.8.1 ping statistics ---
2 packets transmitted, 2 received, 0% packet loss, time 1001ms
$ ping -c 2 198.51.100.20
ping: connect: Network is unreachable`,
    lang: "text",
    options: [
      "The host has no default route, so it has no gateway for remote destinations",
      "The subnet mask is wrong, so 10.4.8.1 is not on-link",
      "DNS is misconfigured, so the remote name cannot be resolved",
      "The eth0 interface is administratively down",
    ],
    answer: 0,
    explain:
      "The routing table holds only the connected 10.4.8.0/24 route and no `default via` entry, so Linux has no path to remote networks. The gateway itself answers pings, so the address, mask and link are fine.",
  }),
  single({
    section: "d1-1-6",
    prompt:
      "Refer to the exhibit. The Wi-Fi VLAN is documented as 192.168.30.0/24 with gateway 192.168.30.1. The Mac can reach 192.168.30.200 but not 192.168.30.20 or the internet. Which change fixes the problem?",
    exhibit: `% networksetup -getinfo "Wi-Fi"
Manual Configuration
IP address: 192.168.30.140
Subnet mask: 255.255.255.128
Router: 192.168.30.1
IPv6: Automatic
IPv6 IP address: none
IPv6 Router: none
Wi-Fi ID: a4:83:e7:12:34:56`,
    lang: "text",
    options: [
      "Change the router address to 192.168.30.129",
      "Change the router address to 192.168.30.255",
      "Add 192.168.30.1 as a DNS server",
      "Change the subnet mask to 255.255.255.0",
    ],
    answer: 3,
    explain:
      "With a /25 mask the Mac thinks its subnet is 192.168.30.128–255, so .20 and the gateway .1 look remote and unreachable. Setting the documented /24 mask puts them on-link.",
  }),
  single({
    section: "d1-1-6",
    prompt:
      "Refer to the exhibit. A Linux laptop fails to join CORP-WLAN even though the user typed the correct password. What is the problem?",
    exhibit: `$ nmcli -f SSID,CHAN,SIGNAL,SECURITY device wifi list
SSID        CHAN  SIGNAL  SECURITY
CORP-WLAN   36    78      WPA2 802.1X
GUEST       1     64      WPA2

$ nmcli -f 802-11-wireless.ssid,802-11-wireless-security.key-mgmt connection show CORP-WLAN
802-11-wireless.ssid:                   CORP-WLAN
802-11-wireless-security.key-mgmt:      wpa-psk`,
    lang: "text",
    options: [
      "The signal is too weak for the client to associate",
      "The saved profile uses a pre-shared key, but CORP-WLAN uses WPA2-Enterprise (802.1X), so it needs wpa-eap with EAP credentials",
      "CORP-WLAN is on a DFS channel that Linux clients cannot use",
      "The client must use WPA3-SAE because channel 36 is a 6 GHz channel",
    ],
    answer: 1,
    explain:
      "The SSID advertises WPA2 802.1X (Enterprise), but the profile's key management is `wpa-psk`. The security type must match, so the profile needs `wpa-eap` and the user's EAP credentials.",
  }),
  multi({
    section: "d1-1-6",
    prompt: "Which two commands display a host's default gateway? (Choose two.)",
    options: ["`arp -a`", "`ipconfig`", "`nslookup example.com`", "`ip link show`", "`ip route`"],
    answer: [1, 4],
    explain:
      "Windows `ipconfig` lists the Default Gateway, and Linux `ip route` shows it as the `default via` entry. `arp -a` shows MAC mappings, `nslookup` tests DNS, and `ip link` shows only Layer 2 link state.",
  }),
  dnd({
    section: "d1-1-6",
    prompt: "Drag each command onto the task it performs.",
    pairs: [
      ["Renew a DHCP lease on Windows", "ipconfig /renew"],
      ["Show Wi-Fi connection details on Windows", "netsh wlan show interfaces"],
      ["Show the routing table on Linux", "ip route"],
      ["Trace the path to a host on Windows", "tracert"],
      ["Show IP settings for the Wi-Fi service on macOS", "networksetup -getinfo Wi-Fi"],
    ],
    code: true,
    explain:
      "Windows uses `ipconfig`, `netsh wlan` and `tracert`; Linux uses the `ip` suite; macOS uses `networksetup` (and `ifconfig`) for interface settings.",
  }),

  // 1.7 DHCPv4
  single({
    section: "d1-1-7",
    prompt:
      "Which global configuration command stops the IOS DHCP server from leasing `192.168.10.1` through `192.168.10.20`?",
    options: [
      "`ip dhcp pool exclude 192.168.10.1 192.168.10.20`",
      "`ip dhcp excluded-address 192.168.10.1-192.168.10.20`",
      "`ip dhcp excluded-address 192.168.10.1 192.168.10.20`",
      "`no ip dhcp 192.168.10.1 192.168.10.20`",
    ],
    answer: 2,
    explain:
      "The syntax is `ip dhcp excluded-address low-address [high-address]` in global configuration mode, with the two addresses separated by a space. Exclusions are set outside the pool.",
  }),
  multi({
    section: "d1-1-7",
    prompt:
      "Which two statements about the DHCPv4 exchange between a client and a server on the same subnet are true? (Choose two.)",
    options: [
      "DHCP uses TCP port 67 on the server and TCP port 68 on the client.",
      "The server sends DHCPACK before the client sends DHCPREQUEST.",
      "The client sends DHCPDISCOVER from 0.0.0.0 to 255.255.255.255.",
      "The client broadcasts DHCPREQUEST so every server learns which offer was accepted.",
      "The client renews its lease by broadcasting a new DHCPDISCOVER at 50% of the lease time.",
    ],
    answer: [2, 3],
    explain:
      "The order is Discover, Offer, Request, Ack over UDP 67/68. The client has no address yet, so Discover and the first Request are broadcasts; renewal at T1 (50%) is a unicast DHCPREQUEST.",
  }),
  single({
    section: "d1-1-7",
    prompt:
      "Refer to the exhibit. Clients in VLAN 20 do not receive addresses from DHCP server 10.99.0.10, which has a scope for 10.20.0.0/24. Which change fixes the problem?",
    exhibit: `DSW1#show running-config | section interface Vlan
interface Vlan20
 description USERS
 ip address 10.20.0.1 255.255.255.0
interface Vlan99
 description SERVERS
 ip address 10.99.0.1 255.255.255.0
 ip helper-address 10.99.0.10`,
    lang: "ios",
    options: [
      "Configure ip helper-address 10.99.0.10 on interface Vlan20 and remove it from Vlan99",
      "Configure ip helper-address 10.20.0.1 on interface Vlan99",
      "Configure ip address dhcp on interface Vlan20",
      "Configure ip helper-address 255.255.255.255 on interface Vlan20",
    ],
    answer: 0,
    explain:
      "The relay must be on the interface that receives the client broadcasts, which is the client-facing SVI Vlan20. The relay then unicasts to 10.99.0.10 with giaddr 10.20.0.1, so the server picks the right scope.",
  }),
  single({
    section: "d1-1-7",
    prompt:
      "Refer to the exhibit. Twenty clients on LAN30 already hold leases. A newly connected laptop gets a 169.254.x.x address. What is the cause?",
    exhibit: `R1#show running-config | section dhcp
ip dhcp excluded-address 192.168.30.1 192.168.30.10
ip dhcp pool LAN30
 network 192.168.30.0 255.255.255.224
 default-router 192.168.30.1
 dns-server 192.168.99.53`,
    lang: "ios",
    options: [
      "The default router is inside the excluded range, so the offers are invalid",
      "A DHCP pool must use a /24 network statement",
      "The DNS server is in a different subnet from the pool",
      "The pool is exhausted: a /27 has 30 usable addresses and 10 are excluded, leaving 20",
    ],
    answer: 3,
    explain:
      "A /27 has 30 usable addresses; excluding .1–.10 leaves 20, and all are leased. Excluding the gateway address is normal, and the DNS server may be in any reachable subnet.",
  }),
  single({
    section: "d1-1-7",
    prompt: "Refer to the exhibit. Which statement explains the entry for 192.168.40.25?",
    exhibit: `R1#show ip dhcp conflict
IP address        Detection method   Detection time          VRF
192.168.40.25     Ping               Dec 26 2026 09:14 AM
192.168.40.26     Gratuitous ARP     Dec 26 2026 09:20 AM`,
    lang: "ios",
    options: [
      "The server leased 192.168.40.25 to two clients at the same time",
      "A DHCP relay agent dropped the server's ping to 192.168.40.25",
      "Another device, probably statically addressed, answered the server's ping, so the server will not offer that address until the conflict is cleared",
      "The client at 192.168.40.25 declined the lease because its DNS settings were wrong",
    ],
    answer: 2,
    explain:
      "Before offering an address, the IOS server pings it; a reply means something already uses it, so the address is moved to the conflict table. Exclude static addresses, then run `clear ip dhcp conflict`.",
  }),
  multi({
    section: "d1-1-7",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show ip interface brief | include 0/0/0
GigabitEthernet0/0/0   203.0.113.18    YES DHCP   up                    up

R1#show ip route static | begin Gateway
Gateway of last resort is 203.0.113.17 to network 0.0.0.0

S*    0.0.0.0/0 [254/0] via 203.0.113.17`,
    lang: "ios",
    options: [
      "Gi0/0/0 learned its address because ip address dhcp is configured on it.",
      "The router is the DHCP server for the 203.0.113.16 subnet.",
      "Someone configured ip route 0.0.0.0 0.0.0.0 203.0.113.17 manually.",
      "The default route was installed from the DHCP-supplied gateway with administrative distance 254.",
      "The interface needs ip helper-address to keep its lease.",
    ],
    answer: [0, 3],
    explain:
      "Method DHCP shows that `ip address dhcp` is configured, and IOS installs the DHCP-learned gateway as a static default route with AD 254. A manually configured static route would show AD 1.",
  }),
  multi({
    section: "d1-1-7",
    prompt: "Which two statements describe a DHCPv4 relay agent configured with `ip helper-address`? (Choose two.)",
    options: [
      "It floods client DHCP broadcasts out of all its interfaces.",
      "It forwards the client's broadcast DHCPDISCOVER to the server as a unicast packet.",
      "It must be configured on the interface that faces the DHCP server.",
      "It places the receiving interface's IP address in the giaddr field so the server can select the right pool.",
      "It requires every client to be configured with the DHCP server's address.",
    ],
    answer: [1, 3],
    explain:
      "The relay receives the broadcast on the client-facing interface, sets giaddr to that interface's address and unicasts the message to the server. Clients need no configuration.",
  }),
];

export default questions;

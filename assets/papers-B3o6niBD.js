function e(e){return e.split(/(`[^`]+`)/g).filter(Boolean).map(e=>e.startsWith("`")&&e.endsWith("`")&&e.length>1?{code:!0,text:e.slice(1,-1)}:{code:!1,text:e})}function t(t){return t.trim().split(/\n\s*\n/).map(t=>({kind:`p`,spans:e(t.replace(/\s*\n\s*/g,` `))}))}function n(e){return{prompt:t(e.prompt),...e.exhibit?{exhibit:e.exhibit.replace(/^\n+|\s+$/g,``),exhibitLang:e.lang??`ios`}:{},explain:e.explain,sectionId:e.section}}var r=(e,t)=>e.map((e,n)=>{let r=e.startsWith("`")&&e.endsWith("`")&&e.indexOf("`",1)===e.length-1;return{text:r?e.slice(1,-1):e,correct:t(n),...r?{code:!0}:{}}});function i(e){return{type:`single`,...n(e),options:r(e.options,t=>t===e.answer)}}function a(e){return{type:`multi`,...n(e),options:r(e.options,t=>e.answer.includes(t))}}function o(e){let t=e.pairs?e.pairs.map(([e,t])=>[e,[t]]):Object.entries(e.groups??{}),r=[...new Set([...t.flatMap(([,e])=>e),...e.extra??[]])].map((e,t)=>({id:`c${t}`,text:e})),i=e=>r.find(t=>t.text===e).id;return{type:`dnd`,...n(e),chips:r,targets:t.map(([e,t],n)=>({id:`t${n}`,label:e,answer:t.map(i)})),codeChips:!!e.code}}var s=[[i({section:`d1-1-1`,prompt:`Refer to the exhibit. A file server on Gi1/0/5 has slow transfers. The server team says its NIC is set to 100 Mbps full duplex with autonegotiation disabled. Which action fixes the problem?`,exhibit:`SW1#show interfaces GigabitEthernet1/0/5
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
     0 lost carrier, 0 no carrier, 0 pause output`,lang:`ios`,options:[`Replace the patch cable with a Cat6a cable`,`Return the server NIC to autonegotiation, or hard-code both ends to the same speed and duplex`,`Enable spanning-tree portfast on Gi1/0/5`,`Raise the MTU on Gi1/0/5 to 9000 bytes`],answer:1,explain:`With autonegotiation off on the server, the switch detects 100 Mbps but falls back to half duplex, so it logs collisions and late collisions. Matching duplex on both ends (ideally auto/auto) removes the mismatch.`}),i({section:`d1-1-1`,prompt:`Refer to the exhibit. Both ends of the link autonegotiated 1000 Mbps full duplex. The cable runs past a lift motor room, and the CRC counter keeps rising. What should the engineer do?`,exhibit:`SW1#show interfaces GigabitEthernet1/0/12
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
     0 babbles, 0 late collision, 0 deferred`,lang:`ios`,options:[`Set both ends to half duplex`,`Raise the interface MTU so frames are no longer corrupted`,`Clear the counters, because CRC errors on full duplex are harmless`,`Replace or re-route the cable, using shielded cable away from the interference source`],answer:3,explain:`CRC and input errors with no collisions on a full-duplex link point to Layer 1 damage or electrical interference. Duplex and MTU are not the problem here; the cable path is.`}),i({section:`d1-1-1`,prompt:`Refer to the exhibit. Which port has been shut down by an administrator?`,exhibit:`SW2#show interfaces status

Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/3      Lab-PC-03          err-disabled 10           auto   auto 10/100/1000BaseTX
Gi1/0/4      Lab-PC-04          notconnect   10           auto   auto 10/100/1000BaseTX
Gi1/0/7      Spare              disabled     10           auto   auto 10/100/1000BaseTX
Gi1/0/9      Printer-2F         connected    10         a-full  a-100 10/100/1000BaseTX`,lang:`ios`,options:[`Gi1/0/3`,`Gi1/0/4`,`Gi1/0/7`,`Gi1/0/9`],answer:2,explain:"In `show interfaces status`, `disabled` means the `shutdown` command is applied. `err-disabled` was shut by a feature such as BPDU guard, and `notconnect` means no link is detected."}),o({section:`d1-1-1`,prompt:`Drag each likely cause onto the interface status it produces.`,pairs:[[`administratively down / down`,`The shutdown command is applied to the interface`],[`down / down (notconnect)`,`No cable, or the far end is shut down`],[`down / down (err-disabled)`,`A feature such as BPDU guard disabled the port`],[`up / down`,`Layer 1 is fine but Layer 2 failed, such as an encapsulation mismatch`],[`up / up (connected)`,`The interface is working normally`]],explain:`The first word is the Layer 1 status and the second is the line protocol (Layer 2). Up/down means the physical link is fine but the data link layer, for example matching encapsulation or keepalives, is not.`}),i({section:`d1-1-1`,prompt:`Two campus buildings are 6 km apart and need a 10 Gbps link. Which option meets the requirement?`,options:[`10GBASE-LR optics over single-mode fiber`,`10GBASE-SR optics over OM4 multimode fiber`,`10GBASE-T over Cat6a copper`,`A passive 10G twinax direct-attach cable`],answer:0,explain:`10GBASE-LR on single-mode fiber reaches 10 km. SR on OM4 reaches only about 400 m, 10GBASE-T is limited to 100 m, and passive DAC cables are only a few metres long.`}),a({section:`d1-1-1`,prompt:`Which two statements about Auto-MDIX are true? (Choose two.)`,options:[`It detects the cable pinout and swaps the transmit and receive pairs automatically.`,`It corrects a duplex mismatch between two hard-coded ports.`,`It lets a straight-through cable work between two switches.`,`It swaps the transmit and receive strands on a fiber SFP link.`,`It extends the maximum copper segment length beyond 100 m.`],answer:[0,2],explain:`Auto-MDIX adjusts the copper pair assignment so either straight-through or crossover cables work between like devices. It does nothing for duplex, fiber strands or distance.`}),i({section:`d1-1-1`,prompt:`Refer to the exhibit. A new 150 m multimode fiber link between SW1 and SW2 stays down. What is the cause?`,exhibit:`SW1#show interfaces GigabitEthernet1/1/1 | include line protocol|media
GigabitEthernet1/1/1 is down, line protocol is down (notconnect)
  Full-duplex, 1000Mb/s, link type is auto, media type is 1000BaseSX SFP

SW2#show interfaces GigabitEthernet1/1/1 | include line protocol|media
GigabitEthernet1/1/1 is down, line protocol is down (notconnect)
  Full-duplex, 1000Mb/s, link type is auto, media type is 1000BaseLX SFP`,lang:`ios`,options:[`A duplex mismatch between the two SFP ports`,`A crossover patch cable is required between the switches`,`The optics do not match: 1000BASE-SX (850 nm) on SW1 and 1000BASE-LX (1310 nm) on SW2`,`The fiber run exceeds the 100 m limit for Gigabit Ethernet`],answer:2,explain:`Both ends of a fiber link must use the same optical standard and wavelength. SX and LX transmit at different wavelengths, so the link never comes up; the 100 m limit applies to copper, not fiber.`}),i({section:`d1-1-1`,prompt:`Refer to the exhibit. The storage array at the far end of this link was recently reconfigured. What explains the counters?`,exhibit:`SW3#show interfaces TenGigabitEthernet1/1/1
TenGigabitEthernet1/1/1 is up, line protocol is up (connected)
  Hardware is Ten Gigabit Ethernet, address is 00a3.d1e2.3301 (bia 00a3.d1e2.3301)
  MTU 1500 bytes, BW 10000000 Kbit/sec, DLY 10 usec,
     reliability 255/255, txload 12/255, rxload 18/255
  Full-duplex, 10Gb/s, link type is auto, media type is SFP-10GBase-SR
     88231954 packets input, 99812733120 bytes, 0 no buffer
     0 runts, 48211 giants, 0 throttles
     48211 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
     0 output errors, 0 collisions, 0 interface resets`,lang:`ios`,options:[`A duplex mismatch is causing late collisions`,`The far end sends jumbo frames larger than this port's MTU`,`A damaged fiber is corrupting frames in transit`,`Collisions are cutting frames below 64 bytes`],answer:1,explain:`Giants are frames larger than the port's maximum frame size. With 0 CRC errors and a full-duplex link, the far end is sending oversized (jumbo) frames, so the MTUs must be matched.`}),i({section:`d1-1-1`,prompt:`Refer to the exhibit. The two switches are connected with a Cat6 cable. What is the result on the link?`,exhibit:`SW1#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 speed 100
 duplex full

SW2#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 speed 1000
 duplex full`,lang:`ios`,options:[`The link comes up at 100 Mbps half duplex`,`The link comes up at 100 Mbps full duplex and logs late collisions`,`The link comes up at 1000 Mbps because the faster setting wins`,`The link stays down because the speeds do not match`],answer:3,explain:`Speed must match for the link to come up. With both ends hard-coded to different speeds there is nothing to negotiate, so the ports stay down/down (notconnect).`}),i({section:`d1-1-2`,prompt:`Which statement describes a type 1 hypervisor?`,options:[`It runs directly on the server hardware without a host operating system, as VMware ESXi does.`,`It runs as an application on top of a desktop operating system, as Oracle VirtualBox does.`,`It shares the host operating system kernel among isolated application processes.`,`It emulates network hardware only and cannot run guest operating systems.`],answer:0,explain:`A type 1 (bare-metal) hypervisor is installed directly on the hardware. A type 2 hypervisor runs on top of a host OS, and kernel sharing describes containers.`}),a({section:`d1-1-2`,prompt:`Which two statements describe containers when compared with virtual machines? (Choose two.)`,options:[`Each container includes its own full guest operating system.`,`Containers share the host operating system kernel.`,`Containers require a type 1 hypervisor to run.`,`Containers usually start faster and use fewer resources than VMs.`,`Containers give stronger isolation than VMs because each has its own kernel.`],answer:[1,3],explain:`Containers package an application and its libraries but share the host kernel, so they are small and start quickly. VMs each run a full guest OS and give stronger isolation.`}),o({section:`d1-1-2`,prompt:`Sort each item under the technology it describes.`,groups:{"Type 1 hypervisor":[`VMware ESXi`,`Runs on bare-metal hardware`],"Type 2 hypervisor":[`Oracle VirtualBox`,`Runs on top of a host operating system`],Container:[`Docker`,`Shares the host kernel`]},explain:`ESXi is a bare-metal (type 1) hypervisor, VirtualBox is a hosted (type 2) hypervisor, and Docker runs containers that share the host kernel instead of booting a guest OS.`}),i({section:`d1-1-2`,prompt:`How does traffic from a virtual machine on a hypervisor host reach the physical network?`,options:[`Each VM must be given its own dedicated physical NIC.`,`The hypervisor routes all VM traffic through the host's loopback interface.`,`A virtual switch in the hypervisor connects the VM's virtual NIC to the host's physical NIC uplinks.`,`The VM's virtual NIC uses the same MAC address as the physical NIC.`],answer:2,explain:`The hypervisor's virtual switch connects each vNIC (with its own MAC) to the physical uplinks. That is why the physical switch port to a host is often an 802.1Q trunk carrying several VM VLANs.`}),i({section:`d1-1-3`,prompt:"What is the network address of the subnet that contains host `172.16.45.200/21`?",options:[`172.16.40.0`,`172.16.44.0`,`172.16.45.0`,`172.16.32.0`],answer:0,explain:`A /21 mask is 255.255.248.0, a block size of 8 in the third octet. Subnets start at .32, .40 and .48, so 45 falls in 172.16.40.0–172.16.47.255.`}),i({section:`d1-1-3`,prompt:`A VLAN must support 500 hosts. Which mask provides enough addresses while wasting the fewest?`,options:[`255.255.252.0 (/22)`,`255.255.254.0 (/23)`,`255.255.255.0 (/24)`,`255.255.255.128 (/25)`],answer:1,explain:`A /23 has 2^9 − 2 = 510 usable addresses, enough for 500. A /24 gives only 254, and a /22 gives 1022, which wastes more.`}),i({section:`d1-1-3`,prompt:`Refer to the exhibit. The PC can ping other hosts in its own subnet but nothing outside it. What is the problem?`,exhibit:`C:\\>ipconfig

Windows IP Configuration

Ethernet adapter Ethernet:

   Connection-specific DNS Suffix  . : corp.example.com
   Link-local IPv6 Address . . . . . : fe80::9c1d:4e2a:73b0:51c8%7
   IPv4 Address. . . . . . . . . . . : 192.168.10.70
   Subnet Mask . . . . . . . . . . . : 255.255.255.192
   Default Gateway . . . . . . . . . : 192.168.10.129`,lang:`text`,options:[`192.168.10.70 is the broadcast address of the PC's subnet`,`The PC has an APIPA address because DHCP failed`,`The link-local IPv6 address is blocking IPv4 traffic`,`The default gateway 192.168.10.129 is not in the PC's subnet, 192.168.10.64/26`],answer:3,explain:`With a /26 mask, 192.168.10.70 belongs to 192.168.10.64–127. The gateway 192.168.10.129 is in the next subnet, so the PC cannot reach it with ARP and off-subnet traffic fails.`}),i({section:`d1-1-3`,prompt:"Which address can be assigned to a host in subnet `192.168.5.96/28`?",options:[`192.168.5.96`,`192.168.5.111`,`192.168.5.110`,`192.168.5.112`],answer:2,explain:`A /28 has a block size of 16, so the subnet runs from .96 (network) to .111 (broadcast). The usable range is .97–.110, and .112 starts the next subnet.`}),a({section:`d1-1-3`,prompt:`Which two addresses are in RFC 1918 private ranges? (Choose two.)`,options:[`100.64.1.1`,`198.51.100.10`,`172.31.255.10`,`169.254.10.5`,`10.255.0.1`],answer:[2,4],explain:`RFC 1918 defines 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31) and 192.168.0.0/16. 100.64.0.0/10 is CGNAT shared space, 169.254.0.0/16 is APIPA link-local, and 198.51.100.0/24 is documentation space.`}),i({section:`d1-1-3`,prompt:"An engineer applies VLSM to `192.168.50.0/24`, allocating the largest subnets first from the start of the range. The LANs need 100, 50 and 20 hosts, plus one point-to-point link. Which subnet is assigned to the 20-host LAN?",options:[`192.168.50.192/27`,`192.168.50.160/27`,`192.168.50.192/28`,`192.168.50.224/27`],answer:0,explain:`100 hosts need a /25 (.0–.127), 50 hosts a /26 (.128–.191), and 20 hosts a /27, the next free block at .192–.223. A /28 gives only 14 hosts.`}),i({section:`d1-1-3`,prompt:`Refer to the exhibit. Which static configuration is valid for a new host on the LAN-ENG segment?`,exhibit:`R1#show running-config interface GigabitEthernet0/0/1
interface GigabitEthernet0/0/1
 description LAN-ENG
 ip address 172.20.14.1 255.255.254.0`,lang:`ios`,options:[`IP 172.20.16.10, mask 255.255.254.0, gateway 172.20.14.1`,`IP 172.20.15.200, mask 255.255.254.0, gateway 172.20.14.1`,`IP 172.20.15.255, mask 255.255.254.0, gateway 172.20.14.1`,`IP 172.20.13.50, mask 255.255.254.0, gateway 172.20.14.1`],answer:1,explain:`The /23 on Gi0/0/1 covers 172.20.14.0–172.20.15.255, so 172.20.15.200 is a valid host. 172.20.15.255 is the broadcast, and .16.10 and .13.50 belong to other /23 subnets.`}),i({section:`d1-1-3`,prompt:"An engineer divides `10.8.0.0/23` into /27 subnets. How many subnets result, and how many usable host addresses does each have?",options:[`8 subnets, 30 hosts each`,`16 subnets, 32 hosts each`,`32 subnets, 14 hosts each`,`16 subnets, 30 hosts each`],answer:3,explain:`Going from /23 to /27 borrows 4 bits, giving 2^4 = 16 subnets. Each /27 has 32 addresses, of which 30 are usable after removing the network and broadcast addresses.`}),o({section:`d1-1-3`,prompt:`Drag each usable host count onto the prefix length that provides it.`,pairs:[[`/20`,`4094`],[`/22`,`1022`],[`/25`,`126`],[`/27`,`30`],[`/29`,`6`]],explain:`Usable hosts are 2^(32 − prefix) − 2. For example, a /22 has 10 host bits: 1024 − 2 = 1022, and a /29 has 3 host bits: 8 − 2 = 6.`}),i({section:`d1-1-4`,prompt:`Refer to the exhibit. Which global unicast address does the interface use?`,exhibit:`R1#show running-config interface GigabitEthernet0/0/0
interface GigabitEthernet0/0/0
 ipv6 address 2001:DB8:ACAD:10::/64 eui-64

R1#show interfaces GigabitEthernet0/0/0 | include address
  Hardware is ISR4331-3x1GE, address is 1c6a.7a0f.44d1 (bia 1c6a.7a0f.44d1)`,lang:`ios`,options:[`2001:db8:acad:10:1c6a:7aff:fe0f:44d1`,`2001:db8:acad:10:1e6a:7aff:fe0f:44d1`,`2001:db8:acad:10:1e6a:7afe:ff0f:44d1`,`2001:db8:acad:10:3c6a:7aff:fe0f:44d1`],answer:1,explain:`Modified EUI-64 splits the MAC in half, inserts FFFE, and flips the seventh bit of the first byte: 0x1C becomes 0x1E. The interface ID is 1E6A:7AFF:FE0F:44D1.`}),i({section:`d1-1-4`,prompt:"Which is the correctly compressed form of `2001:0db8:0000:0000:0000:0a00:0000:0100`?",options:[`2001:db8::a00::100`,`2001:db8::a:0:1`,`2001:db8::a00:0:100`,`2001:db8::a00:100`],answer:2,explain:`Drop leading zeros only (0a00 becomes a00, 0100 becomes 100) and replace the longest run of zero groups, the three in the middle, with :: once. Trailing zeros cannot be removed, and :: may appear only once.`}),o({section:`d1-1-4`,prompt:`Drag each IPv6 address type onto an example address.`,pairs:[[`FE80::1A2B:3CFF:FE4D:5E6F`,`Link-local unicast`],[`FD12:3456:789A:1::10`,`Unique local unicast`],[`2001:DB8:CAFE:1::10`,`Global unicast`],[`FF02::2`,`All-routers multicast`],[`::1`,`Loopback`]],explain:`FE80::/10 is link-local, FC00::/7 (FD00::/8 in practice) is unique local, 2000::/3 is global unicast, FF02::2 is the all-routers group, and ::1 is loopback.`}),i({section:`d1-1-4`,prompt:"Refer to the exhibit. `ipv6 unicast-routing` is enabled on R1. How do hosts on Gi0/0/1 obtain their IPv6 addresses and DNS server?",exhibit:`R1#show running-config interface GigabitEthernet0/0/1
interface GigabitEthernet0/0/1
 ipv6 address 2001:DB8:ACAD:20::1/64
 ipv6 nd other-config-flag
 ipv6 dhcp server LAN20-INFO

R1#show running-config | section ipv6 dhcp pool
ipv6 dhcp pool LAN20-INFO
 dns-server 2001:DB8:ACAD:99::53
 domain-name corp.example.com`,lang:`ios`,options:[`They build addresses with SLAAC and get DNS settings from stateless DHCPv6`,`They get both addresses and DNS settings from stateful DHCPv6`,`They use only link-local addresses because no prefix is advertised`,`They build addresses with SLAAC but cannot learn a DNS server`],answer:0,explain:`The RA advertises the /64 prefix for SLAAC and sets the O flag (other-config) but not the M flag. The pool has DNS options but no address prefix, so it is stateless DHCPv6.`}),a({section:`d1-1-4`,prompt:`Which two statements about IPv6 prefix sizing are true? (Choose two.)`,options:[`A /64 holds 2^32 interface IDs.`,`SLAAC requires the LAN prefix to be a /64.`,`A /48 site prefix can be divided into 256 /64 subnets.`,`A /127 is recommended for point-to-point links between routers.`,`A /126 is required before hosts can use SLAAC.`],answer:[1,3],explain:`SLAAC builds a 64-bit interface ID, so the LAN must be a /64. RFC 6164 recommends /127 on router-to-router links; a /48 contains 65,536 /64 subnets, and a /64 holds 2^64 interface IDs.`}),i({section:`d1-1-4`,prompt:`Refer to the exhibit. Hosts on both LANs use SLAAC but have only link-local addresses and cannot reach each other. Which command fixes the problem?`,exhibit:`R1#show running-config | include ipv6
 ipv6 address 2001:DB8:ACAD:10::1/64
 ipv6 address 2001:DB8:ACAD:20::1/64

R1#show ipv6 interface brief
GigabitEthernet0/0/0   [up/up]
    FE80::2A3:D1FF:FEE2:1
    2001:DB8:ACAD:10::1
GigabitEthernet0/0/1   [up/up]
    FE80::2A3:D1FF:FEE2:2
    2001:DB8:ACAD:20::1`,lang:`ios`,options:["`ipv6 enable`","`ipv6 nd managed-config-flag`","`ip routing`","`ipv6 unicast-routing`"],answer:3,explain:"Without the global `ipv6 unicast-routing` command, IOS does not forward IPv6 or send router advertisements, so hosts cannot run SLAAC. `ipv6 enable` only creates a link-local address, which the interfaces already have."}),i({section:`d1-1-4`,prompt:"An engineer enters only `ipv6 enable` on a router interface. What is the result?",options:[`The interface gets a global unicast address by using SLAAC`,`The interface gets an automatically generated link-local address and can process IPv6 on the local link`,`The router starts forwarding IPv6 packets between all interfaces`,`The interface requests an address from a DHCPv6 server`],answer:1,explain:"`ipv6 enable` turns on IPv6 and creates a link-local address (EUI-64 based on routers) but no global address. Forwarding between interfaces needs `ipv6 unicast-routing`."}),a({section:`d1-1-4`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show ipv6 interface GigabitEthernet0/0/0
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
  Hosts use stateless autoconfig for addresses.`,lang:`ios`,options:[`The router has ipv6 unicast-routing enabled.`,`The global unicast address was built with modified EUI-64.`,`Hosts on this link must use stateful DHCPv6 to get addresses.`,`The link-local address was configured manually.`,`The interface address uses a /127 prefix.`],answer:[0,3],explain:"A router joins FF02::2 and sends RAs only when `ipv6 unicast-routing` is on. FE80::1 is not an EUI-64 value, so it was set manually; the RA tells hosts to use SLAAC on the /64."}),i({section:`d1-1-5`,prompt:`Three neighboring APs use 20 MHz channels in the 2.4 GHz band in North America. Which channel plan avoids overlap?`,options:[`1, 5, 9`,`2, 7, 12`,`1, 6, 11`,`1, 4, 8`],answer:2,explain:`2.4 GHz channels are 5 MHz apart but about 20–22 MHz wide, so only 1, 6 and 11 do not overlap in North America. The other plans place APs on overlapping channels.`}),i({section:`d1-1-5`,prompt:`An AP radio transmits at 20 dBm. The antenna cable and connectors lose 3 dB, and the antenna has a gain of 6 dBi. What is the EIRP?`,options:[`23 dBm`,`29 dBm`,`17 dBm`,`26 dBm`],answer:0,explain:`EIRP = transmit power − cable loss + antenna gain = 20 − 3 + 6 = 23 dBm (about 200 mW). Each +3 dB roughly doubles power and each +10 dB multiplies it by ten.`}),i({section:`d1-1-5`,prompt:`Refer to the exhibit. A Linux laptop reports slow Wi-Fi. A site survey shows a noise floor of −92 dBm at the user's desk. Which conclusion is correct?`,exhibit:`$ iw dev wlan0 link
Connected to 00:3a:7d:12:34:5f (on wlan0)
        SSID: CORP-WLAN
        freq: 5180
        RX: 18432340 bytes (102341 packets)
        TX: 4234120 bytes (31211 packets)
        signal: -79 dBm
        rx bitrate: 6.0 MBit/s
        tx bitrate: 13.0 MBit/s MCS 1`,lang:`text`,options:[`The client is on the 2.4 GHz band, so a microwave oven is the likely cause`,`The SNR is 171 dB, so the RF link is healthy and the fault is upstream`,`A −79 dBm signal is stronger than the usual −67 dBm design target, so AP power should be reduced`,`The SNR is only 13 dB, too low for good data rates; the client is too far from the AP or the signal is attenuated`],answer:3,explain:`SNR = −79 − (−92) = 13 dB, well below the 20–25 dB needed for good data rates, which explains the 6 Mbps rate. 5180 MHz is 5 GHz channel 36, and −79 dBm is weaker than −67 dBm, not stronger.`}),o({section:`d1-1-5`,prompt:`Drag each description onto the RF behavior it describes.`,pairs:[[`Absorption`,`Energy is soaked up by water, people or thick walls`],[`Reflection`,`The signal bounces off a metal surface such as a filing cabinet`],[`Multipath`,`Copies of the same signal arrive at slightly different times`],[`Scattering`,`An uneven surface spreads the signal in many directions`],[`Free space path loss`,`Signal strength drops as distance from the AP grows`]],explain:`Absorption converts RF energy to heat, reflection bounces it off smooth dense surfaces, and scattering spreads it from rough ones. Multipath is the result of reflected copies arriving out of step, and free space path loss grows with distance.`}),a({section:`d1-1-5`,prompt:`A designer compares 20 MHz and 80 MHz channel widths for a dense 5 GHz office deployment. Which two statements are true? (Choose two.)`,options:[`80 MHz channels give longer range than 20 MHz channels.`,`80 MHz channels give a higher maximum data rate per client.`,`80 MHz channels can be used on 2.4 GHz with three non-overlapping channels.`,`80 MHz channels avoid DFS restrictions on 5 GHz.`,`80 MHz channels leave fewer non-overlapping channels, increasing co-channel interference in dense deployments.`],answer:[1,4],explain:`Bonding channels raises peak throughput but uses up the channel pool, so neighboring APs must share channels. Dense designs often prefer 20 or 40 MHz for that reason.`}),a({section:`d1-1-5`,prompt:`Which three statements about WPA3 are true? (Choose three.)`,options:[`WPA3-Personal uses Simultaneous Authentication of Equals (SAE) instead of plain PSK authentication.`,`WPA3 still supports TKIP for backward compatibility.`,`WPA3-Enterprise authenticates users with 802.1X/EAP and a RADIUS server.`,`A captured WPA3-Personal handshake allows an offline dictionary attack on the passphrase.`,`Networks on the 6 GHz band must use WPA3 or Enhanced Open (OWE).`,`WPA3-Personal requires a RADIUS server to validate the passphrase.`],answer:[0,2,4],explain:`SAE resists offline dictionary attacks, WPA3-Enterprise uses 802.1X/EAP, and 6 GHz allows only WPA3 or OWE. TKIP is not allowed in WPA3, and Personal mode needs no RADIUS server.`}),i({section:`d1-1-5`,prompt:`Every day around lunchtime, laptops near the break room lose connectivity on 2.4 GHz, while clients on 5 GHz are unaffected. What is the most likely cause?`,options:[`A DFS radar event forcing the APs off channel 52`,`A microwave oven leaking energy near 2.45 GHz`,`Co-channel interference between APs on channel 36`,`An AP using an 80 MHz channel width on 5 GHz`],answer:1,explain:`Microwave ovens operate around 2.45 GHz and interfere with 2.4 GHz Wi-Fi when in use. The other options all describe 5 GHz events, but 5 GHz clients are working.`}),i({section:`d1-1-6`,prompt:`Refer to the exhibit. A user cannot reach any network resources. What is the cause?`,exhibit:`C:\\>ipconfig /all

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
   NetBIOS over Tcpip. . . . . . . . : Enabled`,lang:`text`,options:[`The PC has a duplicate IP address on the LAN`,`The PC has a static IP address with the wrong subnet mask`,`The PC did not get a reply from a DHCP server and assigned itself an APIPA address`,`The DNS servers are unreachable, so IPv4 is disabled`],answer:2,explain:`DHCP is enabled but the adapter shows an Autoconfiguration (APIPA) address in 169.254.0.0/16 with no gateway. The DHCP exchange failed, so check the server, relay and VLAN.`}),i({section:`d1-1-6`,prompt:`Refer to the exhibit. Why does the ping to 198.51.100.20 fail?`,exhibit:`$ ip addr show eth0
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
ping: connect: Network is unreachable`,lang:`text`,options:[`The host has no default route, so it has no gateway for remote destinations`,`The subnet mask is wrong, so 10.4.8.1 is not on-link`,`DNS is misconfigured, so the remote name cannot be resolved`,`The eth0 interface is administratively down`],answer:0,explain:"The routing table holds only the connected 10.4.8.0/24 route and no `default via` entry, so Linux has no path to remote networks. The gateway itself answers pings, so the address, mask and link are fine."}),i({section:`d1-1-6`,prompt:`Refer to the exhibit. The Wi-Fi VLAN is documented as 192.168.30.0/24 with gateway 192.168.30.1. The Mac can reach 192.168.30.200 but not 192.168.30.20 or the internet. Which change fixes the problem?`,exhibit:`% networksetup -getinfo "Wi-Fi"
Manual Configuration
IP address: 192.168.30.140
Subnet mask: 255.255.255.128
Router: 192.168.30.1
IPv6: Automatic
IPv6 IP address: none
IPv6 Router: none
Wi-Fi ID: a4:83:e7:12:34:56`,lang:`text`,options:[`Change the router address to 192.168.30.129`,`Change the router address to 192.168.30.255`,`Add 192.168.30.1 as a DNS server`,`Change the subnet mask to 255.255.255.0`],answer:3,explain:`With a /25 mask the Mac thinks its subnet is 192.168.30.128–255, so .20 and the gateway .1 look remote and unreachable. Setting the documented /24 mask puts them on-link.`}),i({section:`d1-1-6`,prompt:`Refer to the exhibit. A Linux laptop fails to join CORP-WLAN even though the user typed the correct password. What is the problem?`,exhibit:`$ nmcli -f SSID,CHAN,SIGNAL,SECURITY device wifi list
SSID        CHAN  SIGNAL  SECURITY
CORP-WLAN   36    78      WPA2 802.1X
GUEST       1     64      WPA2

$ nmcli -f 802-11-wireless.ssid,802-11-wireless-security.key-mgmt connection show CORP-WLAN
802-11-wireless.ssid:                   CORP-WLAN
802-11-wireless-security.key-mgmt:      wpa-psk`,lang:`text`,options:[`The signal is too weak for the client to associate`,`The saved profile uses a pre-shared key, but CORP-WLAN uses WPA2-Enterprise (802.1X), so it needs wpa-eap with EAP credentials`,`CORP-WLAN is on a DFS channel that Linux clients cannot use`,`The client must use WPA3-SAE because channel 36 is a 6 GHz channel`],answer:1,explain:"The SSID advertises WPA2 802.1X (Enterprise), but the profile's key management is `wpa-psk`. The security type must match, so the profile needs `wpa-eap` and the user's EAP credentials."}),a({section:`d1-1-6`,prompt:`Which two commands display a host's default gateway? (Choose two.)`,options:["`arp -a`","`ipconfig`","`nslookup example.com`","`ip link show`","`ip route`"],answer:[1,4],explain:"Windows `ipconfig` lists the Default Gateway, and Linux `ip route` shows it as the `default via` entry. `arp -a` shows MAC mappings, `nslookup` tests DNS, and `ip link` shows only Layer 2 link state."}),o({section:`d1-1-6`,prompt:`Drag each command onto the task it performs.`,pairs:[[`Renew a DHCP lease on Windows`,`ipconfig /renew`],[`Show Wi-Fi connection details on Windows`,`netsh wlan show interfaces`],[`Show the routing table on Linux`,`ip route`],[`Trace the path to a host on Windows`,`tracert`],[`Show IP settings for the Wi-Fi service on macOS`,`networksetup -getinfo Wi-Fi`]],code:!0,explain:"Windows uses `ipconfig`, `netsh wlan` and `tracert`; Linux uses the `ip` suite; macOS uses `networksetup` (and `ifconfig`) for interface settings."}),i({section:`d1-1-7`,prompt:"Which global configuration command stops the IOS DHCP server from leasing `192.168.10.1` through `192.168.10.20`?",options:["`ip dhcp pool exclude 192.168.10.1 192.168.10.20`","`ip dhcp excluded-address 192.168.10.1-192.168.10.20`","`ip dhcp excluded-address 192.168.10.1 192.168.10.20`","`no ip dhcp 192.168.10.1 192.168.10.20`"],answer:2,explain:"The syntax is `ip dhcp excluded-address low-address [high-address]` in global configuration mode, with the two addresses separated by a space. Exclusions are set outside the pool."}),a({section:`d1-1-7`,prompt:`Which two statements about the DHCPv4 exchange between a client and a server on the same subnet are true? (Choose two.)`,options:[`DHCP uses TCP port 67 on the server and TCP port 68 on the client.`,`The server sends DHCPACK before the client sends DHCPREQUEST.`,`The client sends DHCPDISCOVER from 0.0.0.0 to 255.255.255.255.`,`The client broadcasts DHCPREQUEST so every server learns which offer was accepted.`,`The client renews its lease by broadcasting a new DHCPDISCOVER at 50% of the lease time.`],answer:[2,3],explain:`The order is Discover, Offer, Request, Ack over UDP 67/68. The client has no address yet, so Discover and the first Request are broadcasts; renewal at T1 (50%) is a unicast DHCPREQUEST.`}),i({section:`d1-1-7`,prompt:`Refer to the exhibit. Clients in VLAN 20 do not receive addresses from DHCP server 10.99.0.10, which has a scope for 10.20.0.0/24. Which change fixes the problem?`,exhibit:`DSW1#show running-config | section interface Vlan
interface Vlan20
 description USERS
 ip address 10.20.0.1 255.255.255.0
interface Vlan99
 description SERVERS
 ip address 10.99.0.1 255.255.255.0
 ip helper-address 10.99.0.10`,lang:`ios`,options:[`Configure ip helper-address 10.99.0.10 on interface Vlan20 and remove it from Vlan99`,`Configure ip helper-address 10.20.0.1 on interface Vlan99`,`Configure ip address dhcp on interface Vlan20`,`Configure ip helper-address 255.255.255.255 on interface Vlan20`],answer:0,explain:`The relay must be on the interface that receives the client broadcasts, which is the client-facing SVI Vlan20. The relay then unicasts to 10.99.0.10 with giaddr 10.20.0.1, so the server picks the right scope.`}),i({section:`d1-1-7`,prompt:`Refer to the exhibit. Twenty clients on LAN30 already hold leases. A newly connected laptop gets a 169.254.x.x address. What is the cause?`,exhibit:`R1#show running-config | section dhcp
ip dhcp excluded-address 192.168.30.1 192.168.30.10
ip dhcp pool LAN30
 network 192.168.30.0 255.255.255.224
 default-router 192.168.30.1
 dns-server 192.168.99.53`,lang:`ios`,options:[`The default router is inside the excluded range, so the offers are invalid`,`A DHCP pool must use a /24 network statement`,`The DNS server is in a different subnet from the pool`,`The pool is exhausted: a /27 has 30 usable addresses and 10 are excluded, leaving 20`],answer:3,explain:`A /27 has 30 usable addresses; excluding .1–.10 leaves 20, and all are leased. Excluding the gateway address is normal, and the DNS server may be in any reachable subnet.`}),i({section:`d1-1-7`,prompt:`Refer to the exhibit. Which statement explains the entry for 192.168.40.25?`,exhibit:`R1#show ip dhcp conflict
IP address        Detection method   Detection time          VRF
192.168.40.25     Ping               Dec 26 2026 09:14 AM
192.168.40.26     Gratuitous ARP     Dec 26 2026 09:20 AM`,lang:`ios`,options:[`The server leased 192.168.40.25 to two clients at the same time`,`A DHCP relay agent dropped the server's ping to 192.168.40.25`,`Another device, probably statically addressed, answered the server's ping, so the server will not offer that address until the conflict is cleared`,`The client at 192.168.40.25 declined the lease because its DNS settings were wrong`],answer:2,explain:"Before offering an address, the IOS server pings it; a reply means something already uses it, so the address is moved to the conflict table. Exclude static addresses, then run `clear ip dhcp conflict`."}),a({section:`d1-1-7`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show ip interface brief | include 0/0/0
GigabitEthernet0/0/0   203.0.113.18    YES DHCP   up                    up

R1#show ip route static | begin Gateway
Gateway of last resort is 203.0.113.17 to network 0.0.0.0

S*    0.0.0.0/0 [254/0] via 203.0.113.17`,lang:`ios`,options:[`Gi0/0/0 learned its address because ip address dhcp is configured on it.`,`The router is the DHCP server for the 203.0.113.16 subnet.`,`Someone configured ip route 0.0.0.0 0.0.0.0 203.0.113.17 manually.`,`The default route was installed from the DHCP-supplied gateway with administrative distance 254.`,`The interface needs ip helper-address to keep its lease.`],answer:[0,3],explain:"Method DHCP shows that `ip address dhcp` is configured, and IOS installs the DHCP-learned gateway as a static default route with AD 254. A manually configured static route would show AD 1."}),a({section:`d1-1-7`,prompt:"Which two statements describe a DHCPv4 relay agent configured with `ip helper-address`? (Choose two.)",options:[`It floods client DHCP broadcasts out of all its interfaces.`,`It forwards the client's broadcast DHCPDISCOVER to the server as a unicast packet.`,`It must be configured on the interface that faces the DHCP server.`,`It places the receiving interface's IP address in the giaddr field so the server can select the right pool.`,`It requires every client to be configured with the DHCP server's address.`],answer:[1,3],explain:`The relay receives the broadcast on the client-facing interface, sets giaddr to that interface's address and unicasts the message to the server. Clients need no configuration.`})],[i({section:`d2-2-1`,prompt:`Refer to the exhibit. Which problem does the output show?`,exhibit:`SW1#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      99

Port        Vlans allowed on trunk
Gi1/0/24    1-4094

Port        Vlans allowed and active in management domain
Gi1/0/24    1,10,20,99

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20

SW1#
%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet1/0/24 (99), with SW2 GigabitEthernet1/0/24 (1).`,lang:`ios`,options:[`VLAN 99 is not allowed on the trunk`,`One side of the trunk is using ISL encapsulation`,`The native VLAN is 99 on SW1 but 1 on SW2`,`DTP negotiation failed, so the port is in access mode`],answer:2,explain:"The trunk is up (`trunking`) and allows all VLANs, but CDP reports native VLAN 99 locally and 1 on SW2. Rapid PVST+ blocks the mismatched VLANs 1 and 99 on the port (PVID inconsistent), so they are missing from the forwarding list until both sides use the same native VLAN."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. VLAN 30 must also be carried on this trunk without disrupting VLANs 10 and 20. Which command should the engineer enter?`,exhibit:`SW1#show running-config interface GigabitEthernet1/0/48
interface GigabitEthernet1/0/48
 switchport trunk allowed vlan 10,20
 switchport mode trunk`,lang:`ios`,options:["`switchport trunk allowed vlan add 30`","`switchport trunk allowed vlan 30`","`switchport trunk native vlan 30`","`switchport trunk allowed vlan except 10,20`"],answer:0,explain:"The `add` keyword appends VLAN 30 to the existing list. Without it, `switchport trunk allowed vlan 30` replaces the list and drops VLANs 10 and 20."}),i({section:`d2-2-1`,prompt:"SW1 Gi1/0/1 and SW2 Gi1/0/1 are both configured with `switchport mode dynamic auto`. What is the operational mode of the link?",options:[`Trunk, because both ports negotiate with DTP`,`Access, because neither side actively initiates trunking`,`Err-disabled, because DTP detects a mode conflict`,`Trunk, but only if the native VLANs match`],answer:1,explain:`Dynamic auto only responds to DTP requests and never sends them. With auto on both ends nobody asks to trunk, so the link stays an access link; desirable or trunk on one side is needed.`}),o({section:`d2-2-1`,prompt:`Sort each pair of channel-group modes by whether the two switches form an EtherChannel.`,groups:{"EtherChannel forms":[`active + passive`,`active + active`,`desirable + auto`,`on + on`],"No EtherChannel":[`passive + passive`,`auto + auto`,`active + desirable`]},code:!0,explain:"LACP needs at least one active side, PAgP needs at least one desirable side, and `on` only works with `on`. LACP and PAgP modes never form a channel with each other."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. Why is Gi1/0/3 not bundled in Po1?`,exhibit:`SW1#show etherchannel summary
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
 channel-group 1 mode active`,lang:`ios`,options:[`Gi1/0/3 is running PAgP while the other members use LACP`,`The neighbor has its port on this link shut down`,`Gi1/0/3 exceeds the maximum of two active LACP members`,`Gi1/0/3's allowed VLAN list does not match the port channel`],answer:3,explain:"Flag `s` means suspended: the member's configuration is inconsistent with the bundle. All members must match speed, duplex, mode, native VLAN and allowed VLANs, and here Gi1/0/3 lacks VLAN 30."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. Which change brings Po2 up?`,exhibit:`SW1#show etherchannel summary | begin Group
Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
2      Po2(SD)         LACP      Gi1/0/5(I)  Gi1/0/6(I)

SW1#show running-config interface GigabitEthernet1/0/5 | include channel
 channel-group 2 mode passive

SW2#show running-config interface GigabitEthernet1/0/5 | include channel
 channel-group 2 mode passive`,lang:`ios`,options:[`Set the members on one switch to channel-group 2 mode active`,`Set the members on SW2 to channel-group 2 mode desirable`,`Set the members on SW2 to channel-group 2 mode on`,`Enter no shutdown on interface Port-channel2`],answer:0,explain:"Passive ports only answer LACPDUs, so two passive ends never negotiate and the ports run stand-alone (I). At least one side must be active; desirable is PAgP and `on` does not negotiate LACP."}),a({section:`d2-2-1`,prompt:`Which two statements about a Layer 3 EtherChannel on a Catalyst switch are true? (Choose two.)`,options:[`Each member interface needs its own IP address in the same subnet.`,`Layer 3 EtherChannels support PAgP only.`,`Member interfaces must be converted to routed ports with no switchport.`,`The IP address is configured on the port-channel interface.`,`show etherchannel summary flags a Layer 3 port channel with S.`],answer:[2,3],explain:"Members become routed ports with `no switchport`, and the single IP address goes on `interface Port-channelN`. A Layer 3 bundle shows flag R (S is Layer 2), and LACP works fine."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. The engineer wants Gi1/0/48 to be a routed point-to-point link to R1. Which interface command must be entered first?`,exhibit:`SW1(config)#interface GigabitEthernet1/0/48
SW1(config-if)#ip address 10.0.0.1 255.255.255.252
                  ^
% Invalid input detected at '^' marker.`,lang:`ios`,options:["`ip routing`","`switchport mode access`","`no switchport`","`switchport nonegotiate`"],answer:2,explain:"Catalyst ports are Layer 2 switchports by default and do not accept an IP address. `no switchport` turns the port into a Layer 3 routed port; `ip routing` is a global command and does not change the port type."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. Why is the Vlan30 SVI up/down, and how is it fixed?`,exhibit:`SW1#show ip interface brief | include Vlan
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
1005 trnet-default                    act/unsup`,lang:`ios`,options:[`Vlan30 is shut down; enter no shutdown on the SVI`,`VLAN 30 does not exist; create it and put at least one up port in it, or allow it on an up trunk`,`IP routing is disabled; enter ip routing in global configuration mode`,`The Vlan30 mask overlaps Vlan10; change the mask`],answer:1,explain:"An SVI's line protocol comes up only when its VLAN exists and at least one port in that VLAN is up and forwarding. VLAN 30 is missing from `show vlan brief`; the status `up` shows the SVI is not shut down."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. Hosts in VLAN 10 and VLAN 20 can ping their own default gateways on DSW1 but cannot ping each other. What is the fix?`,exhibit:`DSW1#show ip interface brief | include Vlan
Vlan10                 10.10.10.1      YES manual up                    up
Vlan20                 10.10.20.1      YES manual up                    up

DSW1#show ip route
Default gateway is not set

Host               Gateway           Last Use    Total Uses  Interface
ICMP redirect cache is empty`,lang:`ios`,options:[`Configure ip default-gateway 10.10.10.1 on DSW1`,`Change the SVIs into trunk ports`,`Add ip helper-address to both SVIs`,`Enable ip routing in global configuration mode`],answer:3,explain:"The `show ip route` output shows a host-mode switch: IP routing is off, so there is no routing table even though both SVIs are up/up. `ip routing` lets DSW1 route between the connected VLAN subnets."}),a({section:`d2-2-1`,prompt:`An engineer configures router-on-a-stick on R1 subinterface Gi0/0/1.20 for VLAN 20, subnet 10.20.0.0/24. Which two commands are required on the subinterface? (Choose two.)`,options:["`encapsulation dot1Q 20`","`switchport mode trunk`","`switchport trunk native vlan 20`","`ip address 10.20.0.1 255.255.255.0`","`ip helper-address 10.20.0.1`"],answer:[0,3],explain:"A router subinterface needs `encapsulation dot1Q <vlan>` to match the tag and an IP address to act as the VLAN's gateway. `switchport` commands belong on the switch side of the trunk."}),i({section:`d2-2-1`,prompt:`Refer to the exhibit. Why is VLAN 30 missing from the last two sections of the output?`,exhibit:`SW2#show interfaces trunk

Port        Mode             Encapsulation  Status        Native vlan
Gi1/0/24    on               802.1q         trunking      1

Port        Vlans allowed on trunk
Gi1/0/24    10,20,30

Port        Vlans allowed and active in management domain
Gi1/0/24    10,20

Port        Vlans in spanning tree forwarding state and not pruned
Gi1/0/24    10,20`,lang:`ios`,options:[`VLAN 30 has not been created on SW2`,`Spanning tree is blocking VLAN 30 on Gi1/0/24`,`The native VLAN must be changed to 30`,`The trunk is still negotiating with DTP`],answer:0,explain:"A VLAN appears under `allowed and active` only if it exists in the local VLAN database. An STP-blocked VLAN would still be listed as active and would disappear only from the last section."}),i({section:`d2-2-2`,prompt:`Refer to the exhibit. An IP phone is connected to Gi1/0/10, and a PC is connected to the phone's switch port. Which statement is true?`,exhibit:`SW1#show running-config interface GigabitEthernet1/0/10
interface GigabitEthernet1/0/10
 switchport access vlan 10
 switchport mode access
 switchport voice vlan 110
 spanning-tree portfast`,lang:`ios`,options:[`The port becomes an 802.1Q trunk that carries every VLAN on the switch`,`The PC must tag its frames with VLAN 10`,`The PC sends untagged frames in VLAN 10, and the phone tags voice frames with VLAN 110`,`The phone sends untagged voice frames in VLAN 10`],answer:2,explain:`The access VLAN carries the PC's untagged data. The switch tells the phone about voice VLAN 110 through CDP or LLDP-MED, and the phone tags its voice traffic with 802.1Q.`}),i({section:`d2-2-2`,prompt:`A new access point needs 25.5 W at the device. Which is the lowest PoE standard that supports it?`,options:[`IEEE 802.3af (PoE)`,`IEEE 802.3at (PoE+)`,`IEEE 802.3bt Type 4`,`IEEE 802.3ad`],answer:1,explain:`PoE+ (802.3at) supplies 30 W at the switch port and guarantees 25.5 W at the device. 802.3af gives only 12.95 W at the device, and 802.3ad is link aggregation, not PoE.`}),i({section:`d2-2-2`,prompt:`Refer to the exhibit. A new AP connected to Gi1/0/12 does not power up. What is the cause?`,exhibit:`SW1#show power inline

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
Gi1/0/13  auto   off        0.0     n/a                 n/a   30.0`,lang:`ios`,options:[`Gi1/0/12 is administratively shut down`,`power inline never is configured on Gi1/0/12`,`The AP requires an 802.3bt Type 4 port`,`Only 10.4 W of PoE budget remains, less than the 30 W a class 4 device needs`],answer:3,explain:"The switch detected a class 4 device but denied power because only 10.4 W of its budget remains. Admin `auto` rules out `power inline never`, which would show Admin `off`."}),i({section:`d2-2-2`,prompt:`A lightweight AP in FlexConnect mode locally switches WLANs mapped to VLANs 20 and 30. The AP's management address is in VLAN 50. How should its switch port be configured?`,options:[`As an 802.1Q trunk with native VLAN 50 and VLANs 20, 30 and 50 allowed`,`As an access port in VLAN 50 only`,`As an access port in VLAN 20 with voice VLAN 30`,`As a trunk with native VLAN 20 and only VLANs 20 and 30 allowed`],answer:0,explain:`With local switching, client frames leave the AP tagged with their VLAN, so the port must trunk VLANs 20 and 30. The AP's untagged management traffic uses the native VLAN, 50.`}),a({section:`d2-2-2`,prompt:`Which two statements about the switch port for a controller-based AP in local mode are true? (Choose two.)`,options:[`It is normally an access port in the AP management VLAN.`,`It must be a trunk carrying every client VLAN.`,`It requires an LACP port channel to the WLC.`,`It must have a voice VLAN for CAPWAP control traffic.`,`Client traffic is tunneled to the WLC inside CAPWAP.`],answer:[0,4],explain:`In local mode, all client traffic travels inside the CAPWAP tunnel to the WLC, so the switch only needs to carry the AP's own management VLAN on an access port.`}),i({section:`d2-2-2`,prompt:`Refer to the exhibit. The hypervisor's standard virtual switch bundles its two uplinks with static link aggregation and does not run LACP. Po5 does not come up. Which change on both members fixes it?`,exhibit:`SW1#show running-config | section GigabitEthernet1/0/2[01]
interface GigabitEthernet1/0/20
 switchport trunk allowed vlan 100,110,120
 switchport mode trunk
 channel-group 5 mode active
interface GigabitEthernet1/0/21
 switchport trunk allowed vlan 100,110,120
 switchport mode trunk
 channel-group 5 mode active`,lang:`ios`,options:["`channel-group 5 mode passive`","`channel-group 5 mode desirable`","`channel-group 5 mode on`","`switchport mode dynamic auto`"],answer:2,explain:"A host that does static aggregation sends no LACPDUs, so the switch must use `mode on` (static EtherChannel). Passive still expects LACP, and desirable is PAgP."}),o({section:`d2-2-2`,prompt:`Drag the recommended port setup onto each edge host.`,pairs:[[`Desktop PC or printer`,`Access port in the user VLAN with PortFast`],[`IP phone with a PC behind it`,`Access VLAN plus a voice VLAN`],[`Controller-based AP in local mode`,`Access port in the AP management VLAN`],[`Hypervisor host running VMs in several VLANs`,`802.1Q trunk, often in a port channel`]],extra:[`Port in DTP dynamic desirable mode`],explain:`End hosts get static access ports with PortFast, phones add a voice VLAN, local-mode APs tunnel client traffic so they need only an access port, and hypervisors need a trunk for their VM VLANs. DTP should be off on edge ports.`}),a({section:`d2-2-2`,prompt:`Which two commands are recommended on an access port that connects a network printer? (Choose two.)`,options:["`switchport mode dynamic desirable`","`switchport mode access`","`channel-group 1 mode on`","`switchport voice vlan 110`","`spanning-tree portfast`"],answer:[1,4],explain:`A static access port stops DTP from negotiating a trunk, and PortFast lets the printer's port forward immediately. A printer needs no voice VLAN or EtherChannel.`}),i({section:`d2-2-3`,prompt:`Refer to the exhibit. The network documentation states that SW1 Gi1/0/1 connects to R1 Gi0/0/0. Which correction should be made?`,exhibit:`SW1#show cdp neighbors GigabitEthernet1/0/1 detail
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

Total cdp entries displayed : 1`,lang:`ios`,options:[`SW1's local interface is Gi1/0/2, not Gi1/0/1`,`R1's interface on this link is Gi0/0/1, not Gi0/0/0`,`R1's management address is 10.1.1.2, not 10.1.1.1`,`The link runs at half duplex, not full duplex`],answer:1,explain:"`Interface` is the local port (Gi1/0/1, which matches) and `Port ID (outgoing port)` is the neighbor's port. R1 sends from Gi0/0/1, so the documentation is wrong about R1's side."}),a({section:`d2-2-3`,prompt:`Refer to the exhibit. Which two statements are confirmed by the output? (Choose two.)`,exhibit:`SW2#show lldp neighbors
Capability codes:
    (R) Router, (B) Bridge, (T) Telephone, (C) DOCSIS Cable Device
    (W) WLAN Access Point, (P) Repeater, (S) Station, (O) Other

Device ID           Local Intf     Hold-time  Capability      Port ID
SW1                 Gi1/0/48       120        B,R             Gi1/0/24
AP-Lobby            Gi1/0/12       120        B,W             Gi0
SEP00A3D1E2F3A4     Gi1/0/5        120        B,T             Port 1

Total entries displayed: 3`,lang:`ios`,options:[`The IP phone is connected to SW2 port Gi1/0/12.`,`AP-Lobby is connected to SW2 port Gi1/0/12.`,`SW2 port Gi1/0/48 connects to SW1 port Gi1/0/24.`,`SW1 is connected to SW2 port Gi1/0/24.`,`SW2 sends LLDP advertisements every 120 seconds.`],answer:[1,2],explain:"`Local Intf` is SW2's port and `Port ID` is the neighbor's port, so AP-Lobby is on Gi1/0/12 and SW1's Gi1/0/24 is on SW2's Gi1/0/48. 120 s is the hold time; the default LLDP timer is 30 s."}),a({section:`d2-2-3`,prompt:"Which three pieces of information about a directly connected Cisco neighbor can an engineer learn from `show cdp neighbors detail`? (Choose three.)",options:[`The neighbor's routing table`,`The neighbor's hostname (device ID)`,`The neighbor's running configuration`,`The neighbor's interface (port ID) on the shared link`,`The neighbor's MAC address table`,`The neighbor's management IP address and platform`],answer:[1,3,5],explain:`CDP advertises identity details: device ID, port ID, addresses, platform, capabilities and software version. It does not carry routing tables, configurations or MAC tables.`}),i({section:`d2-2-3`,prompt:`Which configuration stops CDP advertisements only on R1's internet-facing interface Gi0/0/0?`,options:[`no cdp run in global configuration mode`,`no lldp transmit on Gi0/0/0`,`cdp holdtime 0 on Gi0/0/0`,`no cdp enable on Gi0/0/0`],answer:3,explain:"`no cdp enable` disables CDP on one interface. `no cdp run` turns it off on the whole device, and `no lldp transmit` affects LLDP, not CDP."}),i({section:`d2-2-3`,prompt:`Refer to the exhibit. The documentation shows SW3 Gi1/0/1 connected to SW1 Gi1/0/1, and SW3 Gi1/0/2 connected to SW4 Gi1/0/24. Which statement is correct?`,exhibit:`SW3#show cdp neighbors
Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge
                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone,
                  D - Remote, C - CVTA, M - Two-port Mac Relay

Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID
SW1.example.com  Gig 1/0/2         163             S I    C9300-48P Gig 1/0/1
SW4.example.com  Gig 1/0/1         141             S I    C9200L-24 Gig 1/0/24
R2.example.com   Gig 1/0/48        128           R B S I  ISR4331   Gig 0/0/2

Total cdp entries displayed : 3`,lang:`ios`,options:[`The uplinks are swapped: Gi1/0/1 connects to SW4 Gi1/0/24, and Gi1/0/2 connects to SW1 Gi1/0/1`,`The documentation is correct; CDP lists neighbors in no particular order`,`SW4 is connected to SW3 port Gi1/0/24`,`SW1 is connected to SW3 Gi1/0/1, but SW1's port is Gi1/0/2`],answer:0,explain:`Read each row as local port to neighbor port: SW3 Gi1/0/2 reaches SW1 Gi1/0/1, and SW3 Gi1/0/1 reaches SW4 Gi1/0/24. The two SW3 uplinks are swapped in the documentation.`}),o({section:`d2-2-3`,prompt:`Sort each characteristic under the discovery protocol it describes.`,groups:{CDP:[`Cisco proprietary`,`Default timers 60 s / 180 s`,`Enabled by default on Cisco IOS`],LLDP:[`IEEE 802.1AB standard`,`Default timers 30 s / 120 s`,`Enabled globally with lldp run`]},explain:"CDP is Cisco's protocol, on by default, sending every 60 s with a 180 s hold time. LLDP is the vendor-neutral 802.1AB standard, sending every 30 s with a 120 s hold time, and must usually be enabled with `lldp run`."}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. What does the output indicate?`,exhibit:`R1#ping 10.50.1.10
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.50.1.10, timeout is 2 seconds:
U.U.U
Success rate is 0 percent (0/5)`,lang:`ios`,options:[`The destination replied to every echo request`,`No device replied at all, so every request timed out`,`A router in the path is returning ICMP destination unreachable messages, for example because it has no route`,`The destination is congested and is sending source quench messages`],answer:2,explain:"`U` means an ICMP unreachable came back, so some router could not deliver the packet. The dots in between come from IOS rate-limiting unreachables, not from silent drops."}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. What is the most likely cause of the failed second ping?`,exhibit:`R1#ping 10.2.2.2
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
!!!!!
Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms
R1#ping 10.2.2.2 source Loopback0
Type escape sequence to abort.
Sending 5, 100-byte ICMP Echos to 10.2.2.2, timeout is 2 seconds:
Packet sent with a source address of 192.168.100.1
.....
Success rate is 0 percent (0/5)`,lang:`ios`,options:[`R1's Loopback0 is administratively down`,`R1 has no route to 10.2.2.2`,`An MTU mismatch drops the larger sourced packets`,`The destination router has no return route to 192.168.100.1`],answer:3,explain:`The echoes reach 10.2.2.2 in both tests, but replies to the loopback source 192.168.100.1 never come back, which points to a missing return route. Both pings use 100-byte packets, so MTU is not the issue.`}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. What does the traceroute show?`,exhibit:`R1#traceroute 203.0.113.50 numeric
Type escape sequence to abort.
Tracing the route to 203.0.113.50
VRF info: (vrf in name/id, vrf out name/id)
  1 10.0.12.2 1 msec 1 msec 0 msec
  2 10.0.23.3 1 msec 1 msec 1 msec
  3 10.0.23.2 2 msec 1 msec 2 msec
  4 10.0.23.3 2 msec 2 msec 2 msec
  5 10.0.23.2 3 msec 2 msec 3 msec
  6 10.0.23.3 3 msec 3 msec 3 msec`,lang:`ios`,options:[`An ACL on 10.0.23.3 is blocking the traceroute probes`,`A routing loop exists between R2 (10.0.23.2) and R3 (10.0.23.3)`,`The destination host is powered off`,`R1 has no route to 203.0.113.50`],answer:1,explain:`The hops alternate between 10.0.23.2 and 10.0.23.3, so each router points to the other for 203.0.113.50. Packets bounce until the TTL expires.`}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. The documentation shows the host with MAC address 0050.7966.6803 connected to SW1. Where is the host actually connected?`,exhibit:`SW1#show mac address-table address 0050.7966.6803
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

Total cdp entries displayed : 1`,lang:`ios`,options:[`Behind SW2; check SW2's MAC address table to find its access port`,`Directly on SW1 port Gi1/0/24`,`On SW2 port Gi1/0/48`,`In VLAN 24 on SW1`],answer:0,explain:`SW1 learned the MAC on Gi1/0/24, which CDP shows is the uplink to SW2. The host is somewhere behind SW2; SW2's Gi1/0/48 is just the other end of the uplink.`}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. PC-Sales-03 cannot reach its default gateway 10.10.10.1, the VLAN 10 SVI on DSW1. PC-Sales-01 and PC-Sales-02 work. What is the cause?`,exhibit:`SW1#show interfaces status

Port         Name               Status       Vlan       Duplex  Speed Type
Gi1/0/1      PC-Sales-01        connected    10         a-full a-1000 10/100/1000BaseTX
Gi1/0/2      PC-Sales-02        connected    10         a-full a-1000 10/100/1000BaseTX
Gi1/0/3      PC-Sales-03        connected    1          a-full a-1000 10/100/1000BaseTX
Gi1/0/24     Uplink-DSW1        connected    trunk      a-full a-1000 10/100/1000BaseTX`,lang:`ios`,options:[`Gi1/0/3 has a duplex mismatch`,`Gi1/0/3 is err-disabled`,`Gi1/0/3 is in VLAN 1 instead of VLAN 10`,`The uplink Gi1/0/24 is not trunking`],answer:2,explain:"Gi1/0/3 is connected at full duplex but sits in VLAN 1, so the PC cannot reach the VLAN 10 gateway. `switchport access vlan 10` fixes it; the other PCs prove the trunk works."}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. Users in VLAN 10 report intermittent outages and very high broadcast traffic. Gi1/0/23 and Gi1/0/24 both connect to SW2. What is the most likely cause?`,exhibit:`SW1#show logging | include MACFLAP
*Dec 26 10:41:07.114: %SW_MATM-4-MACFLAP_NOTIF: Host 0050.7966.6810 in vlan 10 is flapping between port Gi1/0/23 and port Gi1/0/24
*Dec 26 10:41:22.530: %SW_MATM-4-MACFLAP_NOTIF: Host 00a3.d1e2.0010 in vlan 10 is flapping between port Gi1/0/24 and port Gi1/0/23`,lang:`ios`,options:[`A duplex mismatch on Gi1/0/23`,`A native VLAN mismatch on the trunk to SW2`,`The DHCP pool for VLAN 10 is exhausted`,`A Layer 2 loop between SW1 and SW2, for example because spanning tree is disabled`],answer:3,explain:`The same MAC addresses are learned alternately on two ports to the same neighbor, and broadcasts are high: classic signs of a bridging loop. Check that STP is running and blocking one of the redundant links.`}),o({section:`d2-2-4`,prompt:`Drag each meaning onto the IOS ping character that reports it.`,pairs:[[`!`,`Echo reply received`],[`.`,`Timed out waiting for a reply`],[`U`,`ICMP destination unreachable received`],[`M`,`Could not fragment (DF bit set)`],[`Q`,`Source quench received`]],explain:"`!` is success and `.` is a timeout with no answer. `U` and `M` mean a router replied with an unreachable or could-not-fragment message, and `Q` is source quench."}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. A packet capture on a PC that cannot reach any remote site shows these frames. What do they indicate?`,exhibit:`No.  Time      Source              Destination        Protocol  Info
1    0.000000  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
2    1.002114  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
3    2.004391  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25
4    3.006820  3c:52:82:1a:2b:3c   ff:ff:ff:ff:ff:ff  ARP       Who has 192.168.10.1? Tell 192.168.10.25`,lang:`text`,options:[`The gateway is replying, but the PC's firewall drops the replies`,`The PC cannot resolve its gateway's MAC address, so the fault is at Layer 2 between the PC and 192.168.10.1`,`The PC's DNS server is unreachable`,`Another host is using the PC's IP address`],answer:1,explain:`The PC repeatedly broadcasts ARP for its gateway and gets no reply, so it cannot send any packet off-subnet. Check the gateway's state, the port's VLAN and the trunk to the gateway.`}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. What does this capture show?`,exhibit:`No.  Time      Source       Destination  Protocol  Info
1    0.000000  10.1.1.50    10.2.2.80    TCP       51544 → 8080 [SYN] Seq=0 Win=64240 Len=0 MSS=1460
2    0.000912  10.2.2.80    10.1.1.50    TCP       8080 → 51544 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0`,lang:`text`,options:[`The server is reachable, but no application is listening on TCP port 8080`,`A firewall is silently dropping the SYN`,`There is no route between the client and the server`,`The three-way handshake completed and the session closed normally`],answer:0,explain:`The server answered the SYN immediately with RST, ACK, so IP connectivity works but the port is closed. A silent drop or a routing failure would produce no reply at all.`}),a({section:`d2-2-4`,prompt:`An engineer suspects that a path cannot carry 1500-byte packets. Which two extended ping options help confirm it? (Choose two.)`,options:[`Increase the timeout to 10 seconds`,`Change the repeat count to 100`,`Set the DF bit in the IP header`,`Change the type of service value`,`Sweep a range of datagram sizes up to 1500 bytes`],answer:[2,4],explain:"With DF set, a router that would need to fragment drops the packet and returns `M`. Sweeping sizes shows the largest size that gets through."}),a({section:`d2-2-4`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   203.0.113.2     YES NVRAM  up                    up
GigabitEthernet0/0/1   10.1.10.1       YES NVRAM  administratively down down
GigabitEthernet0/0/2   10.1.20.1       YES NVRAM  down                  down
Serial0/1/0            10.1.99.1       YES NVRAM  up                    down
Loopback0              192.168.255.1   YES NVRAM  up                    up`,lang:`ios`,options:[`Gi0/0/0 has a Layer 1 problem.`,`Gi0/0/1 needs the no shutdown command.`,`Gi0/0/2 was shut down by an administrator.`,`Serial0/1/0 has a Layer 2 problem such as an encapsulation mismatch.`,`Loopback0 is down.`],answer:[1,3],explain:"Administratively down means `shutdown` is applied. Up/down on a serial link means the physical layer is fine but Layer 2 failed, typically mismatched encapsulation or missing keepalives; Gi0/0/2 down/down is a physical issue."}),i({section:`d2-2-4`,prompt:`Refer to the exhibit. SW5 is a Layer 2 access switch. Admins in 10.99.0.0/24 can SSH to it, but the NOC in 10.50.0.0/24 cannot. The VLAN 99 gateway is 10.99.0.1. What is the fix?`,exhibit:`SW5#show running-config | include ^interface Vlan|ip address|default-gateway
interface Vlan1
 no ip address
interface Vlan99
 ip address 10.99.0.15 255.255.255.0

SW5#show ip interface brief | include Vlan99
Vlan99                 10.99.0.15      YES NVRAM  up                    up`,lang:`ios`,options:["`ip routing`","`ip name-server 10.99.0.1`","`ip default-gateway 10.99.0.1`","`ip helper-address 10.99.0.1`"],answer:2,explain:"A Layer 2 switch is a host on its management VLAN and needs `ip default-gateway` to reply to remote subnets. Local admins work because they are on-link, and no default-gateway line appears in the output."}),i({section:`d2-2-5`,prompt:`Refer to the exhibit. Which priority value was configured on the root bridge for VLAN 10?`,exhibit:`SW2#show spanning-tree vlan 10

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
Gi1/0/24            Root FWD 4         128.24   P2p`,lang:`ios`,options:[`4096`,`24586`,`32768`,`24576`],answer:3,explain:"The bridge priority field is the configured priority plus the sys-id-ext (the VLAN ID). 24586 − 10 = 24576, which is the value set with `root primary` or `priority 24576`."}),i({section:`d2-2-5`,prompt:"Which value is accepted by the command `spanning-tree vlan 20 priority <value>`?",options:[`4095`,`8192`,`10000`,`32769`],answer:1,explain:`The priority occupies 4 bits of the bridge ID because the low 12 bits carry the VLAN ID, so it must be a multiple of 4096 from 0 to 61440. 8192 is 2 × 4096.`}),a({section:`d2-2-5`,prompt:`Refer to the exhibit. Which two statements are true for VLAN 1? (Choose two.)`,exhibit:`VLAN 1 topology (all switches run Rapid PVST+, short path-cost method)
SW1 is the root bridge. All port priorities are default.

Link                              Speed       Port cost
SW1 Gi1/0/1  <-->  SW2 Gi1/0/1    1 Gbps      4
SW1 Gi1/0/2  <-->  SW3 Gi1/0/1    100 Mbps    19
SW2 Gi1/0/2  <-->  SW3 Gi1/0/2    1 Gbps      4`,lang:`text`,options:[`SW3 Gi1/0/1 is the root port because it connects directly to the root bridge.`,`SW3 Gi1/0/2 is the root port.`,`SW1 Gi1/0/2 is an alternate port.`,`SW3 Gi1/0/1 is an alternate port in the discarding state.`,`SW2 Gi1/0/2 is a root port.`],answer:[1,3],explain:`SW3's cost to the root is 19 directly but 4 + 4 = 8 through SW2, so Gi1/0/2 is its root port. On the SW1–SW3 link, the root bridge's port is designated, so SW3 Gi1/0/1 becomes alternate (discarding).`}),a({section:`d2-2-5`,prompt:"Which two statements about `spanning-tree vlan 10 root primary` and `spanning-tree vlan 10 root secondary` are true? (Choose two.)",options:[`root secondary sets the priority to 32768.`,`The running configuration stores the command as spanning-tree vlan 10 root primary.`,`root primary sets the priority to 24576, or to 4096 below the current root's priority if that is already lower.`,`root primary sets the priority to 0 so no other switch can win.`,`root secondary sets the priority to 28672.`],answer:[2,4],explain:"The macros calculate a priority and save it as `spanning-tree vlan 10 priority <n>`: 24576 (or lower if needed) for primary and 28672 for secondary. 32768 is the default."}),o({section:`d2-2-5`,prompt:`Drag each description onto the RSTP port role.`,pairs:[[`Root port`,`Best path toward the root bridge on a non-root switch`],[`Designated port`,`The forwarding port chosen for each segment`],[`Alternate port`,`Discarding backup path to the root through another switch`],[`Backup port`,`Discarding backup for a segment where the same switch is already designated`],[`Disabled port`,`A shut-down port that takes no part in spanning tree`]],explain:`Every non-root switch has one root port and every segment has one designated port. Alternate ports back up the root port, while backup ports back up a designated port on a shared segment.`}),i({section:`d2-2-5`,prompt:`Refer to the exhibit. A user had connected a small managed switch to Gi1/0/8; it has now been removed. errdisable recovery is not configured. How is the port restored?`,exhibit:`SW1#show logging | include BPDU|ERR_DISABLE
*Dec 26 14:02:51.338: %SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on port GigabitEthernet1/0/8 with BPDU Guard enabled. Disabling port.
*Dec 26 14:02:51.339: %PM-4-ERR_DISABLE: bpduguard error detected on Gi1/0/8, putting Gi1/0/8 in err-disable state`,lang:`ios`,options:[`Enter shutdown and then no shutdown on Gi1/0/8`,`Enter no spanning-tree portfast on Gi1/0/8`,`Do nothing; the port recovers automatically once BPDUs stop`,`Enter clear spanning-tree detected-protocols`],answer:0,explain:"BPDU guard err-disables the port, and it stays down until an admin bounces it, unless `errdisable recovery cause bpduguard` is set. Automatic recovery when BPDUs stop describes root guard."}),i({section:`d2-2-5`,prompt:`Refer to the exhibit. What is the state of Gi1/0/20?`,exhibit:`SW1#show logging | include ROOTGUARD
*Dec 26 15:10:04.221: %SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet1/0/20 on VLAN0010.

SW1#show spanning-tree inconsistentports

Name                 Interface                Inconsistency
-------------------- ------------------------ ------------------
VLAN0010             GigabitEthernet1/0/20    Root Inconsistent

Number of inconsistent ports (segments) in the system : 1`,lang:`ios`,options:[`It stopped receiving BPDUs, so loop guard blocked it`,`It is err-disabled and must be bounced manually`,`It received a superior BPDU, so it is blocked for VLAN 10 until those BPDUs stop, then recovers automatically`,`It has become the new root port for VLAN 10`],answer:2,explain:`Root guard puts a port into root-inconsistent (blocking) when a superior BPDU arrives, and unblocks it by itself once the superior BPDUs stop. It does not err-disable the port.`}),a({section:`d2-2-5`,prompt:`Which two statements about PortFast are true? (Choose two.)`,options:[`A PortFast port moves immediately to the forwarding state when the link comes up.`,`PortFast disables spanning tree completely on the port.`,`PortFast is recommended on trunk links between switches.`,`PortFast should be enabled only on ports that connect to end hosts.`,`PortFast drops all BPDUs received on the port.`],answer:[0,3],explain:`PortFast makes an edge port forward at once, so it belongs on host ports only. STP still runs on the port; it keeps sending BPDUs and loses edge status if it receives one.`}),i({section:`d2-2-5`,prompt:`Which feature stops a root or alternate port from becoming designated and forwarding when BPDUs stop arriving because of a unidirectional link?`,options:[`Root guard`,`BPDU guard`,`PortFast`,`Loop guard`],answer:3,explain:`Loop guard places a non-designated port into loop-inconsistent (blocking) if its BPDUs stop, instead of letting it age out and forward. Root guard reacts to superior BPDUs, not missing ones.`}),i({section:`d2-2-5`,prompt:`In RSTP, which port state learns MAC addresses but does not forward user frames?`,options:[`Discarding`,`Learning`,`Listening`,`Blocking`],answer:1,explain:`RSTP has three states: discarding, learning and forwarding. Listening and blocking are 802.1D states; IOS still shows discarding ports as BLK.`}),o({section:`d2-2-5`,prompt:`Drag each spanning tree feature onto the ports where it is normally configured.`,groups:{"Edge ports to end hosts":[`PortFast`,`BPDU guard`],"Designated ports where a superior BPDU must never be accepted":[`Root guard`],"Root and alternate ports on links that could become unidirectional":[`Loop guard`]},explain:`PortFast and BPDU guard protect host ports, root guard protects the root bridge's position on downstream-facing designated ports, and loop guard protects non-designated ports from missing BPDUs.`}),i({section:`d2-2-5`,prompt:`Refer to the exhibit. Which switch becomes the root bridge for VLAN 30?`,exhibit:`Bridge IDs for VLAN 30

Switch   Bridge priority   MAC address
SW1      32798             0011.2233.4455
SW2      28702             00aa.bbcc.0001
SW3      28702             0010.aaaa.0002
SW4      32798             0000.0c12.3456`,lang:`text`,options:[`SW1`,`SW2`,`SW3`,`SW4`],answer:2,explain:`The lowest bridge priority wins first: SW2 and SW3 tie at 28702 (28672 + 30). The lower MAC address breaks the tie, and 0010.aaaa.0002 is lower than 00aa.bbcc.0001; SW4's low MAC does not matter because its priority is higher.`})],[i({section:`d3-3-1`,prompt:`Refer to the exhibit. Which next hop does R1 use to forward a packet to 10.2.2.9?`,exhibit:`R1#show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       E1 - OSPF external type 1, E2 - OSPF external type 2
       * - candidate default

Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 9 subnets, 5 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/0/1
C        10.0.13.0/30 is directly connected, GigabitEthernet0/0/2
L        10.0.13.1/32 is directly connected, GigabitEthernet0/0/2
C        10.0.14.0/30 is directly connected, GigabitEthernet0/0/3
L        10.0.14.1/32 is directly connected, GigabitEthernet0/0/3
O        10.2.0.0/16 [110/3] via 10.0.12.2, 00:14:11, GigabitEthernet0/0/1
S        10.2.2.0/24 [1/0] via 10.0.13.2
D        10.2.2.0/25 [90/3072] via 10.0.14.2, 00:09:02, GigabitEthernet0/0/3
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/29 is directly connected, GigabitEthernet0/0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0/0`,lang:`ios`,options:[`10.0.12.2`,`10.0.13.2`,`10.0.14.2`,`203.0.113.1`],answer:2,explain:`Four routes contain 10.2.2.9 (counting the default), and the router always uses the longest match: 10.2.2.0/25 (10.2.2.0–127) via EIGRP to 10.0.14.2. AD only decides between routes for the same prefix length, so the static /24's lower AD does not matter.`}),i({section:`d3-3-1`,prompt:`Refer to the exhibit. Which next hop does R2 use to forward a packet to 172.16.5.200?`,exhibit:`R2#show ip route | begin Gateway
Gateway of last resort is not set

      172.16.0.0/16 is variably subnetted, 9 subnets, 5 masks
O        172.16.0.0/16 [110/30] via 172.16.100.1, 00:22:10, GigabitEthernet0/0/0
R        172.16.5.0/24 [120/2] via 172.16.100.5, 00:00:14, GigabitEthernet0/0/1
D        172.16.5.128/26 [90/130816] via 172.16.100.9, 00:31:40, GigabitEthernet0/0/2
C        172.16.100.0/30 is directly connected, GigabitEthernet0/0/0
L        172.16.100.2/32 is directly connected, GigabitEthernet0/0/0
C        172.16.100.4/30 is directly connected, GigabitEthernet0/0/1
L        172.16.100.6/32 is directly connected, GigabitEthernet0/0/1
C        172.16.100.8/30 is directly connected, GigabitEthernet0/0/2
L        172.16.100.10/32 is directly connected, GigabitEthernet0/0/2`,lang:`ios`,options:[`172.16.100.1`,`172.16.100.5`,`172.16.100.9`,`None; the packet is dropped`],answer:1,explain:`172.16.5.128/26 covers only .128–.191, so .200 does not match it. The longest prefix that does match is the RIP route 172.16.5.0/24 via 172.16.100.5, which beats the OSPF /16 even though OSPF has the lower AD.`}),i({section:`d3-3-1`,prompt:`Refer to the exhibit. R3 receives a packet destined to 192.168.20.5. What does R3 do with it?`,exhibit:`R3#show ip route | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 5 subnets, 4 masks
C        10.0.23.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.23.2/32 is directly connected, GigabitEthernet0/0/1
O        10.1.0.0/16 [110/2] via 10.0.23.1, 01:02:13, GigabitEthernet0/0/1
C        10.3.0.0/24 is directly connected, GigabitEthernet0/0/0
L        10.3.0.1/32 is directly connected, GigabitEthernet0/0/0
O     192.168.10.0/24 [110/3] via 10.0.23.1, 01:02:13, GigabitEthernet0/0/1`,lang:`ios`,options:[`It forwards the packet to 10.0.23.1 because 10.1.0.0/16 is the closest match`,`It sends an ARP request for 192.168.20.5 out GigabitEthernet0/0/0`,`It forwards the packet to 10.0.23.1 using the route to 192.168.10.0/24`,`It drops the packet and can return an ICMP destination unreachable`],answer:3,explain:`No route contains 192.168.20.5 (192.168.10.0/24 is a different network) and the gateway of last resort is not set, so R3 drops the packet. A route is used only if every bit of its prefix matches the destination.`}),a({section:`d3-3-1`,prompt:`Refer to the exhibit. Which two statements about the route to 10.50.0.0/24 are true? (Choose two.)`,exhibit:`R1#show ip route 10.50.0.0
Routing entry for 10.50.0.0/24
  Known via "ospf 1", distance 110, metric 3, type intra area
  Last update from 10.0.13.2 on GigabitEthernet0/0/2, 00:05:51 ago
  Routing Descriptor Blocks:
  * 10.0.12.2, from 10.255.0.5, 00:05:51 ago, via GigabitEthernet0/0/1
      Route metric is 3, traffic share count is 1
    10.0.13.2, from 10.255.0.5, 00:05:51 ago, via GigabitEthernet0/0/2
      Route metric is 3, traffic share count is 1`,lang:`ios`,options:[`Only 10.0.12.2 is used; 10.0.13.2 is a standby path used if the first fails.`,`Traffic to 10.50.0.0/24 is load-balanced across both next hops.`,`The route has an administrative distance of 110 and an OSPF cost of 3.`,`The route was originated by the router at 10.0.12.2.`,`The metric of 3 means the network is three router hops away.`],answer:[1,2],explain:`Two descriptor blocks with the same metric and traffic share 1 mean OSPF installed equal-cost paths and load-balances across them; the asterisk is not a backup marker. The originator is router ID 10.255.0.5 ("from"), and an OSPF metric is cost, not hop count.`}),o({section:`d3-3-1`,prompt:`Drag each default administrative distance onto the route source that uses it on a Cisco router.`,pairs:[[`Connected interface`,`0`],[`Static route`,`1`],[`eBGP`,`20`],[`EIGRP (internal)`,`90`],[`OSPF`,`110`],[`RIP`,`120`]],extra:[`200`],code:!0,explain:`Lower AD is more trusted: connected 0, static 1, eBGP 20, internal EIGRP 90, OSPF 110, RIP 120. 200 is iBGP, which has no box here.`}),i({section:`d3-3-1`,prompt:`Refer to the exhibit. Which next hop does R1 use for a packet to 2001:db8:acad:12::50?`,exhibit:`R1#show ipv6 route
IPv6 Routing Table - default - 10 entries
Codes: C - Connected, L - Local, S - Static, U - Per-user Static route
       O - OSPF Intra, OI - OSPF Inter, OE1 - OSPF ext 1, OE2 - OSPF ext 2
S   ::/0 [1/0]
     via 2001:DB8:0:FFFF::1
C   2001:DB8:0:12::/64 [0/0]
     via GigabitEthernet0/0/1, directly connected
L   2001:DB8:0:12::1/128 [0/0]
     via GigabitEthernet0/0/1, receive
C   2001:DB8:0:13::/64 [0/0]
     via GigabitEthernet0/0/2, directly connected
L   2001:DB8:0:13::1/128 [0/0]
     via GigabitEthernet0/0/2, receive
C   2001:DB8:0:FFFF::/64 [0/0]
     via GigabitEthernet0/0/0, directly connected
L   2001:DB8:0:FFFF::2/128 [0/0]
     via GigabitEthernet0/0/0, receive
S   2001:DB8:ACAD::/48 [1/0]
     via 2001:DB8:0:12::2
O   2001:DB8:ACAD:12::/64 [110/2]
     via FE80::3, GigabitEthernet0/0/2
L   FF00::/8 [0/0]
     via Null0, receive`,lang:`ios`,options:[`FE80::3 out GigabitEthernet0/0/2`,`2001:DB8:0:12::2`,`2001:DB8:0:FFFF::1`,`None; a link-local next hop cannot be used to forward packets`],answer:0,explain:`The OSPF /64 is a longer match than the static /48 and the default route, so it wins. OSPFv3 normally uses the neighbor's link-local address as next hop, which works because the exit interface is listed with it.`}),a({section:`d3-3-1`,prompt:`Which two statements describe how a Cisco router selects the route it uses to forward a packet? (Choose two.)`,options:[`A higher administrative distance wins because it indicates a more trusted source.`,`A static default route is preferred over a more specific OSPF route because static AD is lower.`,`The router forwards using the longest matching prefix in the routing table, whatever its AD or metric.`,`Metric is compared only between routes learned from the same routing protocol.`,`A lower RIP metric beats a higher OSPF metric for the same prefix.`],answer:[2,3],explain:`Lookup uses longest prefix match first. AD (lower is better) only chooses between sources offering the same prefix and length, and metrics are comparable only inside one protocol, so OSPF (AD 110) beats RIP (AD 120) regardless of metric.`}),i({section:`d3-3-1`,prompt:`Refer to the exhibit. Which statement about the route to 10.9.9.0/24 is true?`,exhibit:`R1#show ip route ospf | begin Gateway
Gateway of last resort is 10.0.12.2 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.0.12.2, 03:41:07, GigabitEthernet0/0/1
      10.0.0.0/8 is variably subnetted, 8 subnets, 3 masks
O        10.9.9.0/24 [110/21] via 10.0.12.2, 03:41:07, GigabitEthernet0/0/1`,lang:`ios`,options:[`It has an administrative distance of 21 and an OSPF cost of 110.`,`It was learned through OSPF with AD 110 and a total cost of 21, via next hop 10.0.12.2.`,`The destination is 21 router hops away through 10.0.12.2.`,`The route expires in 3 hours and 41 minutes unless it is refreshed.`],answer:1,explain:`The brackets read [administrative distance/metric], so [110/21] is OSPF's AD 110 with a cumulative cost of 21. The timer is how long ago the route was learned, not a countdown.`}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. R1 and R2 share the transit subnet 10.0.12.0/29, and R2 already has a route back to R1's LAN. Users on R1's LAN cannot reach 10.20.0.0/24. What is the cause?`,exhibit:`R1#show running-config | include ip route
ip route 10.20.0.0 255.255.255.0 10.0.12.6

R1#show ip route static | include 10.20
S        10.20.0.0/24 [1/0] via 10.0.12.6

R1#show ip arp 10.0.12.6
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  10.0.12.6               0   Incomplete      ARPA

R2#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   10.20.0.1       YES manual up                    up
GigabitEthernet0/0/1   10.0.12.2       YES manual up                    up`,lang:`ios`,options:[`The static route mask must be 255.255.255.248 to match the transit subnet.`,`A static route over Ethernet must use an exit interface instead of a next hop.`,`R2 needs a static route to 10.20.0.0/24 before R1 can use its route.`,`The next hop 10.0.12.6 is not R2's address; the route should point to 10.0.12.2.`],answer:3,explain:`10.0.12.6 is inside the connected /29, so the route installs, but no device owns that address and ARP stays Incomplete. The mask in a static route describes the destination network, not the transit link.`}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. PC1 (10.10.0.10, behind R1) cannot ping PC2 (10.20.0.10, behind R2), but a ping from R1 to 10.20.0.10 succeeds. Which command fixes the problem?`,exhibit:`R1#show ip route static | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 5 subnets, 3 masks
S        10.20.0.0/24 [1/0] via 10.0.12.2

R2#show ip route | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.2/32 is directly connected, GigabitEthernet0/0/1
C        10.20.0.0/24 is directly connected, GigabitEthernet0/0/0
L        10.20.0.1/32 is directly connected, GigabitEthernet0/0/0`,lang:`ios`,options:["`R2(config)#ip route 10.20.0.0 255.255.255.0 10.0.12.1`","`R1(config)#ip route 0.0.0.0 0.0.0.0 10.0.12.2`","`R2(config)#ip route 10.10.0.0 255.255.255.0 10.0.12.1`","`R2(config)#ip route 10.10.0.0 255.255.255.0 10.0.12.2`"],answer:2,explain:`R2 has no route to 10.10.0.0/24, so replies to PC1 are dropped. R1's own ping works because it is sourced from 10.0.12.1, which R2 sees as connected. The return route on R2 must point to R1's address 10.0.12.1.`}),i({section:`d3-3-2`,prompt:`R1 learns its default route from OSPF. The engineer wants a static default route to 198.51.100.1 that is used only if the OSPF default route disappears. Which command meets the requirement?`,options:["`ip route 0.0.0.0 0.0.0.0 198.51.100.1 130`","`ip route 0.0.0.0 0.0.0.0 198.51.100.1`","`ip route 0.0.0.0 0.0.0.0 198.51.100.1 100`","`ip route 0.0.0.0 255.255.255.255 198.51.100.1 130`"],answer:0,explain:`A floating static route needs an AD higher than the primary's, and OSPF is 110, so 130 works. The default AD of 1, or 100, would replace the OSPF route, and the mask 255.255.255.255 creates a host route to 0.0.0.0, not a default route.`}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. Why is the route via 10.0.13.2 not in R1's routing table?`,exhibit:`R1#show running-config | include ip route
ip route 10.40.0.0 255.255.0.0 10.0.12.2
ip route 10.40.0.0 255.255.0.0 10.0.13.2 200

R1#show ip route | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 7 subnets, 4 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/0/1
C        10.0.13.0/30 is directly connected, GigabitEthernet0/0/2
L        10.0.13.1/32 is directly connected, GigabitEthernet0/0/2
C        10.10.0.0/24 is directly connected, GigabitEthernet0/0/0
L        10.10.0.1/32 is directly connected, GigabitEthernet0/0/0
S        10.40.0.0/16 [1/0] via 10.0.12.2`,lang:`ios`,options:[`Static routes cannot be given an administrative distance higher than 150.`,`It is a floating static route; it is installed only if the AD 1 route to 10.40.0.0/16 is removed.`,`The next hop 10.0.13.2 is not on a directly connected subnet.`,`IOS keeps only the first static route configured for a given prefix.`],answer:1,explain:`Both routes are for the same prefix, so the one with the lower AD (1) wins and the AD 200 route waits as a backup. 10.0.13.0/30 is connected, so the backup is valid and will be installed if the primary goes away.`}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. An engineer tries to add a static route to R2's LAN using R2's link-local address. Which command should be used instead?`,exhibit:`R1(config)#ipv6 route 2001:db8:20::/64 fe80::2
% Interface has to be specified for a link-local nexthop`,lang:`ios`,options:["`ipv6 route 2001:db8:20::/64 fe80::2 1`","`ipv6 route 2001:db8:20::/64 fe80::2/64`","`ip route 2001:db8:20::/64 GigabitEthernet0/0/1 fe80::2`","`ipv6 route 2001:db8:20::/64 GigabitEthernet0/0/1 fe80::2`"],answer:3,explain:"The same link-local address can exist on every link, so IOS needs the exit interface to know which link to use: `ipv6 route prefix interface link-local-address`. IPv6 static routes always use the `ipv6 route` command."}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. Hosts on R1's LAN get no router advertisements and cannot reach any IPv6 network beyond R1. R1 itself can ping 2001:db8:0:12::2. What should the engineer do?`,exhibit:`R1#show running-config
!
hostname R1
!
interface GigabitEthernet0/0/0
 description LAN
 ipv6 address 2001:db8:10:1::1/64
!
interface GigabitEthernet0/0/1
 description To R2
 ipv6 address 2001:db8:0:12::1/64
!
ipv6 route ::/0 2001:db8:0:12::2
!
end`,lang:`ios`,options:[`Add the ipv6 enable command to both interfaces.`,`Change the default route to use R2's link-local address as the next hop.`,`Enable IPv6 routing globally with the ipv6 unicast-routing command.`,`Add ipv6 address autoconfig to GigabitEthernet0/0/0.`],answer:2,explain:"Without `ipv6 unicast-routing`, IOS acts as an IPv6 host. It will not forward IPv6 packets or send RAs, though it can still ping its neighbors. Configuring a global address already enables IPv6 on an interface, so `ipv6 enable` changes nothing."}),i({section:`d3-3-2`,prompt:`Refer to the exhibit. Which statement explains the route that R1 is using for 10.30.0.0/24?`,exhibit:`R1#show running-config | include ip route
ip route 10.30.0.0 255.255.255.0 GigabitEthernet0/0/2 10.0.23.2
ip route 10.30.0.0 255.255.255.0 10.0.13.2 10

R1#show ip interface brief | include 0/0/2
GigabitEthernet0/0/2   10.0.23.1       YES manual down                  down

R1#show ip route static | include 10.30
S        10.30.0.0/24 [10/0] via 10.0.13.2`,lang:`ios`,options:[`GigabitEthernet0/0/2 is down, so its static route was withdrawn and the AD 10 floating route was installed.`,`The route via 10.0.13.2 has the lower administrative distance, so it is always preferred.`,`Both static routes are installed and load-balanced; the filter shows only one of them.`,`The primary route returns only after clear ip route * is entered, even when GigabitEthernet0/0/2 comes back up.`],answer:0,explain:`A static route whose exit interface is down is removed from the table. The AD 10 route then has the lowest AD left for that prefix and is installed. When Gi0/0/2 comes back up, the AD 1 route returns on its own.`}),a({section:`d3-3-2`,prompt:"An engineer configures `ip route 0.0.0.0 0.0.0.0 192.0.2.1` on R1. Which two statements are true? (Choose two.)",options:[`It appears with the code S* and sets the gateway of last resort to 192.0.2.1.`,`It has an administrative distance of 0 because it uses a next-hop address.`,`It is used only for packets that match no longer prefix in the routing table.`,`It is preferred over an OSPF route to 10.1.1.0/24 because static AD is lower.`,`OSPF advertises it to neighbors automatically.`],answer:[0,2],explain:"A default route (0.0.0.0/0) is the shortest possible match, so it is used only when nothing more specific matches. It shows as S* with AD 1. OSPF advertises it only if you configure `default-information originate`."}),o({section:`d3-3-2`,prompt:`Drag each command onto the type of static route it creates.`,pairs:[[`Default route`,`ip route 0.0.0.0 0.0.0.0 203.0.113.1`],[`Network route`,`ip route 10.40.0.0 255.255.0.0 10.0.0.2`],[`Host route`,`ip route 10.40.1.9 255.255.255.255 10.0.0.2`],[`Floating static route`,`ip route 10.40.0.0 255.255.0.0 10.0.9.2 130`],[`IPv6 default route`,`ipv6 route ::/0 2001:db8:0:1::1`]],code:!0,explain:"A default route matches everything (/0), a network route points to a subnet, and a host route uses a /32 mask. A floating static route has a trailing AD higher than the primary route's, and `::/0` is the IPv6 default."}),i({section:`d3-3-3`,prompt:"Refer to the exhibit. OSPF was started after all the interfaces were up, and no `router-id` command is configured. Which router ID does R1 use?",exhibit:`R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   192.168.1.1     YES manual up                    up
GigabitEthernet0/0/1   10.0.12.1       YES manual up                    up
Loopback0              10.255.0.1      YES manual up                    up
Loopback1              172.16.0.9      YES manual up                    up

R1#show running-config | section router ospf
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
 network 192.168.1.0 0.0.0.255 area 0`,lang:`ios`,options:[`192.168.1.1`,`172.16.0.9`,`10.255.0.1`,`10.0.12.1`],answer:1,explain:"The order is: the `router-id` command, then the highest IP on an up loopback, then the highest IP on an up physical interface. Loopback1 wins even though no network statement covers it, because the loopback does not have to run OSPF."}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. What must the engineer do so that R1 uses 10.255.0.1 as its OSPF router ID?`,exhibit:`R1(config)#router ospf 1
R1(config-router)#router-id 10.255.0.1
% OSPF: Reload or use "clear ip ospf process" command, for this to take effect
R1(config-router)#end
R1#show ip ospf | include ID
 Routing Process "ospf 1" with ID 172.16.0.9`,lang:`ios`,options:[`Save the configuration with copy running-config startup-config.`,`Shut down Loopback1 so that OSPF selects a new router ID.`,`Configure the router ID under interface Loopback0 instead.`,`Enter clear ip ospf process (or reload) so the new router ID takes effect.`],answer:3,explain:`A running OSPF process keeps its router ID until the process restarts, which is what the message warns. Saving the config or shutting a loopback does not change the active router ID.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. Four routers connect to the same Ethernet VLAN and start OSPF at the same time. Which routers become the DR and BDR?`,exhibit:`Router  Gi0/0/0 OSPF priority  Router ID
R1      1                      10.0.0.1
R2      10                     10.0.0.2
R3      0                      10.0.0.9
R4      1                      10.0.0.4`,lang:`text`,options:[`DR R2, BDR R4`,`DR R3, BDR R2`,`DR R2, BDR R1`,`DR R4, BDR R2`],answer:0,explain:`The highest priority wins (R2, 10). R1 and R4 tie on priority 1, so the higher router ID, R4, becomes BDR. R3 has the highest router ID but priority 0 makes it ineligible.`}),a({section:`d3-3-3`,prompt:`Which two statements about OSPF DR and BDR election on a broadcast segment are true? (Choose two.)`,options:[`When priorities tie, the router with the lowest router ID wins.`,`A router that joins later with a higher priority immediately takes over as DR.`,`A router with interface priority 0 can never become DR or BDR.`,`If the DR fails, the BDR becomes DR and a new BDR is elected.`,`The default OSPF interface priority is 0.`],answer:[2,3],explain:`The election is not preemptive: a new router with a higher priority waits until the DR or BDR fails or OSPF is reset. Ties go to the highest router ID, and the default priority is 1, with 0 meaning never DR or BDR.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. R3 is a DROTHER on VLAN 10. What does the output show?`,exhibit:`R3#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.0.0.1        100   FULL/DR         00:00:35    192.168.10.1    GigabitEthernet0/0/0
10.0.0.2         50   FULL/BDR        00:00:31    192.168.10.2    GigabitEthernet0/0/0
10.0.0.4          1   2WAY/DROTHER    00:00:38    192.168.10.4    GigabitEthernet0/0/0`,lang:`ios`,options:[`R3 and 10.0.0.4 have an MTU mismatch that stops them from reaching Full.`,`10.0.0.4 has hello and dead timers that do not match R3's.`,`Normal operation; DROTHERs stay in 2-Way with each other and go Full only with the DR and BDR.`,`R3 must be set to priority 0 for the adjacency with 10.0.0.4 to complete.`],answer:2,explain:`On a broadcast segment, DROTHERs exchange LSDBs only with the DR and BDR, so 2WAY/DROTHER between two DROTHERs is expected. A timer mismatch would remove the neighbor entirely, and an MTU problem would show EXSTART or EXCHANGE.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. The R1–R2 adjacency never reaches Full. What is the cause?`,exhibit:`R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        1   EXSTART/DR      00:00:36    10.0.12.2       GigabitEthernet0/0/1

R1#show ip interface GigabitEthernet0/0/1 | include MTU
  MTU is 1500 bytes

R2#show ip interface GigabitEthernet0/0/1 | include MTU
  MTU is 1400 bytes`,lang:`ios`,options:[`The routers are configured in different areas.`,`The IP MTU differs on the two ends of the link.`,`The hello and dead timers do not match.`,`Both routers have the same router ID.`],answer:1,explain:"Neighbors stuck in ExStart/Exchange is the classic sign of an IP MTU mismatch, because the DBD packets from the larger-MTU side are rejected. Fix it by matching `ip mtu` (or using `ip ospf mtu-ignore`). An area or timer mismatch would stop the neighbor appearing at all."}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. R1 and R2 are directly connected on Gi0/0/1 but form no OSPF adjacency. What is the cause?`,exhibit:`R1#show ip ospf interface GigabitEthernet0/0/1 | include Timer
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5

R2#show ip ospf interface GigabitEthernet0/0/1 | include Timer
  Timer intervals configured, Hello 5, Dead 20, Wait 20, Retransmit 5

R1#show ip ospf neighbor
R1#`,lang:`ios`,options:[`The routers use different OSPF process IDs.`,`The link MTU does not match, so the neighbors are stuck in ExStart.`,`A hello interval of 5 seconds is below the minimum allowed on Ethernet.`,`The hello and dead intervals do not match, so each router ignores the other's hellos.`],answer:3,explain:`Hello and dead intervals are carried in every hello and must match. Otherwise the hello is discarded and no neighbor entry is created. Process IDs are locally significant, and an MTU problem would leave a neighbor stuck in ExStart rather than an empty table.`}),a({section:`d3-3-3`,prompt:`Which three parameters must match on two directly connected routers for an OSPFv2 adjacency to form on an Ethernet link? (Choose three.)`,options:[`OSPF process ID`,`Area ID`,`Hello and dead intervals`,`Router ID`,`IP subnet and mask on the link`,`Interface priority`],answer:[1,2,4],explain:`Area, subnet/mask and hello/dead timers are checked in every hello. The process ID is local, router IDs must be unique (not equal), and priority only affects the DR/BDR election.`}),a({section:`d3-3-3`,prompt:`Refer to the exhibit. Which three interfaces are enabled for OSPF? (Choose three.)`,exhibit:`R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   10.1.0.1        YES manual up                    up
GigabitEthernet0/0/1   10.1.1.1        YES manual up                    up
GigabitEthernet0/0/2   10.1.2.1        YES manual up                    up
GigabitEthernet0/0/3   10.1.3.1        YES manual up                    up
Loopback0              10.255.255.1    YES manual up                    up
Loopback1              10.255.255.2    YES manual up                    up

R1#show running-config | section router ospf
router ospf 1
 network 10.1.0.0 0.0.1.255 area 0
 network 10.255.255.1 0.0.0.0 area 0`,lang:`ios`,options:[`GigabitEthernet0/0/0`,`GigabitEthernet0/0/1`,`GigabitEthernet0/0/2`,`GigabitEthernet0/0/3`,`Loopback0`,`Loopback1`],answer:[0,1,4],explain:`Wildcard 0.0.1.255 lets the last bit of the third octet vary, so the first statement matches 10.1.0.0–10.1.1.255 (Gi0/0/0 and Gi0/0/1). Wildcard 0.0.0.0 matches exactly 10.255.255.1, which is Loopback0 only.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. R2 connects to R1's Gi0/0/1, and the LAN is on Gi0/0/0. Why is there no OSPF adjacency between R1 and R2?`,exhibit:`R1#show running-config | section router ospf
router ospf 1
 router-id 10.255.0.1
 passive-interface default
 no passive-interface GigabitEthernet0/0/0
 network 10.0.0.0 0.255.255.255 area 0

R1#show ip ospf interface brief
Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0               10.255.0.1/32      1     LOOP  0/0
Gi0/0/1      1     0               10.0.12.1/30       1     DR    0/0
Gi0/0/0      1     0               10.10.0.1/24       1     DR    0/0`,lang:`ios`,options:[`passive-interface default makes Gi0/0/1 passive, so R1 sends no hellos toward R2.`,`Gi0/0/1 is in the wrong area for the link to R2.`,`The network statement wildcard does not include 10.0.12.1.`,`R1 is DR on Gi0/0/1, so it waits for R2 to start the adjacency.`],answer:0,explain:"With `passive-interface default`, every interface is passive unless excluded, and only the LAN was excluded. The fix is `no passive-interface GigabitEthernet0/0/1` (and making Gi0/0/0 passive, as intended). The network statement does cover 10.0.12.1, since Gi0/0/1 appears in area 0."}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. Which interface command, configured on both routers, produces this neighbor state on their Ethernet link?`,exhibit:`R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        0   FULL/  -        00:00:33    10.0.12.2       GigabitEthernet0/0/1`,lang:`ios`,options:["`ip ospf priority 0`","`ip ospf 1 area 0`","`ip ospf network point-to-point`","`ip ospf network broadcast`"],answer:2,explain:`On the point-to-point network type there is no DR/BDR election, so the role shows as a dash. Priority 0 on a broadcast link would still show a role such as FULL/DR or FULL/DROTHER.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. All interfaces use their default bandwidth. Which OSPF cost does R1 install for 10.3.3.0/24?`,exhibit:`R1 Gi0/0/0 ---- Gi0/0/0 R2 Te0/1/0 ---- Te0/1/0 R3 Gi0/0/2 ---- LAN 10.3.3.0/24
   (1 Gbps)                (10 Gbps)                  (1 Gbps)

All three routers:
router ospf 1
 auto-cost reference-bandwidth 10000`,lang:`text`,options:[`3`,`11`,`20`,`21`],answer:3,explain:`Cost = 10000 Mbps / interface bandwidth, so 1 Gbps = 10 and 10 Gbps = 1. Add the outgoing interfaces along the path plus the destination LAN interface: R1 Gi0/0/0 (10) + R2 Te0/1/0 (1) + R3 Gi0/0/2 (10) = 21.`}),i({section:`d3-3-3`,prompt:`Refer to the exhibit. R1 runs IPv6 only and has no IPv4 addresses. OSPFv3 forms no neighbors, and R1 logs that it could not pick a router ID. Which configuration fixes this?`,exhibit:`ipv6 unicast-routing
!
interface GigabitEthernet0/0/1
 ipv6 address 2001:db8:0:12::1/64
 ipv6 ospf 1 area 0
!
ipv6 router ospf 1`,lang:`ios`,options:["`ipv6 router ospf 1\n router-id 2001:db8:0:12::1`","`ipv6 router ospf 1\n router-id 10.255.0.1`","`interface GigabitEthernet0/0/1\n ipv6 enable`","`ipv6 router ospf 1\n network 2001:db8:0:12::/64 area 0`"],answer:1,explain:"The OSPFv3 router ID is still a 32-bit dotted-decimal value. It is normally taken from an IPv4 address, so a router with no IPv4 addresses needs a manual `router-id`. OSPFv3 has no network statements; it is enabled per interface."}),a({section:`d3-3-3`,prompt:`Which two statements about OSPFv3 on Cisco IOS XE are true? (Choose two.)`,options:[`The router ID is a 128-bit value taken from the highest global unicast address.`,`Hellos are sourced from the interface's link-local address.`,`OSPFv3 is enabled with network statements under ipv6 router ospf 1.`,`OSPFv3 routers send hellos to the all-nodes address FF02::1.`,`With the address-family syntax (router ospfv3 1), the interface command is ospfv3 1 ipv6 area 0.`],answer:[1,4],explain:"OSPFv3 uses link-local addresses for hellos and next hops and is enabled per interface, with either `ipv6 ospf 1 area 0` or `ospfv3 1 ipv6 area 0`. The router ID stays 32-bit, and hellos go to FF02::5 (all OSPF routers)."}),o({section:`d3-3-3`,prompt:`Drag each OSPF symptom onto its most likely cause.`,pairs:[[`Neighbor stuck in EXSTART/EXCHANGE`,`IP MTU mismatch`],[`R1 lists R2 only in INIT`,`R2 is not receiving R1's hellos`],[`Two DROTHERs show 2WAY/DROTHER`,`Normal on a broadcast segment`],[`No neighbor; Hello 10 on one side, Hello 5 on the other`,`Timer mismatch`],[`Neighbor shows FULL/  - with priority 0`,`Point-to-point network type`]],extra:[`Duplicate router ID`],explain:`ExStart/Exchange points to MTU. INIT means hellos flow in one direction only, and 2-Way between DROTHERs is expected. Mismatched timers prevent any neighbor entry, and a dash instead of DR/BDR means the point-to-point network type.`}),a({section:`d3-3-3`,prompt:`R3 connects to a shared Ethernet segment on Gi0/0/0. The engineer wants OSPF process 1 to run on Gi0/0/0 in area 0 without a network statement and wants R3 never to become DR or BDR on that segment. Which two commands meet these requirements? (Choose two.)`,options:["`ip ospf priority 255`","`ip ospf 1 area 0`","`ip ospf cost 1`","`ip ospf priority 0`","`passive-interface GigabitEthernet0/0/0`"],answer:[1,3],explain:"`ip ospf 1 area 0` enables OSPF directly on the interface, and priority 0 makes the router ineligible for DR/BDR. Making the interface passive would stop all adjacencies on the segment."}),o({section:`d3-3-3`,prompt:`Drag each description onto the OSPF neighbor state in which it happens.`,pairs:[[`Init`,`Hello received, but this router's ID is not yet listed in it`],[`2-Way`,`Each router sees its own ID in the other's hello; DR/BDR elected`],[`ExStart`,`Master and slave chosen to begin the DBD exchange`],[`Exchange`,`DBD packets summarize each LSDB`],[`Loading`,`LSRs request missing LSAs and LSUs deliver them`],[`Full`,`LSDBs are synchronized`]],explain:`The order is Down → Init → 2-Way (bidirectional, DR/BDR election) → ExStart (master/slave) → Exchange (DBDs) → Loading (LSR/LSU) → Full.`}),i({section:`d3-3-4`,prompt:`Refer to the exhibit. R2 has a higher HSRP priority than R1, but R1 is active. Why?`,exhibit:`R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/1     10   120   Standby 10.1.10.2       local           10.1.10.1`,lang:`ios`,options:[`R2 is not configured to preempt, so it does not take over from the current active router.`,`R1 has the higher interface IP address, which takes precedence over priority.`,`HSRP elects the router with the lowest priority as the active router.`,`R2 is standby because 120 is above the maximum HSRP priority of 100.`],answer:0,explain:`HSRP preemption is off by default, and there is no P next to R2's priority, so R2 stays standby while R1 is healthy. The IP address only breaks a priority tie, and priorities range from 0 to 255 with a default of 100.`}),i({section:`d3-3-4`,prompt:`A host's ARP cache shows 0000.5e00.0114 for its default gateway. Which first hop redundancy protocol and group does this indicate?`,options:[`HSRP version 1, group 14`,`HSRP version 2, group 20`,`VRRP, group 20`,`VRRP, group 14`],answer:2,explain:`VRRP uses 0000.5e00.01XX, where XX is the group in hex: 0x14 = 20. HSRPv1 uses 0000.0c07.acXX and HSRPv2 uses 0000.0c9f.fXXX.`}),i({section:`d3-3-4`,prompt:`Refer to the exhibit. What is the most likely cause of this HSRP state?`,exhibit:`R1#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl20        20   110 P Active  local           unknown         10.1.20.1

R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl20        20   100   Active  local           unknown         10.1.20.1`,lang:`ios`,options:[`R2 is not configured to preempt, so both routers remain active.`,`The routers have different priorities, and HSRP priorities must match.`,`Both routers use the same virtual IP, which creates a duplicate address.`,`The routers are not receiving each other's HSRP hellos on VLAN 20.`],answer:3,explain:`Two active routers with the standby shown as unknown means neither hears the other's hellos (for example a VLAN, trunk or ACL problem between them). Sharing the virtual IP is required, and preemption never causes dual-active.`}),i({section:`d3-3-4`,prompt:`Refer to the exhibit. Which statement is true?`,exhibit:`R1#show vrrp brief
Interface          Grp Pri Time  Own Pre State   Master addr     Group addr
Gi0/0/1            5   100 3609       Y  Backup  10.1.20.3       10.1.20.1`,lang:`ios`,options:[`R1 is a backup; the router at 10.1.20.3 is master and forwards traffic sent to 10.1.20.1.`,`R1 owns the virtual address 10.1.20.1 and has priority 255.`,`Preemption is disabled on R1.`,`R1 becomes master if it misses advertisements for 3609 seconds.`],answer:0,explain:`State Backup with master address 10.1.20.3 means another router forwards for the group. The Own column is blank (not the address owner), Pre is Y (VRRP preempts by default), and Time is the master-down interval in milliseconds.`}),a({section:`d3-3-4`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show standby GigabitEthernet0/0/1
GigabitEthernet0/0/1 - Group 20 (version 2)
  State is Active
    2 state changes, last state change 01:12:44
  Virtual IP address is 10.1.20.1
  Active virtual MAC address is 0000.0c9f.f014 (MAC In Use)
    Local virtual MAC address is 0000.0c9f.f014 (v2 default)
  Hello time 3 sec, hold time 10 sec
    Next hello sent in 1.216 secs
  Preemption enabled
  Active router is local
  Standby router is 10.1.20.3, priority 100 (expires in 9.488 sec)
  Priority 150 (configured 150)
  Group name is "hsrp-Gi0/0/1-20" (default)`,lang:`ios`,options:[`The group uses HSRP version 1.`,`R1 is the active router and forwards traffic sent to 10.1.20.1.`,`The standby router has a higher priority than R1.`,`Hellos are sent every 10 seconds.`,`If R1 fails and later recovers, it takes the active role back.`],answer:[1,4],explain:`R1 is active with priority 150 and preemption enabled, so it reclaims the role from the priority-100 standby after recovering. The output shows version 2 (MAC 0000.0c9f.f014 for group 20), a 3-second hello and a 10-second hold time.`}),o({section:`d3-3-4`,prompt:`Sort each characteristic under the first hop redundancy protocol it describes.`,groups:{HSRP:[`Cisco proprietary`,`Hellos to 224.0.0.2 (v1) or 224.0.0.102 (v2)`,`Preemption disabled by default`,`Active and standby roles`],VRRP:[`IETF standard`,`Advertisements to 224.0.0.18`,`Preemption enabled by default`,`Master and backup roles`]},explain:`HSRP is Cisco's protocol: active/standby roles, preemption off by default, multicast 224.0.0.2 or 224.0.0.102. VRRP is an open standard: master/backup roles, preemption on by default, multicast 224.0.0.18.`})],[i({section:`d4-4-1`,prompt:"Refer to the exhibit. Both users log in to R1 over SSH. netadmin lands at the `R1#` prompt and helpdesk lands at `R1>`. Which statement explains the difference?",exhibit:`R1#show running-config | include username|line vty|login|transport
username netadmin privilege 15 secret 9 $9$mQkT3fVb0aQx1E$Jk2s0PZr8wYv7lUeQ9nM4tB6cX1dR5hA3gF8jK0LpSo
username helpdesk secret 9 $9$Hv2Lq8RtNw4cYe$Pm7Xa1Zs5Dk9Fb3Gj6Qn0Wr2Ty8Uc4Ve1Io7Kl3Sh5Aa
line vty 0 4
 login local
 transport input ssh`,lang:`ios`,options:[`transport input ssh limits every user except the first one to user EXEC mode.`,`helpdesk has the default privilege level 1, while netadmin is configured with privilege 15.`,`helpdesk can reach privileged EXEC mode only by logging in through the console.`,`login local grants privilege 15 only to the first username in the configuration.`],answer:1,explain:"A local user without a `privilege` keyword gets level 1 (user EXEC). `privilege 15` places the user straight into privileged EXEC after login. The transport and login commands treat both users the same."}),a({section:`d4-4-1`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show running-config | include enable
enable secret 9 $9$h4ZpR2tXq9LkmE$u8YbW3cN6vT1sQ0rA5dF7gH2jK9lZxC4vB1nM3pQ6eS
enable password 7 0822455D0A16`,lang:`ios`,options:[`Only the enable secret is accepted at the enable prompt; the enable password is ignored.`,`Either value is accepted at the enable prompt.`,`The type 9 value uses reversible Vigenère encryption.`,`The type 7 value can easily be reversed to recover the plaintext.`,`service password-encryption converts the type 9 secret into type 7.`],answer:[0,3],explain:"When both exist, `enable secret` takes precedence and `enable password` is not used. Type 9 (scrypt) is a one-way hash, while type 7 is weak, reversible obfuscation, which is all `service password-encryption` produces."}),i({section:`d4-4-1`,prompt:`Refer to the exhibit. ISE1 is reachable and has no account named backup. An administrator logs in to R1 over SSH as backup with the correct local password. What happens?`,exhibit:`aaa new-model
aaa authentication login default group tacacs+ local
!
tacacs server ISE1
 address ipv4 192.0.2.30
 key Tac4csK3y!
!
username backup privilege 15 secret 9 $9$Rt6Yw2Qa8Zp4Lm$Xc3Vb7Nm1Kj5Hg9Fd2Sa6Qw0Er4Ty8Ui2Op6As1Df3G`,lang:`ios`,options:[`Login succeeds because the local method is tried after TACACS+ rejects the user.`,`Login succeeds only on the console, because the default list does not apply to vty lines.`,`Login fails; the local method is used only if ISE1 does not respond, not when it rejects the user.`,`Login succeeds after a short delay because TACACS+ returns no answer for unknown users.`],answer:2,explain:"A method list moves to the next method only on an error (server unreachable or not responding). A FAIL (reject) from a reachable server ends the attempt. The `default` list applies to all lines, including vty and console."}),o({section:`d4-4-1`,prompt:`Sort each characteristic under the AAA protocol it describes.`,groups:{"TACACS+":[`TCP 49`,`Encrypts the entire payload`,`Separates authentication and authorization`,`Typical for device administration`],RADIUS:[`UDP 1812 and 1813`,`Encrypts only the password`,`Combines authentication and authorization`,`Typical for network access (802.1X)`]},explain:`TACACS+ (TCP 49) encrypts the whole body and handles AAA separately, which allows per-command authorization for admins. RADIUS (UDP 1812/1813) hides only the password and combines authentication with authorization, which suits network access.`}),a({section:`d4-4-1`,prompt:`R1 already has the hostname R1. Which three configuration items are required before R1 accepts SSH logins with local accounts, using the default RSA key name? (Choose three.)`,options:["`ip domain name example.com`","`service password-encryption`","`crypto key generate rsa modulus 2048`","`ip http secure-server`",`\`username netadmin secret Str0ng!Pass
line vty 0 4
 login local\``,"`transport input telnet`"],answer:[0,2,4],explain:"The default RSA key is named from the hostname and domain name, so both must exist before `crypto key generate rsa` (at least 768 bits for SSHv2). Logins also need a local user with `login local`. Adding `transport input ssh` then blocks Telnet."}),i({section:`d4-4-2`,prompt:"Refer to the exhibit. RSA keys exist and netadmin can SSH to R1. From a laptop, `scp c8000v-universalk9.17.12.04.SPA.bin netadmin@192.0.2.10:bootflash:` fails right after authentication. Which command fixes the problem?",exhibit:`hostname R1
ip domain name example.com
!
aaa new-model
aaa authentication login default local
aaa authorization exec default local
!
username netadmin privilege 15 secret 9 $9$Lp2Wq7Ze4Xc9Vb$Nm5Kj1Hg8Fd3Sa6Qw2Er7Ty4Ui9Op1As5Df8Gh3Jk6L
!
ip ssh version 2
!
line vty 0 4
 transport input ssh`,lang:`ios`,options:["`ip ftp username netadmin`","`ip http secure-server`","`ip ssh version 1`","`ip scp server enable`"],answer:3,explain:"SCP to a router needs SSH, AAA authentication and exec authorization, and a privilege 15 user, all of which are present. It also needs the SCP server to be turned on with `ip scp server enable`, which is off by default."}),i({section:`d4-4-2`,prompt:`An engineer on R1 must pull a new image from the SCP server 192.0.2.50 into bootflash using the account netadmin. Which command does this?`,options:["`copy scp://netadmin@192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin bootflash:`","`copy bootflash: scp://netadmin@192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin`","`copy tftp://192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin bootflash:`","`ip scp server enable`"],answer:0,explain:"`copy source destination`: the SCP URL is the source and bootflash: is the destination. Reversing them uploads the file instead, TFTP has no authentication or encryption, and `ip scp server enable` makes the router a server, not a client."}),i({section:`d4-4-2`,prompt:`Refer to the exhibit. Cisco's download page lists the MD5 hash of this image as 8a77c0e1d29f43b6a5e0c3d7f1b2946e. What should the engineer do?`,exhibit:`R1#verify /md5 bootflash:c8000v-universalk9.17.12.04.SPA.bin
..........................................................................Done!
verify /md5 (bootflash:c8000v-universalk9.17.12.04.SPA.bin) = 3f1c9a0d6b7e42a58c11e0f2d4b9a761`,lang:`ios`,options:[`Configure boot system for the image; the MD5 check matters only for TFTP transfers.`,`Ignore the difference; SCP changes the hash because it encrypts the file in transit.`,`Do not boot the image; copy it again and re-verify, because the file is corrupted or altered.`,`Run verify /md5 again; the first calculation after a copy always differs.`],answer:2,explain:"A hash that does not match the published value means the file on flash is not the file Cisco released. Encryption in transit does not change the stored file, so copy it again and verify before setting `boot system`."}),a({section:`d4-4-2`,prompt:`A new image has been copied to bootflash: and verified on a router running in bundle mode. Which two steps make the router load the new image at the next reload? (Choose two.)`,options:["`verify /md5 bootflash:c8000v-universalk9.17.12.04.SPA.bin`","`boot system bootflash:c8000v-universalk9.17.12.04.SPA.bin`","`config-register 0x2142`","`ip scp server enable`","`copy running-config startup-config`"],answer:[1,4],explain:"`boot system` names the image, and the router reads it from the startup configuration at boot, so the config must be saved. 0x2142 makes the router ignore the startup config, and `verify` only checks the file."}),i({section:`d4-4-2`,prompt:`Why is SCP preferred over TFTP for copying a new IOS XE image to a router across the WAN?`,options:[`SCP uses UDP, which transfers large files faster than TFTP.`,`SCP runs over SSH, so the user is authenticated and the file is encrypted in transit.`,`SCP needs no credentials, which simplifies automation.`,`SCP automatically verifies the image signature and sets the boot variable.`],answer:1,explain:`SCP and SFTP run over SSH (TCP 22), giving authentication, encryption and integrity. TFTP (UDP 69) has no authentication and sends everything in clear text.`}),a({section:`d4-4-3`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.5:51544     192.168.10.21:51544   198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.5:49210     192.168.10.34:49210   198.51.100.80:443     198.51.100.80:443
udp  203.0.113.5:53211     192.168.10.21:53211   192.0.2.53:53         192.0.2.53:53
Total number of translations: 3`,lang:`ios`,options:[`198.51.100.80 is an inside global address.`,`Outside addresses are being translated, because the outside local column is populated.`,`PAT is in use; two inside hosts share the inside global address 203.0.113.5.`,`Host 192.168.10.21 has a static one-to-one translation to 203.0.113.5.`,`192.168.10.34 is an inside local address.`],answer:[2,4],explain:`Inside local is the host's private address, and several hosts share the same inside global address with different ports (PAT). Outside local equals outside global here, so the outside addresses are not translated.`}),i({section:`d4-4-3`,prompt:"Refer to the exhibit. LAN users cannot reach the Internet, and `show ip nat translations` is empty. What is the problem?",exhibit:`interface GigabitEthernet0/0/0
 description To ISP
 ip address 203.0.113.2 255.255.255.248
 ip nat inside
!
interface GigabitEthernet0/0/1
 description To LAN
 ip address 192.168.10.1 255.255.255.0
 ip nat outside
!
ip nat inside source list 1 interface GigabitEthernet0/0/0 overload
!
access-list 1 permit 192.168.10.0 0.0.0.255`,lang:`ios`,options:[`The overload keyword is missing from the NAT command.`,`ACL 1 must be an extended ACL to be used for NAT.`,`The ip nat inside source command must reference the LAN interface instead.`,`The ip nat inside and ip nat outside commands are on the wrong interfaces.`],answer:3,explain:"`ip nat inside source` translates packets arriving on an inside interface. Here the LAN is marked outside and the ISP link inside, so LAN traffic is never translated. Swap the two commands."}),i({section:`d4-4-3`,prompt:`Refer to the exhibit. Two LAN users can browse the Internet, but every other user fails. What fixes the problem?`,exhibit:`R1#show running-config | include ip nat|access-list
 ip nat outside
 ip nat inside
ip nat pool PUBLIC 203.0.113.10 203.0.113.11 netmask 255.255.255.248
ip nat inside source list 1 pool PUBLIC
access-list 1 permit 192.168.10.0 0.0.0.255

R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
---  203.0.113.10          192.168.10.21         ---                   ---
---  203.0.113.11          192.168.10.34         ---                   ---
Total number of translations: 2`,lang:`ios`,options:[`Add the overload keyword to the ip nat inside source list 1 pool PUBLIC command.`,`Change the pool netmask to 255.255.255.0.`,`Replace ACL 1 with an extended ACL that permits TCP 80 and 443.`,`Move ip nat inside to the Internet-facing interface.`],answer:0,explain:"Without `overload`, dynamic NAT maps one inside host to each pool address, so a two-address pool serves only two hosts. `overload` turns on PAT, so many hosts share the pool addresses using different ports."}),i({section:`d4-4-3`,prompt:`Refer to the exhibit. Users on 192.168.10.0/24 cannot reach the Internet, and no translations are created. What is the cause?`,exhibit:`interface GigabitEthernet0/0/0
 ip address 203.0.113.2 255.255.255.248
 ip nat outside
!
interface GigabitEthernet0/0/1
 ip address 192.168.10.1 255.255.255.0
 ip nat inside
!
ip nat inside source list 1 interface GigabitEthernet0/0/0 overload

R1#show access-lists 1
Standard IP access list 1
    10 permit 192.168.1.0, wildcard bits 0.0.0.255`,lang:`ios`,options:[`The overload keyword is missing.`,`ACL 1 permits 192.168.1.0/24, which does not match the LAN 192.168.10.0/24.`,`The NAT command must reference a pool, not an interface.`,`ip nat inside and ip nat outside are reversed.`],answer:1,explain:"The NAT ACL selects which inside sources are translated, and 192.168.1.0 0.0.0.255 never matches 192.168.10.x. Interface PAT with `overload` and the inside/outside roles are correct as shown."}),i({section:`d4-4-3`,prompt:"An internal web server at 192.168.10.50 must be reachable from the Internet at 203.0.113.6. Gi0/0/1 (LAN) is `ip nat inside` and Gi0/0/0 (ISP) is `ip nat outside`. Which command completes the configuration?",options:["`ip nat inside source static 203.0.113.6 192.168.10.50`","`ip nat outside source static 192.168.10.50 203.0.113.6`","`ip nat inside source static 192.168.10.50 203.0.113.6`","`ip nat inside source list 1 interface GigabitEthernet0/0/0 overload`"],answer:2,explain:"Static NAT is `ip nat inside source static inside-local inside-global`, which creates a permanent two-way mapping so outside users can start connections. Dynamic PAT does not allow inbound connections to begin from outside."}),a({section:`d4-4-3`,prompt:`R1 must translate the LAN 192.168.10.0/24 on Gi0/0/1 to the address of its ISP interface Gi0/0/0 using PAT. ACL 1 already permits 192.168.10.0 0.0.0.255. Which three commands are required? (Choose three.)`,options:["`interface GigabitEthernet0/0/1\n ip nat inside`","`interface GigabitEthernet0/0/0\n ip nat inside`","`ip nat pool LAN 192.168.10.1 192.168.10.254 netmask 255.255.255.0`","`interface GigabitEthernet0/0/0\n ip nat outside`","`ip nat outside source list 1 interface GigabitEthernet0/0/0`","`ip nat inside source list 1 interface GigabitEthernet0/0/0 overload`"],answer:[0,3,5],explain:"Mark the LAN as inside and the ISP link as outside, then map the ACL to the outside interface's address with `overload`. Interface PAT needs no pool."}),i({section:`d4-4-4`,prompt:`Refer to the exhibit. External mail servers cannot deliver mail to example.com. What is the cause?`,exhibit:`$ nslookup -type=mx example.com 192.0.2.53
Server:		192.0.2.53
Address:	192.0.2.53#53

example.com	mail exchanger = 10 mail.example.com.

$ nslookup mail.example.com 192.0.2.53
Server:		192.0.2.53
Address:	192.0.2.53#53

** server can't find mail.example.com: NXDOMAIN`,lang:`text`,options:[`The MX record points to mail.example.com, which has no A or AAAA record.`,`An MX preference of 10 is too high; the primary server must use 0.`,`The MX record must contain the mail server's IP address instead of a name.`,`example.com is missing a PTR record, which MX lookups require.`],answer:0,explain:`Senders look up the MX record, then resolve its target name to an address. NXDOMAIN for mail.example.com means that A/AAAA record is missing. An MX must point to a name, and any preference value is valid.`}),i({section:`d4-4-4`,prompt:`Refer to the exhibit. A syslog server shows 192.0.2.81 instead of the name app01.example.com because its reverse lookup fails. Which record must be added?`,exhibit:`$ nslookup app01.example.com
Server:		192.0.2.53
Address:	192.0.2.53#53

Name:	app01.example.com
Address: 192.0.2.81

$ nslookup 192.0.2.81
Server:		192.0.2.53
Address:	192.0.2.53#53

** server can't find 81.2.0.192.in-addr.arpa: NXDOMAIN`,lang:`text`,options:[`An A record for app01.example.com`,`A CNAME record that maps 192.0.2.81 to app01.example.com`,`An NS record for app01.example.com`,`A PTR record for 81.2.0.192.in-addr.arpa that points to app01.example.com`],answer:3,explain:`The forward A record works, but the reverse lookup fails. Reverse lookups use PTR records in the in-addr.arpa zone, with the octets reversed.`}),i({section:`d4-4-4`,prompt:`Refer to the exhibit. The portal has moved to web02 (192.0.2.90). Which change makes portal.example.com reach the new server while web01.example.com still reaches web01?`,exhibit:`; example.com zone (excerpt)
portal   IN  CNAME  web01.example.com.
web01    IN  A      192.0.2.80
web02    IN  A      192.0.2.90`,lang:`text`,options:[`Change web01's A record to 192.0.2.90.`,`Change the portal CNAME so it points to web02.example.com.`,`Add portal IN A 192.0.2.90 alongside the existing CNAME.`,`Add an MX record for portal that points to web02.example.com.`],answer:1,explain:`portal is an alias, so pointing the CNAME at web02 moves only the alias. Editing web01's A record would also move web01, and a name with a CNAME cannot hold any other record. Clients may keep the old answer until the TTL expires.`}),o({section:`d4-4-4`,prompt:`Drag each DNS record type onto what it maps.`,pairs:[[`A`,`Name to IPv4 address`],[`AAAA`,`Name to IPv6 address`],[`CNAME`,`Alias to canonical name`],[`MX`,`Domain to its mail server`],[`NS`,`Zone to its authoritative name server`],[`PTR`,`IP address to name (reverse lookup)`]],explain:`A and AAAA give IPv4 and IPv6 addresses, and a CNAME is an alias for another name. MX names the mail exchangers for a domain, NS names a zone's authoritative servers, and PTR maps an address back to a name.`}),i({section:`d4-4-4`,prompt:`Refer to the exhibit. R1 must resolve names using the company DNS server 192.0.2.53. Which command fixes the problem?`,exhibit:`R1#ping www.example.com
Translating "www.example.com"...domain server (255.255.255.255)
% Unrecognized host or address, or protocol not running.

R1#show running-config | include ip domain|ip name
ip domain name example.com`,lang:`ios`,options:["`ip domain lookup`","`ip dns server`","`ip name-server 192.0.2.53`","`ip domain name example.com`"],answer:2,explain:"Querying 255.255.255.255 shows that lookups are enabled but no name server is configured, so R1 broadcasts. `ip dns server` would make R1 a DNS server, and the domain name is already set."}),o({section:`d4-4-5`,prompt:`Drag each transport onto the VPN protocol that uses it.`,pairs:[[`IKE (ISAKMP)`,`UDP 500`],[`NAT traversal (NAT-T)`,`UDP 4500`],[`ESP`,`IP protocol 50`],[`AH`,`IP protocol 51`],[`GRE`,`IP protocol 47`]],extra:[`TCP 49`],code:!0,explain:`IKE negotiates the SAs on UDP 500 and moves to UDP 4500 when NAT is detected. ESP (IP 50) encrypts, AH (IP 51) authenticates without encryption, and GRE is IP 47. TCP 49 is TACACS+.`}),a({section:`d4-4-5`,prompt:`Which two statements about IPsec transport mode and tunnel mode are true? (Choose two.)`,options:[`Transport mode encrypts the original IP header so that the real source is hidden.`,`Tunnel mode encapsulates the entire original IP packet and adds a new IP header.`,`Tunnel mode can be used only with AH.`,`Site-to-site VPNs between two gateways normally use tunnel mode.`,`Transport mode is required whenever traffic crosses the Internet.`],answer:[1,3],explain:`Tunnel mode wraps the whole original packet behind a new outer header, which is what gateway-to-gateway VPNs need. Transport mode keeps the original IP header and protects only the payload. It is used host to host or with GRE over IPsec.`}),a({section:`d4-4-5`,prompt:`Two sites need an encrypted VPN across the Internet that also runs OSPF between the site routers. The engineer chooses GRE over IPsec. Which two statements explain this choice? (Choose two.)`,options:[`GRE provides strong encryption, so IPsec is optional.`,`GRE can carry multicast, so OSPF hellos can run across the tunnel.`,`A crypto-map (policy-based) IPsec tunnel carries OSPF multicast hellos without GRE.`,`IPsec encrypts the GRE packets, adding the confidentiality that GRE lacks.`,`GRE over IPsec is used only for remote-access clients.`],answer:[1,3],explain:`GRE carries multicast and routing protocols but has no encryption. Policy-based IPsec protects only unicast traffic that matches its ACL. Combining them gives a routable, encrypted site-to-site tunnel.`}),i({section:`d4-4-5`,prompt:`Refer to the exhibit. The Site A router sits behind a NAT device. IKE negotiation starts, but the site-to-site tunnel never passes traffic. Which change on the Site B firewall fixes this?`,exhibit:`Site B firewall log (inbound from 203.0.113.10 to 198.51.100.2)
permit udp 203.0.113.10:500  -> 198.51.100.2:500
deny   udp 203.0.113.10:4500 -> 198.51.100.2:4500
deny   udp 203.0.113.10:4500 -> 198.51.100.2:4500`,lang:`text`,options:[`Permit IP protocol 50 (ESP), which the peers still send natively.`,`Permit TCP 500 instead of UDP 500.`,`Have the peers use AH instead of ESP so the traffic passes through NAT.`,`Permit UDP 4500, which IKE and ESP move to when NAT is detected.`],answer:3,explain:`When NAT is detected, NAT-T moves IKE to UDP 4500 and wraps ESP in UDP 4500 too, so that port must be allowed. AH cannot cross NAT because it authenticates the IP header that NAT changes.`}),i({section:`d4-4-6`,prompt:`Refer to the exhibit. ACL 110 is applied inbound on R1's LAN interface. Host 192.168.10.25 pings 192.0.2.80. What happens to the echo request?`,exhibit:`R1#show access-lists 110
Extended IP access list 110
    10 deny tcp 192.168.10.0 0.0.0.255 any eq telnet (12 matches)
    20 permit tcp 192.168.10.0 0.0.0.255 host 192.0.2.80 eq 443 (1543 matches)
    30 deny ip 192.168.10.0 0.0.0.255 192.0.2.0 0.0.0.255 (87 matches)
    40 permit icmp any any (41 matches)`,lang:`ios`,options:[`Permitted by sequence 40, which allows ICMP from any source`,`Denied by sequence 30, the first entry that matches`,`Permitted by sequence 20, which matches host 192.0.2.80`,`Denied by the implicit deny at the end of the ACL`],answer:1,explain:`ACLs are processed top-down and stop at the first match. ICMP is not TCP, so 10 and 20 do not match, but 30 matches all IP from the subnet to 192.0.2.0/24 and denies it before 40 is reached.`}),i({section:`d4-4-6`,prompt:"Refer to the exhibit. Sales users must not reach the server LAN but must still reach everything else. The engineer uses standard ACL 10: `access-list 10 deny 10.1.1.0 0.0.0.255` and `access-list 10 permit any`. Where should it be applied?",exhibit:`[Sales 10.1.1.0/24]--Gi0/0/0 R1 Gi0/0/1----Gi0/0/1 R2 Gi0/0/0--[Servers 10.2.2.0/24]
                                                 R2 Gi0/0/2--[Internet edge]`,lang:`text`,options:[`Outbound on R2 Gi0/0/0, toward the server LAN`,`Inbound on R1 Gi0/0/0, the Sales LAN interface`,`Inbound on R2 Gi0/0/1, from R1`,`Outbound on R1 Gi0/0/1, toward R2`],answer:0,explain:`A standard ACL matches only the source, so it goes as close to the destination as possible. Any of the other placements would also block Sales from the Internet edge.`}),i({section:`d4-4-6`,prompt:`Refer to the exhibit. SSH must also be allowed from host 10.20.5.15 without removing or retyping any existing entries. Which configuration achieves this?`,exhibit:`R1#show access-lists MGMT-IN
Extended IP access list MGMT-IN
    10 permit tcp 10.10.99.0 0.0.0.255 any eq 22 (214 matches)
    20 deny tcp any any eq 22 (37 matches)
    30 permit ip any any (98112 matches)`,lang:`ios`,options:["`access-list MGMT-IN permit tcp host 10.20.5.15 any eq 22`","`ip access-list extended MGMT-IN\n permit tcp host 10.20.5.15 any eq 22`","`ip access-list extended MGMT-IN\n 25 permit tcp host 10.20.5.15 any eq 22`","`ip access-list extended MGMT-IN\n 15 permit tcp host 10.20.5.15 any eq 22`"],answer:3,explain:`Named ACLs let you insert an entry by sequence number, and 15 places the permit before the deny at 20. An entry without a number is appended as 40, and 25 also lands after the deny, so neither would ever match.`}),i({section:`d4-4-6`,prompt:`Refer to the exhibit. After the ACL was applied, all traffic arriving on Gi0/0/1 stopped and the OSPF neighbor on that interface went down. What should the engineer do?`,exhibit:`ip access-list extended BLOCK-TELNET
 10 deny tcp any any eq telnet
!
interface GigabitEthernet0/0/1
 ip access-group BLOCK-TELNET in`,lang:`ios`,options:[`Match UDP instead, because Telnet runs over UDP and the TCP entry matches everything.`,`Apply the ACL outbound, because inbound ACLs filter all traffic.`,`Add 20 permit ip any any, because every ACL ends with an implicit deny.`,`Add a remark for OSPF, because named ACLs block routing protocols unless they are listed.`],answer:2,explain:"Every ACL ends with an invisible `deny any`, so an ACL with only deny entries blocks everything, including OSPF hellos. Add a permit after the deny."}),i({section:`d4-4-6`,prompt:`Refer to the exhibit. Which management connection to R1 succeeds?`,exhibit:`access-list 15 permit 10.10.99.0 0.0.0.255
!
line vty 0 4
 access-class 15 in
 transport input ssh
 login local`,lang:`ios`,options:[`SSH from 10.10.99.40`,`Telnet from 10.10.99.40`,`SSH from 10.10.98.20`,`Telnet from 10.10.98.20`],answer:0,explain:"`access-class 15 in` allows vty sessions only from 10.10.99.0/24 (everything else hits the implicit deny), and `transport input ssh` blocks Telnet from any source."}),a({section:`d4-4-6`,prompt:`Which two statements about IPv4 ACLs on Cisco IOS are true? (Choose two.)`,options:[`Standard ACLs match on the destination IPv4 address.`,`Standard numbered ACLs use the ranges 1–99 and 1300–1999.`,`An ACL that contains only deny entries permits all other traffic.`,`Extended numbered ACLs use the ranges 100–199 and 1300–1999.`,`Extended ACLs can match source, destination, protocol and port.`],answer:[1,4],explain:`Standard ACLs (1–99, 1300–1999) match only the source address. Extended ACLs (100–199, 2000–2699) add destination, protocol and ports. The implicit deny means a deny-only ACL blocks everything.`}),o({section:`d4-4-6`,prompt:`Drag each address range onto the ACL entry that matches it.`,pairs:[[`access-list 10 permit 10.1.1.0 0.0.0.255`,`10.1.1.0 to 10.1.1.255`],[`access-list 10 permit 10.1.0.0 0.0.3.255`,`10.1.0.0 to 10.1.3.255`],[`access-list 10 permit 10.1.1.0 0.0.0.15`,`10.1.1.0 to 10.1.1.15`],[`access-list 10 permit host 10.1.1.10`,`Only 10.1.1.10`],[`access-list 10 permit any`,`Every IPv4 address`]],extra:[`10.1.1.0 to 10.1.1.127`],code:!0,explain:"A wildcard 0 bit must match and a 1 bit is ignored: 0.0.0.255 spans a /24, 0.0.3.255 spans four /24s (a /22), and 0.0.0.15 spans 16 addresses. `host` equals wildcard 0.0.0.0 and `any` equals 255.255.255.255."}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. The DHCP server is reached through SW1's uplink Gi1/0/24. After DHCP snooping was enabled, clients on VLAN 10 no longer get addresses. What is the cause?`,exhibit:`SW1#show ip dhcp snooping
Switch DHCP snooping is enabled
DHCP snooping is configured on following VLANs:
10
DHCP snooping is operational on following VLANs:
10
DHCP snooping is configured on the following L3 Interfaces:

Insertion of option 82 is enabled
   circuit-id default format: vlan-mod-port
   remote-id: 00a7.42c1.9e00 (MAC)
Option 82 on untrusted port is not allowed
Verification of hwaddr field is enabled
Verification of giaddr field is enabled
DHCP snooping trust/rate is configured on the following Interfaces:

Interface                  Trusted    Allow option    Rate limit (pps)
-----------------------    -------    ------------    ----------------`,lang:`ios`,options:[`DHCP snooping is not enabled for VLAN 10.`,`No interface is trusted, so SW1 drops the server's replies arriving on Gi1/0/24.`,`The access ports must be trusted so that clients can send DHCPDISCOVER messages.`,`The rate limit on the uplink is too low for the number of clients.`],answer:1,explain:"Every port is untrusted by default, and DHCPOFFER/ACK messages arriving on an untrusted port are dropped. Configure `ip dhcp snooping trust` on Gi1/0/24 and leave the access ports untrusted."}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. SW1 is a Layer 2 access switch with DHCP snooping enabled on VLAN 10 and its uplink trusted. The DHCP server is router R1 on the same VLAN, with no relay agent. Clients get no address, and R1 shows this debug output. What is the fix?`,exhibit:`R1#debug ip dhcp server packet
DHCPD: inconsistent relay information.
DHCPD: relay information option exists, but giaddr is zero`,lang:`ios`,options:[`Trust all access ports on SW1.`,`Configure ip helper-address on SW1's access ports.`,`Disable dynamic ARP inspection on VLAN 10.`,`On SW1, stop inserting Option 82 with no ip dhcp snooping information option.`],answer:3,explain:"By default, snooping inserts Option 82 but leaves giaddr at 0, and an IOS DHCP server drops such requests. Disable insertion on the switch, or configure R1 to accept them with `ip dhcp relay information trust-all`."}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. Dynamic ARP inspection was enabled on VLAN 20. A server with the static address 10.1.20.50 on Gi1/0/5 lost connectivity, while DHCP clients still work. Why?`,exhibit:`%SW_DAI-4-DHCP_SNOOPING_DENY: 1 Invalid ARPs (Req) on Gi1/0/5, vlan 20.([0050.56ab.1234/10.1.20.50/0000.0000.0000/10.1.20.1/10:42:17 UTC Mon Dec 21 2026])

SW1#show ip dhcp snooping binding vlan 20
MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
00:50:56:AB:22:10   10.1.20.101      84213       dhcp-snooping   20    GigabitEthernet1/0/3
Total number of bindings: 1`,lang:`ios`,options:[`DAI checks ARP against the DHCP snooping binding table, which has no entry for the static host.`,`The server exceeded the default ARP rate limit on an untrusted port.`,`The server's ARP request is invalid because its target MAC address is all zeros.`,`DHCP snooping is disabled on VLAN 20, so DAI drops every ARP message.`],answer:0,explain:"DAI validates the sender IP/MAC in ARP against the snooping bindings, and a static host never creates one. Permit it with an ARP ACL (`ip arp inspection filter`). A rate-limit violation would err-disable the port with a different message."}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. How should the engineer restore service on Gi1/0/7?`,exhibit:`SW1#show port-security interface GigabitEthernet1/0/7
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Aging Time                 : 0 mins
Aging Type                 : Absolute
SecureStatic Address Aging : Disabled
Maximum MAC Addresses      : 1
Total MAC Addresses        : 1
Configured MAC Addresses   : 0
Sticky MAC Addresses       : 1
Last Source Address:Vlan   : 0050.56aa.7c21:10
Security Violation Count   : 1`,lang:`ios`,options:[`Wait for the aging time to expire; the port then recovers on its own.`,`Change the violation mode to restrict; the port comes back up immediately.`,`Remove the unauthorized device, then enter shutdown and no shutdown on Gi1/0/7.`,`Enter clear port-security sticky; the port then returns to up/up automatically.`],answer:2,explain:"Shutdown mode err-disabled the port (Secure-shutdown). It stays down until `shutdown` / `no shutdown`, or until `errdisable recovery cause psecure-violation` is configured. Remove the offending device first, or the port shuts again."}),a({section:`d4-4-7`,prompt:`Which two statements about port security violation modes are true? (Choose two.)`,options:[`Protect drops frames from unknown MACs but does not log or increment the violation counter.`,`Restrict err-disables the port after three violations.`,`Protect err-disables the port and sends an SNMP trap.`,`Shutdown is not the default violation mode.`,`Restrict drops frames from unknown MACs, sends a syslog message and increments the violation counter.`],answer:[0,4],explain:`Protect drops silently, restrict drops with a log and a counter increase, and shutdown (the default) err-disables the port. Neither protect nor restrict ever disables the port.`}),o({section:`d4-4-7`,prompt:`Drag each threat onto the Layer 2 security feature that mitigates it.`,pairs:[[`DHCP snooping`,`Rogue DHCP server`],[`Dynamic ARP inspection`,`ARP spoofing`],[`Storm control`,`Broadcast flood`],[`RA guard`,`Rogue IPv6 router advertisements`],[`Port security`,`Unauthorized MAC addresses`]],explain:`Snooping drops server messages on untrusted ports, DAI drops ARP that does not match the bindings, and storm control limits broadcast/multicast/unicast floods. RA guard drops RAs from host ports, and port security limits which MAC addresses a port accepts.`}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. What happens when broadcast traffic on Gi1/0/10 reaches 6 percent of the link bandwidth?`,exhibit:`interface GigabitEthernet1/0/10
 switchport mode access
 switchport access vlan 30
 storm-control broadcast level 5.00 3.00
 storm-control action shutdown`,lang:`ios`,options:[`Broadcasts above 5 percent are dropped, and forwarding resumes when traffic falls below 3 percent.`,`The port is error-disabled because broadcast traffic rose above the 5 percent threshold.`,`The switch only sends an SNMP trap; no traffic is dropped.`,`Broadcast traffic is rate-limited to 3 percent of the link bandwidth.`],answer:1,explain:"5.00 is the rising threshold and 3.00 the falling threshold. With `storm-control action shutdown`, crossing the rising threshold err-disables the port. Dropping above 5% and resuming below 3% is the default filtering behavior, which applies only without the shutdown action."}),i({section:`d4-4-7`,prompt:`Refer to the exhibit. Ports Gi1/0/1–24 connect only to end hosts. Rogue router advertisements from a host on Gi1/0/12 still reach other hosts. What should be changed?`,exhibit:`ipv6 nd raguard policy EDGE
 device-role router
!
interface range GigabitEthernet1/0/1 - 24
 ipv6 nd raguard attach-policy EDGE`,lang:`ios`,options:[`Attach the policy to the uplink instead of the access ports.`,`Enable DHCP snooping on the host VLAN.`,`Configure port security with a maximum of one MAC address.`,`Change the policy to device-role host so RAs arriving on these ports are dropped.`],answer:3,explain:"RA guard drops RAs only on ports whose policy role is host, and `device-role router` permits them. Host is the default role, so removing that line also works. DHCP snooping and port security do not inspect RAs."})],[i({section:`d5-5-1`,prompt:`Which statement best describes how agentic AI differs from a generative AI chat assistant in network operations?`,options:[`Agentic AI only produces text answers and never interacts with devices or systems.`,`Agentic AI is a larger language model trained only on network data.`,`Agentic AI pursues a goal by planning steps, calling tools, observing the results and iterating.`,`Agentic AI replaces the language model with fixed, pre-written scripts.`],answer:2,explain:`Generative AI answers a prompt with content. An agent wraps a model in a loop: plan, act through tools (APIs, MCP servers, CLI), observe the results, and repeat until the goal is met or a human must decide.`}),i({section:`d5-5-1`,prompt:`Refer to the exhibit. Which statement about this AI agent run is true?`,exhibit:`Goal: Find why users in VLAN 40 cannot reach their gateway 10.40.0.1
[plan]    Check the SVI status on DSW1
[tool]    mcp.netops.run_show(device="DSW1", command="show ip interface brief | include Vlan40")
[result]  Vlan40   10.40.0.1   YES NVRAM  administratively down  down
[plan]    The SVI is shut down. Propose a change.
[propose] interface Vlan40 / no shutdown
[status]  Waiting for approval from the on-call engineer (change CHG-20417)`,lang:`text`,options:[`The agent gathered evidence through an MCP tool and is pausing for human approval before changing anything.`,`The agent has already applied no shutdown to Vlan40.`,`The agent used an SNMP Set to read the interface status.`,`MCP is the language model that produced the plan.`],answer:0,explain:`The Model Context Protocol (MCP) exposes tools, here a read-only show command, that the model can call. The run stops at a proposal awaiting approval, which is the human-in-the-loop guardrail for changes.`}),a({section:`d5-5-1`,prompt:`A team lets an AI agent troubleshoot production routers. Which three practices are appropriate guardrails? (Choose three.)`,options:[`Give the agent a read-only account that can run only show commands.`,`Rely on a system prompt that tells the agent never to change the configuration.`,`Require a human to approve any configuration change the agent proposes.`,`Give the agent privilege 15 on all devices so it can fix issues faster.`,`Roll out approved changes to a small pilot group first, with a tested rollback plan.`,`Let the agent follow instructions it finds in ticket text and syslog messages.`],answer:[0,2,4],explain:`Least privilege, human approval and staged rollout with rollback limit the damage from a wrong action. A system prompt is guidance, not enforcement. Text inside tickets or logs is untrusted data that can carry prompt injection.`}),i({section:`d5-5-1`,prompt:`Refer to the exhibit. What should the engineer do with the AI assistant's recommendation?`,exhibit:`SW1#show running-config interface GigabitEthernet1/0/48
interface GigabitEthernet1/0/48
 description Uplink to DSW1
 switchport trunk allowed vlan 10,20
 switchport mode trunk

AI assistant: "VLAN 30 users cannot reach DSW1 because VLAN 30 is not
allowed on the uplink. Apply this to Gi1/0/48:
  switchport trunk allowed vlan 30"`,lang:`ios`,options:[`Apply it as written; it adds VLAN 30 to the existing allowed list.`,`Reject it; a trunk that carries VLANs 10 and 20 cannot also carry VLAN 30.`,`Apply it, then add no switchport mode trunk so VLAN 30 becomes the access VLAN.`,`Change it to switchport trunk allowed vlan add 30; as written it replaces the list and drops VLANs 10 and 20.`],answer:3,explain:"`switchport trunk allowed vlan 30` overwrites the list, which would cut off VLANs 10 and 20. The diagnosis is right but the command is not, so verify AI output against the running config before applying it."}),i({section:`d5-5-1`,prompt:`Refer to the exhibit. How should the engineer evaluate the AI assistant's recommendation?`,exhibit:`DSW2#show spanning-tree vlan 10 | begin Interface
Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/1             Root FWD 4         128.1    P2p
Gi1/0/2             Altn BLK 4         128.2    P2p

AI assistant: "Gi1/0/2 is blocking traffic for VLAN 10. To restore full
bandwidth, run: no spanning-tree vlan 10"`,lang:`ios`,options:[`Apply it; an alternate port in the BLK state indicates a fault that must be cleared.`,`Reject it; Gi1/0/2 is a normal alternate port, and disabling STP for VLAN 10 risks a Layer 2 loop.`,`Apply it only on the root bridge, where disabling STP is always safe.`,`Reject it and shut down Gi1/0/1 instead so that Gi1/0/2 can forward.`],answer:1,explain:`An alternate port discarding on a redundant link is STP working correctly. Turning STP off for the VLAN removes loop prevention and can cause a broadcast storm. Use EtherChannel to get the bandwidth of both links.`}),i({section:`d5-5-2`,prompt:`Refer to the exhibit. Which prompt is the best one to send to a generative AI system to troubleshoot an interface problem?`,exhibit:`Prompt A: Why is my network slow? Fix it.

Prompt B: You are a network engineer. Here is the full running-config of
EDGE1, including the enable secret and SNMP community, so you have
everything. Tell me what is wrong.

Prompt C: You are a senior Cisco IOS XE engineer. Platform: Catalyst 9300,
release 17.9. Using only the masked show interfaces and show logging output
below, identify the most likely cause of input errors on Gi1/0/12. Do not
suggest changes to other interfaces. Return the cause, the evidence lines
you used, and one recommended command.

Prompt D: Act as an expert. Write a complete configuration for a new
campus network using best practices.`,lang:`text`,options:[`Prompt A`,`Prompt B`,`Prompt C`,`Prompt D`],answer:2,explain:`Prompt C has a persona, platform and release, evidence, a clear scope and a defined output, and its data is masked. B leaks secrets, while A and D are too vague to give a checkable answer.`}),i({section:`d5-5-2`,prompt:`An engineer wants help with an ACL and plans to paste a router's running configuration into a public generative AI service. Company policy classifies device configurations as confidential. What should the engineer do first?`,options:[`Paste the full configuration so the AI has complete context.`,`Ask the AI service, in the prompt, to keep the data confidential.`,`Remove only the hostname, then paste the rest of the configuration.`,`Follow the classification policy: use an approved AI service, or remove and mask secrets, keys and addresses first.`],answer:3,explain:`Data classification decides what may leave the company. Secrets, community strings, keys and identifying addresses must be removed or masked, or an approved internal service used. A request inside the prompt does not protect the data.`}),i({section:`d5-5-2`,prompt:`A Python script will parse an AI system's answer about errors on every interface and store the results in a database. Which prompt instruction best supports this?`,options:[`Return only a JSON array of objects with the keys interface, input_errors and likely_cause.`,`Explain your reasoning in detail, using headings and bullet points.`,`Answer in a friendly tone, as if you were talking to a junior engineer.`,`Summarize the findings in one paragraph of plain text.`],answer:0,explain:`A script needs a predictable, machine-readable output format. JSON with named fields can be parsed directly, while prose or Markdown would need fragile text parsing.`}),o({section:`d5-5-2`,prompt:`Drag each prompt fragment onto the prompt component it represents.`,pairs:[[`Persona`,`You are a senior network engineer for Catalyst 9300 switches.`],[`Instructions`,`Using only the output below, find why Gi1/0/3 is err-disabled.`],[`Output format`,`Return JSON with the keys interface, cause and fix.`],[`Data classification`,`Internal data: passwords and public IP addresses are masked.`]],explain:`The persona sets the expertise and viewpoint, and the instructions give the task, evidence and scope. The output format defines the shape of the answer, and data classification states how sensitive the input is and what was masked.`}),o({section:`d5-5-3`,prompt:`Drag each scenario onto the network management approach it describes.`,pairs:[[`Device-based`,`An engineer connects to each switch over SSH and types CLI commands`],[`Cloud-based`,`Branch devices are managed from a vendor-hosted dashboard over the Internet`],[`Controller-based`,`An on-premises controller such as Catalyst Center pushes policy to campus devices`],[`Automation-based`,`An Ansible playbook pushes the same change to 200 routers`],[`Infrastructure as code`,`Desired configs live in Git, are peer-reviewed, and a pipeline applies them`]],explain:`Device-based means box by box. Cloud-based uses a vendor-hosted dashboard (for example Meraki), and controller-based uses a central controller with southbound APIs. Automation-based runs scripts or playbooks, and infrastructure as code adds version control, review and pipelines.`}),i({section:`d5-5-3`,prompt:`Which characteristic is specific to an infrastructure as code approach to network management?`,options:[`Each device is configured individually through its own CLI or web GUI.`,`The desired network state is stored as version-controlled files that are reviewed and applied automatically.`,`A vendor cloud dashboard stores the configuration, and no local copy is kept.`,`SNMP traps are used to push configuration changes to devices.`],answer:1,explain:`IaC treats the network definition like software: declared in files, kept in version control, peer-reviewed and deployed by tooling, which also makes drift visible. Traps are notifications from devices and do not configure anything.`}),a({section:`d5-5-3`,prompt:`Which two statements describe controller-based network management? (Choose two.)`,options:[`Every device must still be configured one at a time through its CLI.`,`The controller configures devices through southbound interfaces such as NETCONF or SSH.`,`All managed devices must be hosted in a public cloud.`,`Applications and scripts can request changes through the controller's northbound API.`,`The controller removes the need for an operating system on the managed devices.`],answer:[1,3],explain:`A controller is a central point of policy: it talks down to devices through southbound protocols and up to apps through a northbound API. The devices still run their own OS and can sit on premises.`}),a({section:`d5-5-4`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`R1#show running-config | include snmp-server
snmp-server community Publ1cRO RO 10
snmp-server group NMS-GRP v3 priv
snmp-server user nmsuser NMS-GRP v3 auth sha Auth#Pass1 priv aes 128 Priv#Pass1
snmp-server host 192.0.2.50 version 3 priv nmsuser
snmp-server enable traps`,lang:`ios`,options:[`The SNMPv3 user can only send traps and cannot be polled.`,`Traps are sent to 192.0.2.50 on UDP 161.`,`The community Publ1cRO allows read-only SNMPv1/v2c access and is sent in clear text.`,`With priv, SNMPv3 sends the community string encrypted.`,`nmsuser uses the authPriv level: SHA authentication and AES encryption.`],answer:[2,4],explain:"v1/v2c communities are clear-text passwords, here read-only and limited by ACL 10. `v3 priv` with `auth sha` and `priv aes` is authPriv. SNMPv3 uses users instead of communities, and notifications go to UDP 162."}),i({section:`d5-5-4`,prompt:`Which statement describes an SNMP inform message?`,options:[`A request from the manager to read a value from the agent's MIB.`,`A request from the manager to change a value on the agent.`,`An unacknowledged notification sent from the agent to the manager.`,`A notification from the agent that the manager acknowledges, so the agent can resend it if it is lost.`],answer:3,explain:`Traps and informs are both agent-initiated notifications, but only informs are acknowledged and retransmitted. Get reads a value and Set changes one.`}),i({section:`d5-5-4`,prompt:`A firewall sits between the NMS at 192.0.2.50 and the routers. The NMS polls the routers and also receives traps from them. Which firewall rules are needed?`,options:[`UDP 161 from the NMS to the routers, and UDP 162 from the routers to the NMS`,`UDP 162 from the NMS to the routers, and UDP 161 from the routers to the NMS`,`TCP 161 in both directions`,`UDP 514 from the routers to the NMS only`],answer:0,explain:`Agents listen on UDP 161 for Get/Set from the manager, and the manager listens on UDP 162 for traps and informs. UDP 514 is syslog.`}),i({section:`d5-5-4`,prompt:`Refer to the exhibit. Which statement describes what happened?`,exhibit:`$ snmpget -v3 -l authPriv -u nmsuser -a SHA -A '********' -x AES -X '********' 192.0.2.1 1.3.6.1.2.1.1.5.0
SNMPv2-MIB::sysName.0 = STRING: R1.example.com`,lang:`text`,options:[`The router sent a trap containing its hostname to the manager.`,`The manager changed the router's hostname to R1.example.com with a Set.`,`The manager sent a Get for OID 1.3.6.1.2.1.1.5.0 (sysName), and the agent on 192.0.2.1 returned its value.`,`The manager downloaded the router's MIB file over SNMPv2c.`],answer:2,explain:`snmpget is a manager-side Get for one OID. The OID identifies a MIB object, and the agent replies with its value. The session used SNMPv3 authPriv; the SNMPv2-MIB label is just the name of the MIB module.`}),i({section:`d5-5-5`,prompt:"Refer to the exhibit. What does `register: ver` do?",exhibit:`---
- name: Collect versions
  hosts: routers
  gather_facts: false
  tasks:
    - name: Run show version
      cisco.ios.ios_command:
        commands:
          - show version
      register: ver

    - name: Print the output
      ansible.builtin.debug:
        var: ver.stdout_lines`,lang:`yaml`,options:[`It adds the routers to the Ansible inventory under the group name ver.`,`It saves the task's result, including the command output, in a variable named ver for later tasks.`,`It writes the show version output into each router's running configuration.`,`It records the change in each router's configuration archive.`],answer:1,explain:"`register` stores a task's return data in a variable, which the debug task then prints. `ios_command` runs exec-mode commands and does not change the configuration."}),a({section:`d5-5-5`,prompt:`Refer to the exhibit. Which two statements are true? (Choose two.)`,exhibit:`PLAY RECAP *********************************************************************
r1                         : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
r2                         : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
r3                         : ok=0    changed=0    unreachable=1    failed=0    skipped=0    rescued=0    ignored=0`,lang:`text`,options:[`r2 failed all three tasks.`,`One task changed r1's configuration.`,`r3's tasks failed because of a playbook syntax error.`,`Ansible could not connect to r3, so no tasks ran on it.`,`r2 changed three settings.`],answer:[1,3],explain:`changed=1 means one task modified r1. r2 ran three tasks with no change needed (already compliant). unreachable=1 means the SSH connection to r3 failed, which differs from a task failure.`}),i({section:`d5-5-5`,prompt:"Refer to the exhibit. Playbooks that use cisco.ios modules against this inventory fail because Ansible tries to run Python on the routers. Which variable should be added under `vars`?",exhibit:`all:
  children:
    routers:
      hosts:
        r1:
          ansible_host: 192.0.2.11
        r2:
          ansible_host: 192.0.2.12
      vars:
        ansible_network_os: cisco.ios.ios
        ansible_user: automation
        ansible_password: "{{ vault_router_password }}"`,lang:`yaml`,options:["`ansible_python_interpreter: /usr/bin/python3`","`ansible_become: false`","`ansible_port: 161`","`ansible_connection: ansible.netcommon.network_cli`"],answer:3,explain:"Network devices cannot run Python, so Ansible must use the `network_cli` connection plugin, which sends CLI commands over SSH from the control node. The default `ssh` connection expects to run modules on the target."}),i({section:`d5-5-5`,prompt:`Refer to the exhibit. The task fails on every router. What should the engineer change?`,exhibit:`- name: Send logs to the syslog server
  hosts: routers
  gather_facts: false
  tasks:
    - name: Add logging host
      cisco.ios.ios_command:
        commands:
          - logging host 192.0.2.50`,lang:`yaml`,options:[`Use cisco.ios.ios_config with lines so the command is entered in global configuration mode.`,`Add register: result to the task.`,`Set gather_facts to true so Ansible can find configuration mode.`,`Run the playbook over an SNMP connection instead of SSH.`],answer:0,explain:"`ios_command` runs exec-mode commands such as show commands and does not enter configuration mode. Configuration lines belong in `ios_config` (or a resource module), which is also idempotent and reports changed only when it modifies the device."}),a({section:`d5-5-5`,prompt:`Which two statements about Ansible for network automation are true? (Choose two.)`,options:[`Ansible connects to IOS devices over SSH without installing an agent on them.`,`Ansible requires an agent installed on each router.`,`A playbook contains plays, and each play maps hosts to tasks that call modules.`,`The inventory file contains the list of tasks to run.`,`cisco.ios.ios_config is read-only and cannot change a device.`],answer:[0,2],explain:"Ansible is agentless and pushes from a control node over SSH. The inventory lists hosts and groups, while playbooks (YAML) hold plays of tasks, each calling one module. `ios_config` changes configuration and `ios_command` runs exec commands."}),i({section:`d5-5-6`,prompt:`Refer to the exhibit. Which statement correctly interprets this message?`,exhibit:`*Dec 21 10:15:22.413: %LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0/1, changed state to down`,lang:`ios`,options:[`Severity 5 is the most severe level, so immediate action is required.`,`LINEPROTO is the facility, 5 is the severity (notifications), and UPDOWN is the mnemonic.`,`LINEPROTO is the severity, 5 is the facility, and UPDOWN is the hostname.`,`The message has severity 5 (errors) and is sent only to the console.`],answer:1,explain:`IOS messages follow %FACILITY-SEVERITY-MNEMONIC. Severity 5 is notifications. Lower numbers are more severe, with 0 emergencies the worst and 3 errors.`}),i({section:`d5-5-6`,prompt:`Refer to the exhibit. Which message does R1 send to the syslog server 192.0.2.50?`,exhibit:`R1#show running-config | include logging
logging host 192.0.2.50
logging trap warnings
logging facility local7`,lang:`ios`,options:["`%LINEPROTO-5-UPDOWN: Line protocol on Interface GigabitEthernet0/0/1, changed state to down`","`%SYS-5-CONFIG_I: Configured from console by netadmin on vty0 (10.10.99.40)`","`%LINK-3-UPDOWN: Interface GigabitEthernet0/0/1, changed state to down`","`%SYS-6-LOGGINGHOST_STARTSTOP: Logging to host 192.0.2.50 port 514 started - CLI initiated`"],answer:2,explain:"`logging trap warnings` sends severity 4 and everything more severe (0–4) to the server, so only the level 3 message qualifies. `logging facility local7` sets the facility tag the server uses for sorting, not a severity."}),a({section:`d5-5-6`,prompt:`Which two statements about syslog on Cisco IOS are true? (Choose two.)`,options:[`Level 0 (emergencies) is the most severe level.`,`Level 0 is debugging, the least severe level.`,`logging facility local7 sets the minimum severity sent to the server to 7.`,`terminal monitor displays log messages in the current SSH or Telnet session.`,`logging trap informational stops level 3 messages from reaching the server.`],answer:[0,3],explain:"Severities run from 0 emergencies (worst) to 7 debugging, and a configured level includes everything more severe. Logs are shown on vty sessions only after `terminal monitor`, and the facility is a category, not a level."}),o({section:`d5-5-6`,prompt:`Drag each syslog keyword onto its severity level.`,pairs:[[`1`,`alerts`],[`2`,`critical`],[`3`,`errors`],[`4`,`warnings`],[`5`,`notifications`],[`6`,`informational`]],extra:[`debugging`],code:!0,explain:`The full scale is 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging. Debugging (7) has no box here.`})]].flatMap((e,t)=>e.map(e=>({...e,domain:t+1}))).map((e,t)=>({...e,id:t+1}));export{s as bank};
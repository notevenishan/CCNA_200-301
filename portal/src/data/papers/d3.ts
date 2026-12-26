import { dnd, multi, single, type Draft } from "./build.ts";

const questions: Draft[] = [
  // ---------- 3.1 Interpret a routing table ----------
  single({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. Which next hop does R1 use to forward a packet to 10.2.2.9?",
    exhibit: `R1#show ip route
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
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0/0`,
    lang: "ios",
    options: ["10.0.12.2", "10.0.13.2", "10.0.14.2", "203.0.113.1"],
    answer: 2,
    explain:
      "Four routes contain 10.2.2.9 (counting the default), and the router always uses the longest match: 10.2.2.0/25 (10.2.2.0–127) via EIGRP to 10.0.14.2. AD only decides between routes for the same prefix length, so the static /24's lower AD does not matter.",
  }),
  single({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. Which next hop does R2 use to forward a packet to 172.16.5.200?",
    exhibit: `R2#show ip route | begin Gateway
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
L        172.16.100.10/32 is directly connected, GigabitEthernet0/0/2`,
    lang: "ios",
    options: ["172.16.100.1", "172.16.100.5", "172.16.100.9", "None; the packet is dropped"],
    answer: 1,
    explain:
      "172.16.5.128/26 covers only .128–.191, so .200 does not match it. The longest prefix that does match is the RIP route 172.16.5.0/24 via 172.16.100.5, which beats the OSPF /16 even though OSPF has the lower AD.",
  }),
  single({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. R3 receives a packet destined to 192.168.20.5. What does R3 do with it?",
    exhibit: `R3#show ip route | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 5 subnets, 4 masks
C        10.0.23.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.23.2/32 is directly connected, GigabitEthernet0/0/1
O        10.1.0.0/16 [110/2] via 10.0.23.1, 01:02:13, GigabitEthernet0/0/1
C        10.3.0.0/24 is directly connected, GigabitEthernet0/0/0
L        10.3.0.1/32 is directly connected, GigabitEthernet0/0/0
O     192.168.10.0/24 [110/3] via 10.0.23.1, 01:02:13, GigabitEthernet0/0/1`,
    lang: "ios",
    options: [
      "It forwards the packet to 10.0.23.1 because 10.1.0.0/16 is the closest match",
      "It sends an ARP request for 192.168.20.5 out GigabitEthernet0/0/0",
      "It forwards the packet to 10.0.23.1 using the route to 192.168.10.0/24",
      "It drops the packet and can return an ICMP destination unreachable",
    ],
    answer: 3,
    explain:
      "No route contains 192.168.20.5 (192.168.10.0/24 is a different network) and the gateway of last resort is not set, so R3 drops the packet. A route is used only if every bit of its prefix matches the destination.",
  }),
  multi({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. Which two statements about the route to 10.50.0.0/24 are true? (Choose two.)",
    exhibit: `R1#show ip route 10.50.0.0
Routing entry for 10.50.0.0/24
  Known via "ospf 1", distance 110, metric 3, type intra area
  Last update from 10.0.13.2 on GigabitEthernet0/0/2, 00:05:51 ago
  Routing Descriptor Blocks:
  * 10.0.12.2, from 10.255.0.5, 00:05:51 ago, via GigabitEthernet0/0/1
      Route metric is 3, traffic share count is 1
    10.0.13.2, from 10.255.0.5, 00:05:51 ago, via GigabitEthernet0/0/2
      Route metric is 3, traffic share count is 1`,
    lang: "ios",
    options: [
      "Only 10.0.12.2 is used; 10.0.13.2 is a standby path used if the first fails.",
      "Traffic to 10.50.0.0/24 is load-balanced across both next hops.",
      "The route has an administrative distance of 110 and an OSPF cost of 3.",
      "The route was originated by the router at 10.0.12.2.",
      "The metric of 3 means the network is three router hops away.",
    ],
    answer: [1, 2],
    explain:
      "Two descriptor blocks with the same metric and traffic share 1 mean OSPF installed equal-cost paths and load-balances across them; the asterisk is not a backup marker. The originator is router ID 10.255.0.5 (\"from\"), and an OSPF metric is cost, not hop count.",
  }),
  dnd({
    section: "d3-3-1",
    prompt: "Drag each default administrative distance onto the route source that uses it on a Cisco router.",
    pairs: [
      ["Connected interface", "0"],
      ["Static route", "1"],
      ["eBGP", "20"],
      ["EIGRP (internal)", "90"],
      ["OSPF", "110"],
      ["RIP", "120"],
    ],
    extra: ["200"],
    code: true,
    explain:
      "Lower AD is more trusted: connected 0, static 1, eBGP 20, internal EIGRP 90, OSPF 110, RIP 120. 200 is iBGP, which has no box here.",
  }),
  single({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. Which next hop does R1 use for a packet to 2001:db8:acad:12::50?",
    exhibit: `R1#show ipv6 route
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
     via Null0, receive`,
    lang: "ios",
    options: [
      "FE80::3 out GigabitEthernet0/0/2",
      "2001:DB8:0:12::2",
      "2001:DB8:0:FFFF::1",
      "None; a link-local next hop cannot be used to forward packets",
    ],
    answer: 0,
    explain:
      "The OSPF /64 is a longer match than the static /48 and the default route, so it wins. OSPFv3 normally uses the neighbor's link-local address as next hop, which works because the exit interface is listed with it.",
  }),
  multi({
    section: "d3-3-1",
    prompt: "Which two statements describe how a Cisco router selects the route it uses to forward a packet? (Choose two.)",
    options: [
      "A higher administrative distance wins because it indicates a more trusted source.",
      "A static default route is preferred over a more specific OSPF route because static AD is lower.",
      "The router forwards using the longest matching prefix in the routing table, whatever its AD or metric.",
      "Metric is compared only between routes learned from the same routing protocol.",
      "A lower RIP metric beats a higher OSPF metric for the same prefix.",
    ],
    answer: [2, 3],
    explain:
      "Lookup uses longest prefix match first. AD (lower is better) only chooses between sources offering the same prefix and length, and metrics are comparable only inside one protocol, so OSPF (AD 110) beats RIP (AD 120) regardless of metric.",
  }),
  single({
    section: "d3-3-1",
    prompt: "Refer to the exhibit. Which statement about the route to 10.9.9.0/24 is true?",
    exhibit: `R1#show ip route ospf | begin Gateway
Gateway of last resort is 10.0.12.2 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.0.12.2, 03:41:07, GigabitEthernet0/0/1
      10.0.0.0/8 is variably subnetted, 8 subnets, 3 masks
O        10.9.9.0/24 [110/21] via 10.0.12.2, 03:41:07, GigabitEthernet0/0/1`,
    lang: "ios",
    options: [
      "It has an administrative distance of 21 and an OSPF cost of 110.",
      "It was learned through OSPF with AD 110 and a total cost of 21, via next hop 10.0.12.2.",
      "The destination is 21 router hops away through 10.0.12.2.",
      "The route expires in 3 hours and 41 minutes unless it is refreshed.",
    ],
    answer: 1,
    explain:
      "The brackets read [administrative distance/metric], so [110/21] is OSPF's AD 110 with a cumulative cost of 21. The timer is how long ago the route was learned, not a countdown.",
  }),

  // ---------- 3.2 Static routing ----------
  single({
    section: "d3-3-2",
    prompt:
      "Refer to the exhibit. R1 and R2 share the transit subnet 10.0.12.0/29, and R2 already has a route back to R1's LAN. Users on R1's LAN cannot reach 10.20.0.0/24. What is the cause?",
    exhibit: `R1#show running-config | include ip route
ip route 10.20.0.0 255.255.255.0 10.0.12.6

R1#show ip route static | include 10.20
S        10.20.0.0/24 [1/0] via 10.0.12.6

R1#show ip arp 10.0.12.6
Protocol  Address          Age (min)  Hardware Addr   Type   Interface
Internet  10.0.12.6               0   Incomplete      ARPA

R2#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   10.20.0.1       YES manual up                    up
GigabitEthernet0/0/1   10.0.12.2       YES manual up                    up`,
    lang: "ios",
    options: [
      "The static route mask must be 255.255.255.248 to match the transit subnet.",
      "A static route over Ethernet must use an exit interface instead of a next hop.",
      "R2 needs a static route to 10.20.0.0/24 before R1 can use its route.",
      "The next hop 10.0.12.6 is not R2's address; the route should point to 10.0.12.2.",
    ],
    answer: 3,
    explain:
      "10.0.12.6 is inside the connected /29, so the route installs, but no device owns that address and ARP stays Incomplete. The mask in a static route describes the destination network, not the transit link.",
  }),
  single({
    section: "d3-3-2",
    prompt:
      "Refer to the exhibit. PC1 (10.10.0.10, behind R1) cannot ping PC2 (10.20.0.10, behind R2), but a ping from R1 to 10.20.0.10 succeeds. Which command fixes the problem?",
    exhibit: `R1#show ip route static | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 5 subnets, 3 masks
S        10.20.0.0/24 [1/0] via 10.0.12.2

R2#show ip route | begin Gateway
Gateway of last resort is not set

      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.2/32 is directly connected, GigabitEthernet0/0/1
C        10.20.0.0/24 is directly connected, GigabitEthernet0/0/0
L        10.20.0.1/32 is directly connected, GigabitEthernet0/0/0`,
    lang: "ios",
    options: [
      "`R2(config)#ip route 10.20.0.0 255.255.255.0 10.0.12.1`",
      "`R1(config)#ip route 0.0.0.0 0.0.0.0 10.0.12.2`",
      "`R2(config)#ip route 10.10.0.0 255.255.255.0 10.0.12.1`",
      "`R2(config)#ip route 10.10.0.0 255.255.255.0 10.0.12.2`",
    ],
    answer: 2,
    explain:
      "R2 has no route to 10.10.0.0/24, so replies to PC1 are dropped. R1's own ping works because it is sourced from 10.0.12.1, which R2 sees as connected. The return route on R2 must point to R1's address 10.0.12.1.",
  }),
  single({
    section: "d3-3-2",
    prompt:
      "R1 learns its default route from OSPF. The engineer wants a static default route to 198.51.100.1 that is used only if the OSPF default route disappears. Which command meets the requirement?",
    options: [
      "`ip route 0.0.0.0 0.0.0.0 198.51.100.1 130`",
      "`ip route 0.0.0.0 0.0.0.0 198.51.100.1`",
      "`ip route 0.0.0.0 0.0.0.0 198.51.100.1 100`",
      "`ip route 0.0.0.0 255.255.255.255 198.51.100.1 130`",
    ],
    answer: 0,
    explain:
      "A floating static route needs an AD higher than the primary's, and OSPF is 110, so 130 works. The default AD of 1, or 100, would replace the OSPF route, and the mask 255.255.255.255 creates a host route to 0.0.0.0, not a default route.",
  }),
  single({
    section: "d3-3-2",
    prompt: "Refer to the exhibit. Why is the route via 10.0.13.2 not in R1's routing table?",
    exhibit: `R1#show running-config | include ip route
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
S        10.40.0.0/16 [1/0] via 10.0.12.2`,
    lang: "ios",
    options: [
      "Static routes cannot be given an administrative distance higher than 150.",
      "It is a floating static route; it is installed only if the AD 1 route to 10.40.0.0/16 is removed.",
      "The next hop 10.0.13.2 is not on a directly connected subnet.",
      "IOS keeps only the first static route configured for a given prefix.",
    ],
    answer: 1,
    explain:
      "Both routes are for the same prefix, so the one with the lower AD (1) wins and the AD 200 route waits as a backup. 10.0.13.0/30 is connected, so the backup is valid and will be installed if the primary goes away.",
  }),
  single({
    section: "d3-3-2",
    prompt:
      "Refer to the exhibit. An engineer tries to add a static route to R2's LAN using R2's link-local address. Which command should be used instead?",
    exhibit: `R1(config)#ipv6 route 2001:db8:20::/64 fe80::2
% Interface has to be specified for a link-local nexthop`,
    lang: "ios",
    options: [
      "`ipv6 route 2001:db8:20::/64 fe80::2 1`",
      "`ipv6 route 2001:db8:20::/64 fe80::2/64`",
      "`ip route 2001:db8:20::/64 GigabitEthernet0/0/1 fe80::2`",
      "`ipv6 route 2001:db8:20::/64 GigabitEthernet0/0/1 fe80::2`",
    ],
    answer: 3,
    explain:
      "The same link-local address can exist on every link, so IOS needs the exit interface to know which link to use: `ipv6 route prefix interface link-local-address`. IPv6 static routes always use the `ipv6 route` command.",
  }),
  single({
    section: "d3-3-2",
    prompt:
      "Refer to the exhibit. Hosts on R1's LAN get no router advertisements and cannot reach any IPv6 network beyond R1. R1 itself can ping 2001:db8:0:12::2. What should the engineer do?",
    exhibit: `R1#show running-config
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
end`,
    lang: "ios",
    options: [
      "Add the ipv6 enable command to both interfaces.",
      "Change the default route to use R2's link-local address as the next hop.",
      "Enable IPv6 routing globally with the ipv6 unicast-routing command.",
      "Add ipv6 address autoconfig to GigabitEthernet0/0/0.",
    ],
    answer: 2,
    explain:
      "Without `ipv6 unicast-routing`, IOS acts as an IPv6 host. It will not forward IPv6 packets or send RAs, though it can still ping its neighbors. Configuring a global address already enables IPv6 on an interface, so `ipv6 enable` changes nothing.",
  }),
  single({
    section: "d3-3-2",
    prompt: "Refer to the exhibit. Which statement explains the route that R1 is using for 10.30.0.0/24?",
    exhibit: `R1#show running-config | include ip route
ip route 10.30.0.0 255.255.255.0 GigabitEthernet0/0/2 10.0.23.2
ip route 10.30.0.0 255.255.255.0 10.0.13.2 10

R1#show ip interface brief | include 0/0/2
GigabitEthernet0/0/2   10.0.23.1       YES manual down                  down

R1#show ip route static | include 10.30
S        10.30.0.0/24 [10/0] via 10.0.13.2`,
    lang: "ios",
    options: [
      "GigabitEthernet0/0/2 is down, so its static route was withdrawn and the AD 10 floating route was installed.",
      "The route via 10.0.13.2 has the lower administrative distance, so it is always preferred.",
      "Both static routes are installed and load-balanced; the filter shows only one of them.",
      "The primary route returns only after clear ip route * is entered, even when GigabitEthernet0/0/2 comes back up.",
    ],
    answer: 0,
    explain:
      "A static route whose exit interface is down is removed from the table. The AD 10 route then has the lowest AD left for that prefix and is installed. When Gi0/0/2 comes back up, the AD 1 route returns on its own.",
  }),
  multi({
    section: "d3-3-2",
    prompt: "An engineer configures `ip route 0.0.0.0 0.0.0.0 192.0.2.1` on R1. Which two statements are true? (Choose two.)",
    options: [
      "It appears with the code S* and sets the gateway of last resort to 192.0.2.1.",
      "It has an administrative distance of 0 because it uses a next-hop address.",
      "It is used only for packets that match no longer prefix in the routing table.",
      "It is preferred over an OSPF route to 10.1.1.0/24 because static AD is lower.",
      "OSPF advertises it to neighbors automatically.",
    ],
    answer: [0, 2],
    explain:
      "A default route (0.0.0.0/0) is the shortest possible match, so it is used only when nothing more specific matches. It shows as S* with AD 1. OSPF advertises it only if you configure `default-information originate`.",
  }),
  dnd({
    section: "d3-3-2",
    prompt: "Drag each command onto the type of static route it creates.",
    pairs: [
      ["Default route", "ip route 0.0.0.0 0.0.0.0 203.0.113.1"],
      ["Network route", "ip route 10.40.0.0 255.255.0.0 10.0.0.2"],
      ["Host route", "ip route 10.40.1.9 255.255.255.255 10.0.0.2"],
      ["Floating static route", "ip route 10.40.0.0 255.255.0.0 10.0.9.2 130"],
      ["IPv6 default route", "ipv6 route ::/0 2001:db8:0:1::1"],
    ],
    code: true,
    explain:
      "A default route matches everything (/0), a network route points to a subnet, and a host route uses a /32 mask. A floating static route has a trailing AD higher than the primary route's, and `::/0` is the IPv6 default.",
  }),

  // ---------- 3.3 OSPFv2 and OSPFv3 ----------
  single({
    section: "d3-3-3",
    prompt:
      "Refer to the exhibit. OSPF was started after all the interfaces were up, and no `router-id` command is configured. Which router ID does R1 use?",
    exhibit: `R1#show ip interface brief
Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0/0   192.168.1.1     YES manual up                    up
GigabitEthernet0/0/1   10.0.12.1       YES manual up                    up
Loopback0              10.255.0.1      YES manual up                    up
Loopback1              172.16.0.9      YES manual up                    up

R1#show running-config | section router ospf
router ospf 1
 network 10.0.0.0 0.255.255.255 area 0
 network 192.168.1.0 0.0.0.255 area 0`,
    lang: "ios",
    options: ["192.168.1.1", "172.16.0.9", "10.255.0.1", "10.0.12.1"],
    answer: 1,
    explain:
      "The order is: the `router-id` command, then the highest IP on an up loopback, then the highest IP on an up physical interface. Loopback1 wins even though no network statement covers it, because the loopback does not have to run OSPF.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. What must the engineer do so that R1 uses 10.255.0.1 as its OSPF router ID?",
    exhibit: `R1(config)#router ospf 1
R1(config-router)#router-id 10.255.0.1
% OSPF: Reload or use "clear ip ospf process" command, for this to take effect
R1(config-router)#end
R1#show ip ospf | include ID
 Routing Process "ospf 1" with ID 172.16.0.9`,
    lang: "ios",
    options: [
      "Save the configuration with copy running-config startup-config.",
      "Shut down Loopback1 so that OSPF selects a new router ID.",
      "Configure the router ID under interface Loopback0 instead.",
      "Enter clear ip ospf process (or reload) so the new router ID takes effect.",
    ],
    answer: 3,
    explain:
      "A running OSPF process keeps its router ID until the process restarts, which is what the message warns. Saving the config or shutting a loopback does not change the active router ID.",
  }),
  single({
    section: "d3-3-3",
    prompt:
      "Refer to the exhibit. Four routers connect to the same Ethernet VLAN and start OSPF at the same time. Which routers become the DR and BDR?",
    exhibit: `Router  Gi0/0/0 OSPF priority  Router ID
R1      1                      10.0.0.1
R2      10                     10.0.0.2
R3      0                      10.0.0.9
R4      1                      10.0.0.4`,
    lang: "text",
    options: ["DR R2, BDR R4", "DR R3, BDR R2", "DR R2, BDR R1", "DR R4, BDR R2"],
    answer: 0,
    explain:
      "The highest priority wins (R2, 10). R1 and R4 tie on priority 1, so the higher router ID, R4, becomes BDR. R3 has the highest router ID but priority 0 makes it ineligible.",
  }),
  multi({
    section: "d3-3-3",
    prompt: "Which two statements about OSPF DR and BDR election on a broadcast segment are true? (Choose two.)",
    options: [
      "When priorities tie, the router with the lowest router ID wins.",
      "A router that joins later with a higher priority immediately takes over as DR.",
      "A router with interface priority 0 can never become DR or BDR.",
      "If the DR fails, the BDR becomes DR and a new BDR is elected.",
      "The default OSPF interface priority is 0.",
    ],
    answer: [2, 3],
    explain:
      "The election is not preemptive: a new router with a higher priority waits until the DR or BDR fails or OSPF is reset. Ties go to the highest router ID, and the default priority is 1, with 0 meaning never DR or BDR.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. R3 is a DROTHER on VLAN 10. What does the output show?",
    exhibit: `R3#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.0.0.1        100   FULL/DR         00:00:35    192.168.10.1    GigabitEthernet0/0/0
10.0.0.2         50   FULL/BDR        00:00:31    192.168.10.2    GigabitEthernet0/0/0
10.0.0.4          1   2WAY/DROTHER    00:00:38    192.168.10.4    GigabitEthernet0/0/0`,
    lang: "ios",
    options: [
      "R3 and 10.0.0.4 have an MTU mismatch that stops them from reaching Full.",
      "10.0.0.4 has hello and dead timers that do not match R3's.",
      "Normal operation; DROTHERs stay in 2-Way with each other and go Full only with the DR and BDR.",
      "R3 must be set to priority 0 for the adjacency with 10.0.0.4 to complete.",
    ],
    answer: 2,
    explain:
      "On a broadcast segment, DROTHERs exchange LSDBs only with the DR and BDR, so 2WAY/DROTHER between two DROTHERs is expected. A timer mismatch would remove the neighbor entirely, and an MTU problem would show EXSTART or EXCHANGE.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. The R1–R2 adjacency never reaches Full. What is the cause?",
    exhibit: `R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        1   EXSTART/DR      00:00:36    10.0.12.2       GigabitEthernet0/0/1

R1#show ip interface GigabitEthernet0/0/1 | include MTU
  MTU is 1500 bytes

R2#show ip interface GigabitEthernet0/0/1 | include MTU
  MTU is 1400 bytes`,
    lang: "ios",
    options: [
      "The routers are configured in different areas.",
      "The IP MTU differs on the two ends of the link.",
      "The hello and dead timers do not match.",
      "Both routers have the same router ID.",
    ],
    answer: 1,
    explain:
      "Neighbors stuck in ExStart/Exchange is the classic sign of an IP MTU mismatch, because the DBD packets from the larger-MTU side are rejected. Fix it by matching `ip mtu` (or using `ip ospf mtu-ignore`). An area or timer mismatch would stop the neighbor appearing at all.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. R1 and R2 are directly connected on Gi0/0/1 but form no OSPF adjacency. What is the cause?",
    exhibit: `R1#show ip ospf interface GigabitEthernet0/0/1 | include Timer
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5

R2#show ip ospf interface GigabitEthernet0/0/1 | include Timer
  Timer intervals configured, Hello 5, Dead 20, Wait 20, Retransmit 5

R1#show ip ospf neighbor
R1#`,
    lang: "ios",
    options: [
      "The routers use different OSPF process IDs.",
      "The link MTU does not match, so the neighbors are stuck in ExStart.",
      "A hello interval of 5 seconds is below the minimum allowed on Ethernet.",
      "The hello and dead intervals do not match, so each router ignores the other's hellos.",
    ],
    answer: 3,
    explain:
      "Hello and dead intervals are carried in every hello and must match. Otherwise the hello is discarded and no neighbor entry is created. Process IDs are locally significant, and an MTU problem would leave a neighbor stuck in ExStart rather than an empty table.",
  }),
  multi({
    section: "d3-3-3",
    prompt:
      "Which three parameters must match on two directly connected routers for an OSPFv2 adjacency to form on an Ethernet link? (Choose three.)",
    options: ["OSPF process ID", "Area ID", "Hello and dead intervals", "Router ID", "IP subnet and mask on the link", "Interface priority"],
    answer: [1, 2, 4],
    explain:
      "Area, subnet/mask and hello/dead timers are checked in every hello. The process ID is local, router IDs must be unique (not equal), and priority only affects the DR/BDR election.",
  }),
  multi({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. Which three interfaces are enabled for OSPF? (Choose three.)",
    exhibit: `R1#show ip interface brief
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
 network 10.255.255.1 0.0.0.0 area 0`,
    lang: "ios",
    options: ["GigabitEthernet0/0/0", "GigabitEthernet0/0/1", "GigabitEthernet0/0/2", "GigabitEthernet0/0/3", "Loopback0", "Loopback1"],
    answer: [0, 1, 4],
    explain:
      "Wildcard 0.0.1.255 lets the last bit of the third octet vary, so the first statement matches 10.1.0.0–10.1.1.255 (Gi0/0/0 and Gi0/0/1). Wildcard 0.0.0.0 matches exactly 10.255.255.1, which is Loopback0 only.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. R2 connects to R1's Gi0/0/1, and the LAN is on Gi0/0/0. Why is there no OSPF adjacency between R1 and R2?",
    exhibit: `R1#show running-config | section router ospf
router ospf 1
 router-id 10.255.0.1
 passive-interface default
 no passive-interface GigabitEthernet0/0/0
 network 10.0.0.0 0.255.255.255 area 0

R1#show ip ospf interface brief
Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Lo0          1     0               10.255.0.1/32      1     LOOP  0/0
Gi0/0/1      1     0               10.0.12.1/30       1     DR    0/0
Gi0/0/0      1     0               10.10.0.1/24       1     DR    0/0`,
    lang: "ios",
    options: [
      "passive-interface default makes Gi0/0/1 passive, so R1 sends no hellos toward R2.",
      "Gi0/0/1 is in the wrong area for the link to R2.",
      "The network statement wildcard does not include 10.0.12.1.",
      "R1 is DR on Gi0/0/1, so it waits for R2 to start the adjacency.",
    ],
    answer: 0,
    explain:
      "With `passive-interface default`, every interface is passive unless excluded, and only the LAN was excluded. The fix is `no passive-interface GigabitEthernet0/0/1` (and making Gi0/0/0 passive, as intended). The network statement does cover 10.0.12.1, since Gi0/0/1 appears in area 0.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. Which interface command, configured on both routers, produces this neighbor state on their Ethernet link?",
    exhibit: `R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
10.255.0.2        0   FULL/  -        00:00:33    10.0.12.2       GigabitEthernet0/0/1`,
    lang: "ios",
    options: ["`ip ospf priority 0`", "`ip ospf 1 area 0`", "`ip ospf network point-to-point`", "`ip ospf network broadcast`"],
    answer: 2,
    explain:
      "On the point-to-point network type there is no DR/BDR election, so the role shows as a dash. Priority 0 on a broadcast link would still show a role such as FULL/DR or FULL/DROTHER.",
  }),
  single({
    section: "d3-3-3",
    prompt: "Refer to the exhibit. All interfaces use their default bandwidth. Which OSPF cost does R1 install for 10.3.3.0/24?",
    exhibit: `R1 Gi0/0/0 ---- Gi0/0/0 R2 Te0/1/0 ---- Te0/1/0 R3 Gi0/0/2 ---- LAN 10.3.3.0/24
   (1 Gbps)                (10 Gbps)                  (1 Gbps)

All three routers:
router ospf 1
 auto-cost reference-bandwidth 10000`,
    lang: "text",
    options: ["3", "11", "20", "21"],
    answer: 3,
    explain:
      "Cost = 10000 Mbps / interface bandwidth, so 1 Gbps = 10 and 10 Gbps = 1. Add the outgoing interfaces along the path plus the destination LAN interface: R1 Gi0/0/0 (10) + R2 Te0/1/0 (1) + R3 Gi0/0/2 (10) = 21.",
  }),
  single({
    section: "d3-3-3",
    prompt:
      "Refer to the exhibit. R1 runs IPv6 only and has no IPv4 addresses. OSPFv3 forms no neighbors, and R1 logs that it could not pick a router ID. Which configuration fixes this?",
    exhibit: `ipv6 unicast-routing
!
interface GigabitEthernet0/0/1
 ipv6 address 2001:db8:0:12::1/64
 ipv6 ospf 1 area 0
!
ipv6 router ospf 1`,
    lang: "ios",
    options: [
      "`ipv6 router ospf 1\n router-id 2001:db8:0:12::1`",
      "`ipv6 router ospf 1\n router-id 10.255.0.1`",
      "`interface GigabitEthernet0/0/1\n ipv6 enable`",
      "`ipv6 router ospf 1\n network 2001:db8:0:12::/64 area 0`",
    ],
    answer: 1,
    explain:
      "The OSPFv3 router ID is still a 32-bit dotted-decimal value. It is normally taken from an IPv4 address, so a router with no IPv4 addresses needs a manual `router-id`. OSPFv3 has no network statements; it is enabled per interface.",
  }),
  multi({
    section: "d3-3-3",
    prompt: "Which two statements about OSPFv3 on Cisco IOS XE are true? (Choose two.)",
    options: [
      "The router ID is a 128-bit value taken from the highest global unicast address.",
      "Hellos are sourced from the interface's link-local address.",
      "OSPFv3 is enabled with network statements under ipv6 router ospf 1.",
      "OSPFv3 routers send hellos to the all-nodes address FF02::1.",
      "With the address-family syntax (router ospfv3 1), the interface command is ospfv3 1 ipv6 area 0.",
    ],
    answer: [1, 4],
    explain:
      "OSPFv3 uses link-local addresses for hellos and next hops and is enabled per interface, with either `ipv6 ospf 1 area 0` or `ospfv3 1 ipv6 area 0`. The router ID stays 32-bit, and hellos go to FF02::5 (all OSPF routers).",
  }),
  dnd({
    section: "d3-3-3",
    prompt: "Drag each OSPF symptom onto its most likely cause.",
    pairs: [
      ["Neighbor stuck in EXSTART/EXCHANGE", "IP MTU mismatch"],
      ["R1 lists R2 only in INIT", "R2 is not receiving R1's hellos"],
      ["Two DROTHERs show 2WAY/DROTHER", "Normal on a broadcast segment"],
      ["No neighbor; Hello 10 on one side, Hello 5 on the other", "Timer mismatch"],
      ["Neighbor shows FULL/  - with priority 0", "Point-to-point network type"],
    ],
    extra: ["Duplicate router ID"],
    explain:
      "ExStart/Exchange points to MTU. INIT means hellos flow in one direction only, and 2-Way between DROTHERs is expected. Mismatched timers prevent any neighbor entry, and a dash instead of DR/BDR means the point-to-point network type.",
  }),
  multi({
    section: "d3-3-3",
    prompt:
      "R3 connects to a shared Ethernet segment on Gi0/0/0. The engineer wants OSPF process 1 to run on Gi0/0/0 in area 0 without a network statement and wants R3 never to become DR or BDR on that segment. Which two commands meet these requirements? (Choose two.)",
    options: ["`ip ospf priority 255`", "`ip ospf 1 area 0`", "`ip ospf cost 1`", "`ip ospf priority 0`", "`passive-interface GigabitEthernet0/0/0`"],
    answer: [1, 3],
    explain:
      "`ip ospf 1 area 0` enables OSPF directly on the interface, and priority 0 makes the router ineligible for DR/BDR. Making the interface passive would stop all adjacencies on the segment.",
  }),
  dnd({
    section: "d3-3-3",
    prompt: "Drag each description onto the OSPF neighbor state in which it happens.",
    pairs: [
      ["Init", "Hello received, but this router's ID is not yet listed in it"],
      ["2-Way", "Each router sees its own ID in the other's hello; DR/BDR elected"],
      ["ExStart", "Master and slave chosen to begin the DBD exchange"],
      ["Exchange", "DBD packets summarize each LSDB"],
      ["Loading", "LSRs request missing LSAs and LSUs deliver them"],
      ["Full", "LSDBs are synchronized"],
    ],
    explain:
      "The order is Down → Init → 2-Way (bidirectional, DR/BDR election) → ExStart (master/slave) → Exchange (DBDs) → Loading (LSR/LSU) → Full.",
  }),

  // ---------- 3.4 FHRP ----------
  single({
    section: "d3-3-4",
    prompt: "Refer to the exhibit. R2 has a higher HSRP priority than R1, but R1 is active. Why?",
    exhibit: `R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/1     10   120   Standby 10.1.10.2       local           10.1.10.1`,
    lang: "ios",
    options: [
      "R2 is not configured to preempt, so it does not take over from the current active router.",
      "R1 has the higher interface IP address, which takes precedence over priority.",
      "HSRP elects the router with the lowest priority as the active router.",
      "R2 is standby because 120 is above the maximum HSRP priority of 100.",
    ],
    answer: 0,
    explain:
      "HSRP preemption is off by default, and there is no P next to R2's priority, so R2 stays standby while R1 is healthy. The IP address only breaks a priority tie, and priorities range from 0 to 255 with a default of 100.",
  }),
  single({
    section: "d3-3-4",
    prompt: "A host's ARP cache shows 0000.5e00.0114 for its default gateway. Which first hop redundancy protocol and group does this indicate?",
    options: ["HSRP version 1, group 14", "HSRP version 2, group 20", "VRRP, group 20", "VRRP, group 14"],
    answer: 2,
    explain:
      "VRRP uses 0000.5e00.01XX, where XX is the group in hex: 0x14 = 20. HSRPv1 uses 0000.0c07.acXX and HSRPv2 uses 0000.0c9f.fXXX.",
  }),
  single({
    section: "d3-3-4",
    prompt: "Refer to the exhibit. What is the most likely cause of this HSRP state?",
    exhibit: `R1#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl20        20   110 P Active  local           unknown         10.1.20.1

R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Vl20        20   100   Active  local           unknown         10.1.20.1`,
    lang: "ios",
    options: [
      "R2 is not configured to preempt, so both routers remain active.",
      "The routers have different priorities, and HSRP priorities must match.",
      "Both routers use the same virtual IP, which creates a duplicate address.",
      "The routers are not receiving each other's HSRP hellos on VLAN 20.",
    ],
    answer: 3,
    explain:
      "Two active routers with the standby shown as unknown means neither hears the other's hellos (for example a VLAN, trunk or ACL problem between them). Sharing the virtual IP is required, and preemption never causes dual-active.",
  }),
  single({
    section: "d3-3-4",
    prompt: "Refer to the exhibit. Which statement is true?",
    exhibit: `R1#show vrrp brief
Interface          Grp Pri Time  Own Pre State   Master addr     Group addr
Gi0/0/1            5   100 3609       Y  Backup  10.1.20.3       10.1.20.1`,
    lang: "ios",
    options: [
      "R1 is a backup; the router at 10.1.20.3 is master and forwards traffic sent to 10.1.20.1.",
      "R1 owns the virtual address 10.1.20.1 and has priority 255.",
      "Preemption is disabled on R1.",
      "R1 becomes master if it misses advertisements for 3609 seconds.",
    ],
    answer: 0,
    explain:
      "State Backup with master address 10.1.20.3 means another router forwards for the group. The Own column is blank (not the address owner), Pre is Y (VRRP preempts by default), and Time is the master-down interval in milliseconds.",
  }),
  multi({
    section: "d3-3-4",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show standby GigabitEthernet0/0/1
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
  Group name is "hsrp-Gi0/0/1-20" (default)`,
    lang: "ios",
    options: [
      "The group uses HSRP version 1.",
      "R1 is the active router and forwards traffic sent to 10.1.20.1.",
      "The standby router has a higher priority than R1.",
      "Hellos are sent every 10 seconds.",
      "If R1 fails and later recovers, it takes the active role back.",
    ],
    answer: [1, 4],
    explain:
      "R1 is active with priority 150 and preemption enabled, so it reclaims the role from the priority-100 standby after recovering. The output shows version 2 (MAC 0000.0c9f.f014 for group 20), a 3-second hello and a 10-second hold time.",
  }),
  dnd({
    section: "d3-3-4",
    prompt: "Sort each characteristic under the first hop redundancy protocol it describes.",
    groups: {
      HSRP: ["Cisco proprietary", "Hellos to 224.0.0.2 (v1) or 224.0.0.102 (v2)", "Preemption disabled by default", "Active and standby roles"],
      VRRP: ["IETF standard", "Advertisements to 224.0.0.18", "Preemption enabled by default", "Master and backup roles"],
    },
    explain:
      "HSRP is Cisco's protocol: active/standby roles, preemption off by default, multicast 224.0.0.2 or 224.0.0.102. VRRP is an open standard: master/backup roles, preemption on by default, multicast 224.0.0.18.",
  }),
];

export default questions;

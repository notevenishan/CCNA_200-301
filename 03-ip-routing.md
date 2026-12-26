# Domain 3 – IP Routing (20%)

## 3.1 Reading the routing table

A router forwards a packet by looking up the **destination IP** in its routing table (the RIB). Each entry shows the **source code**, the **prefix/length**, **[AD/metric]**, the **next hop** (`via`) and the **outgoing interface**.

```ios
R1#show ip route
Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP
       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area
       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2
       E1 - OSPF external type 1, E2 - OSPF external type 2
       i - IS-IS, su - IS-IS summary, L1 - IS-IS level-1, L2 - IS-IS level-2
       ia - IS-IS inter area, * - candidate default, U - per-user static route
       o - ODR, P - periodic downloaded static route, H - NHRP, l - LISP
       + - replicated route, % - next hop override

Gateway of last resort is 203.0.113.1 to network 0.0.0.0

S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 8 subnets, 4 masks
C        10.0.12.0/30 is directly connected, GigabitEthernet0/0/1
L        10.0.12.1/32 is directly connected, GigabitEthernet0/0/1
C        10.0.13.0/30 is directly connected, GigabitEthernet0/0/2
L        10.0.13.1/32 is directly connected, GigabitEthernet0/0/2
S        10.1.0.0/16 [1/0] via 10.0.13.2
O        10.1.1.0/24 [110/3] via 10.0.12.2, 00:14:22, GigabitEthernet0/0/1
S        10.1.1.10/32 [1/0] via 10.0.13.2
O        10.2.0.0/24 [110/3] via 10.0.13.2, 00:14:22, GigabitEthernet0/0/2
                     [110/3] via 10.0.12.2, 00:14:22, GigabitEthernet0/0/1
      203.0.113.0/24 is variably subnetted, 2 subnets, 2 masks
C        203.0.113.0/30 is directly connected, GigabitEthernet0/0/0
L        203.0.113.2/32 is directly connected, GigabitEthernet0/0/0
```

How to read it:

- **`[110/3]`** = administrative distance 110, metric 3 (for OSPF the metric is the cost).
- **`via 10.0.12.2`** is the next-hop IP; `GigabitEthernet0/0/1` is the exit interface; `00:14:22` is the route age.
- **`C`** is the connected subnet of an up/up interface. **`L`** is the **local /32** for the router's own interface address (traffic *to* the router).
- **`S*`** is a static default route. The `*` marks a **candidate default**. **Gateway of last resort** shows the default the router is using; "Gateway of last resort is not set" means unmatched packets are **dropped** (ICMP unreachable back to the source).
- **`0.0.0.0/0`** (IPv4) and **`::/0`** (IPv6) match every destination, but they are the **shortest** possible prefix, so they win only when nothing else matches.
- The **header line** with no route code (`10.0.0.0/8 is variably subnetted, 8 subnets, 4 masks`) is the classful network with a count of its subnets and different masks. It is not a route.
- Two `via` lines under one prefix with the **same [AD/metric]** = **equal-cost multipath (ECMP)**. OSPF installs up to **4** equal paths by default (`maximum-paths`).

| Route source | Code | AD |
| --- | --- | --- |
| Connected interface | C | 0 |
| Local interface address (/32 or /128) | L | 0 |
| Static (next hop or exit interface) | S | 1 |
| eBGP | B | 20 |
| EIGRP internal | D | 90 |
| OSPF (intra-area, inter-area `O IA`, external `O E1`/`O E2`) | O | 110 |
| IS-IS | i | 115 |
| RIP | R | 120 |
| EIGRP external | D EX | 170 |
| iBGP | B | 200 |
| Default route learned by DHCP (`ip address dhcp`) | S* | 254 |
| Unreachable / untrusted (never installed) | – | 255 |

### Forwarding decision order

1. **Longest prefix match.** Of all routes that contain the destination, the one with the **longest mask** wins, whatever its source or AD.
2. **Administrative distance** decides only between **different sources offering the same prefix and length**. The lower AD goes into the routing table; the other stays in its protocol's database as a backup.
3. **Metric** decides between paths **inside one protocol** (lowest OSPF cost wins).
4. **Equal metric** paths are all installed and traffic is load-shared (ECMP).

Worked examples with the table above:

| Destination | Routes that match | Route used | Why |
| --- | --- | --- | --- |
| 10.1.1.10 | /32, /24, /16, /0 | `S 10.1.1.10/32` via 10.0.13.2 | Longest prefix (/32 host route) |
| 10.1.1.200 | /24, /16, /0 | `O 10.1.1.0/24` via 10.0.12.2 | /24 beats /16 even though OSPF AD 110 > static AD 1 |
| 10.1.7.1 | /16, /0 | `S 10.1.0.0/16` via 10.0.13.2 | /16 is longer than /0 |
| 10.2.0.50 | /24, /0 | `O 10.2.0.0/24` via 10.0.13.2 and 10.0.12.2 | Two equal-cost paths: ECMP |
| 10.3.0.1 | /0 only | `S* 0.0.0.0/0` via 203.0.113.1 | Only the default matches |
| 10.0.12.1 | `L` /32, `C` /30, /0 | Delivered to R1 itself | Local /32 route for its own address is the longest match |

If R1 were also given `ip route 10.1.1.0 255.255.255.0 10.0.13.2`, that static /24 (AD 1) would **replace** the OSPF /24 (AD 110) in the table, because now both offer the **same prefix**. Use `show ip route ADDRESS` to see which entry a destination hits:

```ios
R1#show ip route 10.1.1.200
Routing entry for 10.1.1.0/24
  Known via "ospf 1", distance 110, metric 3, type intra area
  Last update from 10.0.12.2 on GigabitEthernet0/0/1, 00:14:22 ago
  Routing Descriptor Blocks:
  * 10.0.12.2, from 2.2.2.2, 00:14:22 ago, via GigabitEthernet0/0/1
      Route metric is 3, traffic share count is 1
```

### IPv6 routing table

IPv6 uses the same rules. Each route takes two lines, there is no "gateway of last resort" line, and OSPFv3 next hops are **link-local** addresses.

```ios
R1#show ipv6 route
IPv6 Routing Table - default - 10 entries
Codes: C - Connected, L - Local, S - Static, U - Per-user Static route
       B - BGP, R - RIP, H - NHRP, I1 - ISIS L1
       I2 - ISIS L2, IA - ISIS interarea, IS - ISIS summary, D - EIGRP
       EX - EIGRP external, ND - ND Default, NDp - ND Prefix, DCE - Destination
       NDr - Redirect, O - OSPF Intra, OI - OSPF Inter, OE1 - OSPF ext 1
       OE2 - OSPF ext 2, ON1 - OSPF NSSA ext 1, ON2 - OSPF NSSA ext 2
S   ::/0 [1/0]
     via 2001:DB8:FFFF::1
C   2001:DB8:0:12::/64 [0/0]
     via GigabitEthernet0/0/1, directly connected
L   2001:DB8:0:12::1/128 [0/0]
     via GigabitEthernet0/0/1, receive
C   2001:DB8:0:13::/64 [0/0]
     via GigabitEthernet0/0/2, directly connected
L   2001:DB8:0:13::1/128 [0/0]
     via GigabitEthernet0/0/2, receive
O   2001:DB8:1:1::/64 [110/3]
     via FE80::2, GigabitEthernet0/0/1
S   2001:DB8:1:1::10/128 [1/0]
     via FE80::3, GigabitEthernet0/0/2
C   2001:DB8:FFFF::/64 [0/0]
     via GigabitEthernet0/0/0, directly connected
L   2001:DB8:FFFF::2/128 [0/0]
     via GigabitEthernet0/0/0, receive
L   FF00::/8 [0/0]
     via Null0, receive
```

- **`L ... /128`** is the router's own address; **`L FF00::/8 via Null0, receive`** is the multicast range, always present.
- A packet to `2001:DB8:1:1::10` uses the **/128 host route** via FE80::3; any other address in `2001:DB8:1:1::/64` uses OSPF via FE80::2; everything else uses `::/0`.

## 3.2 Static routes

| Form | IPv4 syntax | Notes |
| --- | --- | --- |
| Next hop (recursive) | `ip route 10.1.0.0 255.255.0.0 10.0.13.2` | Router must find a route to the next hop (recursive lookup) |
| Exit interface | `ip route 10.1.0.0 255.255.0.0 GigabitEthernet0/0/2` | Shown as "directly connected". Fine on serial point-to-point; on Ethernet it ARPs for every destination and relies on proxy ARP |
| Fully specified | `ip route 10.1.0.0 255.255.0.0 GigabitEthernet0/0/2 10.0.13.2` | Interface and next hop. Best choice on Ethernet |

### 3.2.a Default route

```ios
R1(config)#ip route 0.0.0.0 0.0.0.0 203.0.113.1
R1(config)#ipv6 route ::/0 2001:DB8:FFFF::1
```

The default route appears as `S*` and sets the **gateway of last resort**.

### 3.2.b Network route

```ios
R1(config)#ip route 10.1.0.0 255.255.0.0 10.0.13.2
R1(config)#ipv6 unicast-routing
R1(config)#ipv6 route 2001:DB8:1::/48 2001:DB8:0:13::2
```

**`ipv6 unicast-routing`** must be on, or the router does not forward IPv6 packets or send router advertisements, even though IPv6 routes and addresses are configured.

### 3.2.c Host route

A host route matches **one** address: **/32** (`255.255.255.255`) in IPv4, **/128** in IPv6. Because it is the longest possible prefix, it overrides any network route.

```ios
R1(config)#ip route 10.1.1.10 255.255.255.255 10.0.13.2
R1(config)#ipv6 route 2001:DB8:1:1::10/128 GigabitEthernet0/0/2 FE80::3
```

A **link-local next hop is only unique on one link**, so IPv6 requires the exit interface with it. Without the interface IOS rejects the command with "% Interface has to be specified for a link-local nexthop".

### 3.2.d Floating static route

A floating static has a **higher AD** than the primary route, so it stays out of the table until the primary disappears.

```ios
! Primary default learned by OSPF (AD 110); backup via a second ISP
R1(config)#ip route 0.0.0.0 0.0.0.0 198.51.100.1 200
! Primary static (AD 1) and backup static (AD 5)
R1(config)#ip route 10.5.0.0 255.255.0.0 10.0.12.2
R1(config)#ip route 10.5.0.0 255.255.0.0 10.0.13.2 5
R1(config)#ipv6 route ::/0 2001:DB8:EEEE::1 200
```

- While the primary exists, the floating route is **only in the running config**, not in `show ip route`.
- When the primary is withdrawn, it appears with its AD: `S* 0.0.0.0/0 [200/0] via 198.51.100.1`.
- The AD must be **higher than the primary's AD**. Backing up OSPF with AD 100 would make the "backup" win immediately.

### When a static route disappears

- **Exit interface down**: a static route pointing to an interface (or fully specified) is removed when that interface goes down.
- **Next hop unresolvable**: a next-hop-only route is installed only while the router has a route to the next hop. If the connected subnet goes down, the route goes too.
- A static route **does not detect a dead neighbour** if the link stays up (for example, through a switch). The route stays and traffic is black-holed. IP SLA tracking (`ip route ... track N`) solves this.

Verification: `show ip route static`, `show ipv6 route static`, `show ip route 10.1.1.10`, `show running-config | include ip route`.

```ios
R1#show ip route 10.1.1.10
Routing entry for 10.1.1.10/32
  Known via "static", distance 1, metric 0
  Routing Descriptor Blocks:
  * 10.0.13.2
      Route metric is 0, traffic share count is 1
```

### Troubleshooting static routes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Route in config but not in `show ip route` | Exit interface down, or next hop not reachable | Bring the interface up; correct the next hop |
| Traffic for some hosts goes the wrong way | **Wrong mask** (for example `255.255.255.0` instead of `255.255.0.0`) | Re-enter the route with the right mask |
| "%Inconsistent address and mask" | Host bits set in the prefix (`ip route 10.1.1.10 255.255.255.0 ...`) | Use the network address, or `255.255.255.255` for a host route |
| Traceroute stops at R1 or loops | **Wrong next hop** (typo, not on a connected subnet, points back) | Point to the neighbour's address on the shared subnet |
| Ping reaches the far router but no replies come back | **Missing return route** on the far router | Add a route (or default) back to the source subnet |
| Backup route used while primary OSPF is up | **AD typo**: floating static AD is 20 or 100, below OSPF 110 | Set the AD above the primary, for example 200 |
| Floating route never takes over | Primary not withdrawn (link stays up, neighbour dead) | Track the primary with IP SLA, or use a routing protocol |
| IPv6 routes present, IPv6 traffic not forwarded | **`ipv6 unicast-routing` missing** | Enable it globally |
| IPv6 static with FE80:: next hop rejected | No exit interface given | `ipv6 route PREFIX INTERFACE FE80::x` |

## 3.3 Single-area OSPF

OSPF is a **link-state** protocol. Routers form adjacencies, flood **LSAs** into a shared **link-state database (LSDB)** for the area, and each runs SPF (Dijkstra) to compute best paths. Single-area designs put every interface in **area 0** (the backbone).

```text
          10.10.0.0/24  broadcast LAN (Gi0/0/0 on each router)
   +-------------+-------------+-------------+
   |             |             |             |
  R1 .1         R2 .2         R3 .3         R4 .4
  RID 1.1.1.1   RID 2.2.2.2   RID 3.3.3.3   RID 4.4.4.4
  pri 1         pri 1         pri 100       pri 0
   |  Gi0/0/1 10.0.15.0/30 point-to-point
  R5 .2  RID 5.5.5.5
  (R1 Gi0/0/2 = user LAN 10.1.10.0/24, passive; Gi0/0/3 = ISP 203.0.113.0/30)
```

### Configuration

```ios
R1(config)#router ospf 1
R1(config-router)#router-id 1.1.1.1
R1(config-router)#auto-cost reference-bandwidth 10000
% OSPF: Reference bandwidth is changed.
        Please ensure reference bandwidth is consistent across all routers.
R1(config-router)#network 10.10.0.0 0.0.0.255 area 0
R1(config-router)#network 10.0.15.0 0.0.0.3 area 0
R1(config-router)#network 10.1.10.0 0.0.0.255 area 0
R1(config-router)#passive-interface GigabitEthernet0/0/2
R1(config-router)#default-information originate
R1(config-router)#exit
R1(config)#ip route 0.0.0.0 0.0.0.0 203.0.113.1
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ip ospf network point-to-point
```

- **Process ID** (`router ospf 1`) is **locally significant**; it does not have to match between neighbours. The **area** must match.
- **`network ADDRESS WILDCARD area N`** enables OSPF on every interface whose IP falls in the range. `network 10.1.10.1 0.0.0.0 area 0` matches exactly one interface.
- **Interface mode** does the same without network statements: `interface Gi0/0/0` then **`ip ospf 1 area 0`**. It takes precedence over a `network` statement.
- **`passive-interface`** stops hellos (no neighbours form) but still **advertises the subnet**. Use it on user LANs. `passive-interface default` plus `no passive-interface Gi0/0/1` is the reverse approach.
- **`default-information originate`** advertises a default route into OSPF **only if the router has one** in its table (add `always` to advertise it regardless). Other routers see it as **`O*E2 0.0.0.0/0`**.
- **Cost = reference bandwidth ÷ interface bandwidth** (integer, minimum 1). The default reference is **100 Mbps**, so FastEthernet, GigabitEthernet and 10 GigabitEthernet all cost **1**. Set `auto-cost reference-bandwidth` (in Mbps) **the same on every router**, or override per interface with `ip ospf cost N`.

| Link | Cost, reference 100 (default) | Cost, reference 10000 |
| --- | --- | --- |
| 10 Mbps | 10 | 1000 |
| 100 Mbps | 1 | 100 |
| 1 Gbps | 1 | 10 |
| 10 Gbps | 1 | 1 |

### 3.3.d Router ID

The router ID (RID) is a **32-bit number in dotted-decimal** that names the router in OSPF. Chosen in this order when the process starts:

1. The **`router-id`** command.
2. The **highest IPv4 address on an up/up loopback** interface.
3. The **highest IPv4 address on an up/up (active) physical interface**.

The RID does not have to be reachable or advertised. It is **not changed while the process runs**: after changing it, IOS prints "% OSPF: Reload or use "clear ip ospf process" command, for this to take effect". **RIDs must be unique**; a duplicate stops adjacencies and logs `%OSPF-4-DUP_RTRID_NBR`.

### 3.3.a Neighbor adjacencies

Hellos go to **224.0.0.5** (AllSPFRouters). On a broadcast segment, DROTHERs send updates to **224.0.0.6** (AllDRouters: the DR and BDR), and the DR floods them back out to 224.0.0.5. OSPF runs directly over IP as **protocol 89**.

| Parameter | Must match for adjacency |
| --- | --- |
| Area ID | Yes |
| Subnet and subnet mask | Yes (both interfaces in the same subnet) |
| Hello and dead timers | Yes |
| Network type | Not checked, but a mismatch changes timers or DR behaviour and breaks routing |
| Interface MTU | Yes (otherwise stuck in ExStart/Exchange; `ip ospf mtu-ignore` bypasses it) |
| Authentication | Yes (excluded from the v2.0 objectives) |
| Stub area flag | Yes |
| Router ID | Must be **unique**, not equal |
| Process ID, priority, cost | No |

| State | What happens |
| --- | --- |
| Down | No hello received from the neighbour within the dead interval |
| Init | A hello arrived, but it does not list my RID yet (one-way) |
| 2-Way | Each router sees its own RID in the other's hello. **DR/BDR election happens here.** DROTHER to DROTHER stops here (normal) |
| ExStart | Master and slave chosen (higher RID is master) for the database exchange |
| Exchange | Database description (DBD) packets summarise each LSDB |
| Loading | Link-state requests (LSR) for missing LSAs; updates (LSU) answer them |
| Full | LSDBs synchronised. Routes can be calculated |

**LSA types at CCNA level**: **Type 1 (Router LSA)** is created by every router and lists its links and costs; flooded within the area. **Type 2 (Network LSA)** is created by the **DR** for each multi-access segment and lists the attached routers. `default-information originate` creates a Type 5 (external) LSA.

### 3.3.c Broadcast networks: DR/BDR election

On broadcast (Ethernet) segments OSPF elects a **Designated Router** and a **Backup DR** to reduce flooding. Every router forms a **Full** adjacency only with the DR and BDR.

- **Highest interface priority** wins (`ip ospf priority 0-255`, **default 1**). Then **highest RID**.
- **Priority 0** = never DR or BDR (shows as DROTHER).
- **Non-preemptive**: a better router that joins later does **not** take over. If the DR fails, the BDR becomes DR and a new BDR is elected. To force a new election, `clear ip ospf process` on the routers.
- If every router on a segment has priority 0, no DR is elected and neighbours stay in 2-Way: no routes are exchanged.

In the topology (all routers started together), R3 (priority 100) is DR. R1 and R2 tie on priority 1, so the higher RID **2.2.2.2 (R2) is BDR**. R1 and R4 are DROTHERs and stay **2WAY** with each other.

```ios
R1#show ip ospf neighbor

Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           1   FULL/BDR        00:00:37    10.10.0.2       GigabitEthernet0/0/0
3.3.3.3         100   FULL/DR         00:00:34    10.10.0.3       GigabitEthernet0/0/0
4.4.4.4           0   2WAY/DROTHER    00:00:39    10.10.0.4       GigabitEthernet0/0/0
5.5.5.5           0   FULL/  -        00:00:35    10.0.15.2       GigabitEthernet0/0/1
```

The State column shows **the neighbour's** role (FULL/DR means "full with the DR"). `FULL/  -` = point-to-point, no DR.

### 3.3.b Point-to-point networks

**`ip ospf network point-to-point`** on both ends of a router-to-router Ethernet link removes the DR/BDR election and the wait timer, so the adjacency forms faster and no Type 2 LSA is needed. Serial links (HDLC/PPP) are point-to-point by default.

| Network type | DR/BDR election | Hello / Dead |
| --- | --- | --- |
| Broadcast (Ethernet default) | Yes | 10 / 40 s |
| Point-to-point (serial default, or configured) | No | 10 / 40 s |
| Non-broadcast (NBMA) | Yes | 30 / 120 s |
| Point-to-multipoint | No | 30 / 120 s |
| Loopback | No (advertised as a /32 host route) | – |

### Verification

```ios
R1#show ip ospf interface brief
Interface    PID   Area            IP Address/Mask    Cost  State Nbrs F/C
Gi0/0/2      1     0               10.1.10.1/24       10    DR    0/0
Gi0/0/1      1     0               10.0.15.1/30       10    P2P   1/1
Gi0/0/0      1     0               10.10.0.1/24       10    DROTH 2/3
```

`Nbrs F/C` = Full / total neighbours. On Gi0/0/0, R1 has 3 neighbours and is Full with 2 (the DR and BDR). Gi0/0/2 is passive, so it has no neighbours. An interface missing from this list is not in OSPF (wrong `network` statement).

```ios
R1#show ip ospf interface GigabitEthernet0/0/0
GigabitEthernet0/0/0 is up, line protocol is up
  Internet Address 10.10.0.1/24, Area 0, Attached via Network Statement
  Process ID 1, Router ID 1.1.1.1, Network Type BROADCAST, Cost: 10
  Transmit Delay is 1 sec, State DROTHER, Priority 1
  Designated Router (ID) 3.3.3.3, Interface address 10.10.0.3
  Backup Designated router (ID) 2.2.2.2, Interface address 10.10.0.2
  Timer intervals configured, Hello 10, Dead 40, Wait 40, Retransmit 5
    Hello due in 00:00:04
  Neighbor Count is 3, Adjacent neighbor count is 2
    Adjacent with neighbor 3.3.3.3  (Designated Router)
    Adjacent with neighbor 2.2.2.2  (Backup Designated Router)
  Suppress hello for 0 neighbor(s)
```

A passive interface shows "No Hellos (Passive interface)" in this output.

```ios
R1#show ip protocols
Routing Protocol is "ospf 1"
  Outgoing update filter list for all interfaces is not set
  Incoming update filter list for all interfaces is not set
  Router ID 1.1.1.1
  It is an autonomous system boundary router
  Number of areas in this router is 1. 1 normal 0 stub 0 nssa
  Maximum path: 4
  Routing for Networks:
    10.0.15.0 0.0.0.3 area 0
    10.1.10.0 0.0.0.255 area 0
    10.10.0.0 0.0.0.255 area 0
  Passive Interface(s):
    GigabitEthernet0/0/2
  Routing Information Sources:
    Gateway         Distance      Last Update
    2.2.2.2              110      00:12:04
    3.3.3.3              110      00:12:04
    4.4.4.4              110      00:12:04
    5.5.5.5              110      00:12:09
  Distance: (default is 110)
```

R1 is an **ASBR** because `default-information originate` injects an external route. On R5:

```ios
R5#show ip route ospf
Gateway of last resort is 10.0.15.1 to network 0.0.0.0

O*E2  0.0.0.0/0 [110/1] via 10.0.15.1, 00:12:40, GigabitEthernet0/0/1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
O        10.1.10.0/24 [110/20] via 10.0.15.1, 00:12:40, GigabitEthernet0/0/1
O        10.10.0.0/24 [110/20] via 10.0.15.1, 00:12:40, GigabitEthernet0/0/1
```

Cost 20 = R5's Gi0/0/1 (10) + R1's outgoing LAN interface (10), with reference bandwidth 10000 on every router. The E2 default keeps its seed metric of **1** everywhere.

```ios
R1#show ip ospf database

            OSPF Router with ID (1.1.1.1) (Process ID 1)

                Router Link States (Area 0)

Link ID         ADV Router      Age         Seq#       Checksum Link count
1.1.1.1         1.1.1.1         412         0x80000006 0x00A1B2 4
2.2.2.2         2.2.2.2         415         0x80000004 0x003C4D 1
3.3.3.3         3.3.3.3         418         0x80000005 0x0072E1 1
4.4.4.4         4.4.4.4         409         0x80000003 0x00D90F 1
5.5.5.5         5.5.5.5         420         0x80000004 0x0018A6 2

                Net Link States (Area 0)

Link ID         ADV Router      Age         Seq#       Checksum
10.10.0.3       3.3.3.3         418         0x80000003 0x00F00D

                Type-5 AS External Link States

Link ID         ADV Router      Age         Seq#       Checksum Tag
0.0.0.0         1.1.1.1         410         0x80000001 0x00B3C1 1
```

One **Type 1** per router, one **Type 2** for the LAN (Link ID = the **DR's interface IP**, advertised by the DR 3.3.3.3), and the Type 5 default from R1.

### Adjacency troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| No neighbour; `show ip ospf interface` says "No Hellos (Passive interface)" | **Passive interface** on a transit link | `no passive-interface INTERFACE` |
| No neighbour; debug/log shows a mismatched area | **Area mismatch** (area 0 vs area 1) | Put both interfaces in the same area |
| No neighbour; "Mismatched hello parameters" with different Mask values | **Subnet/mask mismatch** | Fix the IP addressing |
| No neighbour; "Mismatched hello parameters" with different Hello/Dead values | **Timer mismatch** (`ip ospf hello-interval` / `dead-interval`) | Match the timers, or remove them on both sides |
| `%OSPF-4-DUP_RTRID_NBR` in the log; no adjacency | **Duplicate router ID** | Unique `router-id`, then `clear ip ospf process` |
| Neighbour stuck in **EXSTART/EXCHANGE** | **MTU mismatch** | Match `ip mtu` (or `ip ospf mtu-ignore`) |
| FULL on one side expecting a DR, routes missing over the link | **Network type mismatch** (broadcast vs point-to-point) | Same `ip ospf network` type on both ends |
| Neighbours stuck at 2-Way on a LAN, nobody Full | Every router has **priority 0** (no DR) | Give at least one router priority above 0 |
| Interface missing from `show ip ospf interface brief` | `network` statement wildcard does not cover it | Correct the statement or use `ip ospf 1 area 0` |

### OSPFv3 for IPv6

OSPFv3 works the same way (areas, DR/BDR, states, cost), with these differences:

- Requires **`ipv6 unicast-routing`**. Without it IOS refuses to start the process.
- Enabled **per interface**; there is no `network` command.
- The RID is still a **32-bit dotted-decimal** value. If the router has **no IPv4 address**, it cannot pick one, so you **must configure `router-id`** manually.
- Hellos are sourced from **link-local addresses**; neighbours and **next hops are link-local** (FE80::).
- Multicast: **FF02::5** (all OSPF routers) and **FF02::6** (DR/BDR).

```ios
R1(config)#ipv6 unicast-routing
R1(config)#ipv6 router ospf 1
R1(config-rtr)#router-id 1.1.1.1
R1(config-rtr)#passive-interface GigabitEthernet0/0/2
R1(config-rtr)#exit
R1(config)#interface GigabitEthernet0/0/0
R1(config-if)#ipv6 address 2001:DB8:10::1/64
R1(config-if)#ipv6 ospf 1 area 0
```

Current IOS XE syntax (the `router ospfv3` style):

```ios
R1(config)#router ospfv3 1
R1(config-router)#router-id 1.1.1.1
R1(config-router)#address-family ipv6 unicast
R1(config-router-af)#passive-interface GigabitEthernet0/0/2
R1(config-router-af)#exit-address-family
R1(config-router)#exit
R1(config)#interface GigabitEthernet0/0/0
R1(config-if)#ospfv3 1 ipv6 area 0
```

```ios
R1#show ipv6 ospf neighbor

            OSPFv3 Router with ID (1.1.1.1) (Process ID 1)

Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
2.2.2.2           1   FULL/BDR        00:00:36    3               GigabitEthernet0/0/0
3.3.3.3         100   FULL/DR         00:00:33    3               GigabitEthernet0/0/0
4.4.4.4           0   2WAY/DROTHER    00:00:38    3               GigabitEthernet0/0/0
5.5.5.5           0   FULL/  -        00:00:31    4               GigabitEthernet0/0/1
```

`show ospfv3 neighbor` gives the same table under an "OSPFv3 1 address-family ipv6 (router-id 1.1.1.1)" header. The neighbour's link-local address is shown in `show ipv6 ospf neighbor detail` and as the `via FE80::...` next hop in `show ipv6 route ospf`.

## 3.4 First hop redundancy (HSRP and VRRP)

Hosts have **one** default gateway. If that router fails, they lose everything off-subnet. An **FHRP** lets two or more routers share a **virtual IP (VIP)** and **virtual MAC**. Hosts use the VIP as their gateway. One router forwards; the other takes over if hellos stop. After a failover the new forwarder sends a **gratuitous ARP** so switches relearn the virtual MAC; hosts keep the same ARP entry.

### HSRP

```ios
R1(config)#interface GigabitEthernet0/0/0
R1(config-if)#ip address 10.1.10.2 255.255.255.0
R1(config-if)#standby version 2
R1(config-if)#standby 10 ip 10.1.10.1
R1(config-if)#standby 10 priority 110
R1(config-if)#standby 10 preempt
```

R2 uses `ip address 10.1.10.3 255.255.255.0`, `standby version 2` and `standby 10 ip 10.1.10.1` (default priority 100). Highest priority becomes **Active**; on a tie the **highest interface IP** wins.

```ios
R1#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/0     10   110 P Active  local           10.1.10.3       10.1.10.1

R2#show standby brief
                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/0/0     10   100   Standby 10.1.10.2       local           10.1.10.1
```

R1 is **Active** (forwards traffic sent to the VIP); R2 is **Standby**. `local` means "this router".

```ios
R1#show standby
GigabitEthernet0/0/0 - Group 10 (version 2)
  State is Active
    2 state changes, last state change 00:21:15
  Virtual IP address is 10.1.10.1
  Active virtual MAC address is 0000.0c9f.f00a (MAC In Use)
    Local virtual MAC address is 0000.0c9f.f00a (v2 default)
  Hello time 3 sec, hold time 10 sec
    Next hello sent in 1.248 secs
  Preemption enabled
  Active router is local
  Standby router is 10.1.10.3, priority 100 (expires in 9.312 sec)
  Priority 110 (configured 110)
  Group name is "hsrp-Gi0/0/0-10" (default)
```

Group 10 is 0x00A, so the v2 virtual MAC is `0000.0c9f.f00a` (v1 would be `0000.0c07.ac0a`).

Interpreting failures:

- **R1 fails**: R2 misses hellos for the **10 s hold time**, logs `%HSRP-5-STATECHANGE: GigabitEthernet0/0/0 Grp 10 state Standby -> Active`, and shows `Active local`, `Standby unknown`.
- **R1 comes back**: with `standby 10 preempt` on R1, it takes Active back because its priority is higher. **Without preempt, R2 stays Active** even though R1 has the higher priority.
- **Interface tracking** (`standby 10 track 1 decrement 20`) lowers R1's priority when its uplink fails. The other router takes over only if **it has preempt** configured.
- **Both routers show Active** (`Active local`, `Standby unknown` on both): **hellos are not reaching each other**. Check the VLAN/link between them, an ACL blocking the HSRP multicast, a **version mismatch** (v1 and v2 use different multicast addresses), or a **group number mismatch**.
- **Mismatched VIP**: the routers disagree on the virtual IP; hosts configured with the "wrong" VIP have no gateway when that router is not Active. Configure the same VIP on both.
- A third router in the group stays in **Listen**: only one Active and one Standby exist per group.

| HSRP state | Meaning |
| --- | --- |
| Initial | HSRP is starting (just configured or the interface just came up) |
| Learn | Has not learned the VIP yet and has not heard a hello from the Active router |
| Listen | Knows the VIP; neither Active nor Standby; listens for hellos |
| Speak | Sends hellos and takes part in the Active/Standby election |
| Standby | Next in line; takes over if the Active router's hellos stop |
| Active | Forwards traffic sent to the virtual MAC and answers ARP for the VIP |

### VRRP

VRRPv3 (**RFC 5798**) is the open standard and supports IPv4 and IPv6. On IOS XE, enable v3 syntax with `fhrp version vrrp v3`.

```ios
R1(config)#fhrp version vrrp v3
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ip address 10.1.20.2 255.255.255.0
R1(config-if)#vrrp 20 address-family ipv4
R1(config-if-vrrp)#address 10.1.20.1 primary
R1(config-if-vrrp)#priority 120
```

Classic IOS (VRRPv2) uses `vrrp 20 ip 10.1.20.1` and `vrrp 20 priority 120` on the interface.

```ios
R1#show vrrp brief
  Interface          Grp  A-F Pri  Time Own Pre State   Master addr/Group addr
  Gi0/0/1             20 IPv4 120     0  N   Y  MASTER  10.1.20.2(local) 10.1.20.1

R2#show vrrp brief
  Interface          Grp  A-F Pri  Time Own Pre State   Master addr/Group addr
  Gi0/0/1             20 IPv4 100  3609  N   Y  BACKUP  10.1.20.2 10.1.20.1
```

R1 is **Master** (forwards); R2 is **Backup** and will take over after the **master down interval** of 3609 ms (3 × 1 s advertisements + skew). `Own N` = not the address owner; `Pre Y` = preemption on (the default).

```ios
R2#show vrrp
GigabitEthernet0/0/1 - Group 20 - Address-Family IPv4
  State is BACKUP
  State duration 18 mins 4.211 secs
  Virtual IP address is 10.1.20.1
  Virtual MAC address is 0000.5E00.0114
  Advertisement interval is 1000 msec
  Preemption enabled
  Priority is 100
  Master Router is 10.1.20.2, priority is 120
  Master Advertisement interval is 1000 msec (learned)
  Master Down interval is 3609 msec (expires in 2771 msec)
```

VRID 20 is 0x14, so the virtual MAC is `0000.5E00.0114`. If the VIP equals a router's real interface address, that router is the **address owner**, gets priority **255** and is always Master when up. Both routers showing MASTER means advertisements are not reaching each other (same causes as HSRP).

| Feature | HSRP | VRRP |
| --- | --- | --- |
| Standard | Cisco proprietary | Open standard (VRRPv3 RFC 5798) |
| Versions | v1 (groups 0–255), v2 (groups 0–4095, IPv6) | v2 (IPv4), v3 (IPv4 and IPv6) |
| Multicast address | v1 224.0.0.2, v2 224.0.0.102 (UDP 1985) | 224.0.0.18 (IP protocol 112) |
| Virtual MAC | v1 `0000.0c07.acXX`, v2 `0000.0c9f.fXXX` | `0000.5e00.01XX` (XX = VRID) |
| Default priority | 100 | 100 (255 = address owner) |
| Preemption default | **Disabled** | **Enabled** |
| Timers | Hello 3 s, hold 10 s | Advertisement 1 s, master down about 3.6 s |
| Roles | Active / Standby | Master / Backup |
| VIP can be a real interface IP | No | Yes (that router is the owner) |
| Load sharing | Different groups on different VLANs | Different groups on different VLANs |

**GLBP** (Cisco) is a third FHRP that load-balances one VIP across up to four routers by answering ARP with different virtual MACs; it is not on the v2.0 objectives.

## Exam patterns

| Question pattern | Pick this |
| --- | --- |
| Several routes match the destination | The longest prefix (most specific) wins |
| Same prefix from static and OSPF | Static, because AD 1 beats 110 |
| OSPF /24 and static /16 both match | OSPF /24: prefix length beats AD |
| AD of OSPF | 110 |
| `[110/3]` in a route entry | AD 110, cost 3 |
| Code `L` in the IPv4 table | /32 local route for the router's own interface IP |
| `O*E2 0.0.0.0/0` | Default route learned from OSPF (external type 2) |
| "Gateway of last resort is not set" | No default route; unmatched packets are dropped |
| Two `via` lines with equal metric | ECMP; traffic is load-shared |
| IPv4 static default route | `ip route 0.0.0.0 0.0.0.0 NEXT-HOP` |
| Host route mask, IPv4 / IPv6 | /32 (`255.255.255.255`) / /128 |
| Backup static for an OSPF route | Floating static with AD above 110, for example 200 |
| IPv6 static with FE80:: next hop | Must include the exit interface |
| IPv6 routes configured but not forwarded | `ipv6 unicast-routing` is missing |
| Static route vanished from the table | Exit interface down or next hop unreachable |
| Ping fails though the forward route is correct | Missing return route on the far router |
| OSPF router ID selection order | `router-id`, highest loopback IP, highest active interface IP |
| Apply a changed OSPF router ID | `clear ip ospf process` (or reload) |
| OSPF hello/dead on broadcast and point-to-point | 10 / 40 seconds |
| Default OSPF interface priority | 1 (range 0–255) |
| OSPF priority 0 | Never DR or BDR |
| DR election tie-breaker | Highest router ID |
| Better router joins after DR elected | Nothing changes; election is non-preemptive |
| Two DROTHERs in 2WAY/DROTHER | Normal |
| Remove DR/BDR election on a router link | `ip ospf network point-to-point` |
| Neighbour stuck in EXSTART/EXCHANGE | MTU mismatch |
| No adjacency, "Mismatched hello parameters" | Hello/dead timer or subnet mask mismatch |
| Does the OSPF process ID need to match? | No, it is locally significant |
| OSPF multicast all routers / DR and BDR | 224.0.0.5 / 224.0.0.6 |
| OSPF cost formula | Reference bandwidth ÷ interface bandwidth (default reference 100 Mbps) |
| 1 Gbps and 10 Gbps links both cost 1 | Raise `auto-cost reference-bandwidth` on every router |
| Advertise a default route into OSPF | `default-information originate` |
| Advertise a LAN but send no hellos on it | `passive-interface` |
| OSPFv3 router with no IPv4 addresses | Configure a 32-bit `router-id` manually |
| OSPFv3 neighbour addresses and next hops | Link-local (FE80::) |
| HSRP default priority and preemption | 100, preemption disabled |
| HSRP v1 / v2 multicast | 224.0.0.2 / 224.0.0.102, UDP 1985 |
| VRRP multicast and transport | 224.0.0.18, IP protocol 112 |
| VRRP virtual MAC format | `0000.5e00.01XX` (XX = VRID in hex) |
| VRRP priority 255 | Address owner: VIP is its real interface IP |
| Both HSRP routers show Active | Hellos are not reaching each other |
| Higher-priority router recovers but stays Standby | Preempt not configured on it |

## Exam traps

- **AD only compares routes for the identical prefix.** A static /16 (AD 1) does not beat an OSPF /24 (AD 110) for an address inside the /24. Do longest match first, then AD.
- **The default route is the least specific route.** `0.0.0.0/0` is used only when nothing longer matches, even though a static default has AD 1.
- **A floating static must use an AD higher than the route it protects.** AD 100 behind OSPF (110) takes over immediately; AD 5 behind OSPF does too. Use 200 or similar.
- **A static route does not notice a dead neighbour.** If the Ethernet link stays up, the next hop still resolves and traffic is black-holed. Only interface-down or an unresolvable next hop removes it.
- **IPv6 link-local next hops need an exit interface.** `ipv6 route ::/0 FE80::1` is rejected; `ipv6 route ::/0 Gi0/0/0 FE80::1` works.
- **OSPF DR election is not preemptive.** Raising a router's priority does nothing until the DR fails or the process is cleared. Priority 0 means never DR.
- **2WAY/DROTHER between two DROTHERs is healthy.** Only adjacencies with the DR and BDR go to Full on a broadcast segment.
- **A new OSPF router ID needs `clear ip ospf process`.** The command is accepted at once but the old RID stays in use until the process restarts.
- **Stuck in ExStart/Exchange means MTU, not area or timers.** Area, subnet and timer mismatches stop the neighbour before 2-Way.
- **HSRP preemption is off by default; VRRP preemption is on.** In HSRP the higher-priority router stays Standby after recovering unless `standby N preempt` is set.

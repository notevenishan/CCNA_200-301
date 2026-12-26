# Last-Day Cheat Sheet (200-301 v2.0)

## Ports and protocols

| Port | Protocol | Port | Protocol |
| --- | --- | --- | --- |
| 20/21 | FTP (TCP) | 161/162 | SNMP / SNMP trap (UDP) |
| **22** | **SSH, SCP, SFTP** | **443** | **HTTPS** |
| 23 | Telnet | **500** | **IKE / ISAKMP** (UDP) |
| 25 | SMTP | **514** | **Syslog** (UDP) |
| **49** | **TACACS+** (TCP) | 830 | NETCONF over SSH |
| **53** | **DNS** (UDP, TCP for large replies) | **1812/1813** | **RADIUS** auth / accounting (UDP) |
| **67/68** | **DHCP** server / client (UDP) | 1985 | HSRP (UDP) |
| 69 | TFTP (UDP) | 3389 | RDP |
| 80 | HTTP | **4500** | **IPsec NAT-T** (UDP) |
| 123 | NTP (UDP) | 5246/5247 | CAPWAP control / data (UDP) |

IP protocol numbers: ICMP 1, TCP 6, UDP 17, GRE 47, **ESP 50**, **AH 51**, OSPF 89, VRRP 112.

## Subnetting in one breath

| Prefix | /25 | /26 | /27 | /28 | /29 | /30 | /31 | /32 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Last-octet mask | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |
| Block size | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
| Usable hosts | 126 | 62 | 30 | 14 | 6 | 2 | 2 (p2p) | 1 |

- Block size = 256 − interesting mask octet. The network starts on a multiple of the block; the broadcast is the next network minus one.
- Usable hosts = 2^h − 2. /23 = 510, /22 = 1022, /21 = 2046, /20 = 4094.
- Private: `10.0.0.0/8`, `172.16.0.0/12` (172.16–172.31), `192.168.0.0/16`. APIPA `169.254.0.0/16` means DHCP failed.
- Wildcard = 255.255.255.255 − mask. /24 → 0.0.0.255, /30 → 0.0.0.3.

## IPv6 in one breath

- 128 bits, eight hextets. Drop leading zeros in each hextet; replace **one** run of all-zero hextets with `::`.
- GUA `2000::/3`, ULA `FC00::/7` (FD in practice), link-local `FE80::/10` (automatic on every IPv6 interface), multicast `FF00::/8`, loopback `::1`.
- LAN = **/64**, point-to-point = /127, site = /48.
- **Modified EUI-64**: split the MAC in half, insert `FFFE`, flip the 7th bit (0x02) of the first byte. `0050.56ab.cdef` → `0250:56ff:feab:cdef`.
- SLAAC uses router advertisements (needs `ipv6 unicast-routing` on the router). Stateless DHCPv6 adds DNS; stateful DHCPv6 assigns the address.

## Route selection

| Route source | AD |
| --- | --- |
| Connected / local | 0 |
| Static | 1 |
| eBGP | 20 |
| EIGRP | 90 |
| OSPF | 110 |
| RIP | 120 |
| iBGP | 200 |

1. **Longest prefix match** wins, always.
2. Same prefix from different sources: **lowest AD**.
3. Same prefix and source: **lowest metric** (equal metrics = ECMP).

- Floating static: same prefix, AD higher than the primary (e.g. `ip route 0.0.0.0 0.0.0.0 198.51.100.1 200`).
- IPv6 static to a link-local next hop needs the exit interface: `ipv6 route ::/0 g0/0 FE80::1`.

## The show command that answers it

| Question | Command |
| --- | --- |
| Interface up? IP? | `show ip interface brief` |
| Errors, duplex, speed, CRC, collisions | `show interfaces g0/1` |
| Port status, VLAN, err-disabled | `show interfaces status` |
| Which VLAN is a port in? | `show vlan brief` |
| Trunk up? Native and allowed VLANs | `show interfaces trunk` |
| EtherChannel bundled? | `show etherchannel summary` (P = bundled, s = suspended, D = down) |
| Who is root? Port roles and states | `show spanning-tree vlan 10` |
| What is plugged in where? | `show cdp neighbors detail` / `show lldp neighbors detail` |
| Where is this MAC? | `show mac address-table address 0050.56ab.cdef` |
| Next hop for a packet | `show ip route 10.2.2.9` |
| OSPF neighbours and states | `show ip ospf neighbor` / `show ospfv3 neighbor` |
| OSPF interface, cost, DR, timers | `show ip ospf interface brief` |
| Which router is the gateway? | `show standby brief` / `show vrrp brief` |
| NAT working? | `show ip nat translations` / `show ip nat statistics` |
| ACL matching? | `show access-lists` (hit counters) |
| DHCP leases | `show ip dhcp binding` / `show ip dhcp pool` |
| Port security | `show port-security interface g1/0/5` |
| PoE draw | `show power inline` |
| Recent events | `show logging` |

## Switching

- Access port: `switchport mode access`, `switchport access vlan 10`, `switchport voice vlan 20`.
- Trunk: `switchport mode trunk`, `switchport trunk native vlan 99`, `switchport trunk allowed vlan add 30` (**without `add` the list is replaced**). `switchport nonegotiate` turns off DTP. DTP auto + auto = access.
- LACP: active + active or active + passive. PAgP: desirable + desirable or desirable + auto. `on` only with `on`. Members must match speed, duplex, mode and VLANs.
- SVI up/up needs: the VLAN exists, an access or trunk port in that VLAN is up and forwarding, and `no shutdown`. Routing between SVIs needs `ip routing`.
- PoE: 802.3af 15.4 W, 802.3at (PoE+) 30 W, 802.3bt 60 W / 90 W (at the switch port).

## Spanning tree

- Root = lowest bridge ID (priority, then MAC). Priority in multiples of **4096**; default 32768 + VLAN ID. `root primary` → 24576, `root secondary` → 28672.
- Root port: lowest cost to root, then lowest sender BID, then lowest sender port ID. Costs: 10 Gb 2, 1 Gb 4, 100 Mb 19.
- RSTP roles: root, designated, alternate (backup path to root), backup. States: discarding, learning, forwarding.
- **PortFast**: edge port goes straight to forwarding. **BPDU guard**: err-disable if a BPDU arrives. **Root guard**: superior BPDU → root-inconsistent (blocked). **Loop guard**: BPDUs stop arriving on a non-designated port → loop-inconsistent.

## OSPF

- Adjacency must match: area, subnet and mask, hello/dead (10/40 on broadcast and p2p), network type compatibility, MTU (else stuck in **ExStart/Exchange**); router IDs must be unique. Passive interfaces form no neighbours.
- States: Down → Init → 2-Way → ExStart → Exchange → Loading → **Full**. DROTHER to DROTHER stays **2-Way**: normal.
- Router ID: `router-id` command, else highest loopback IP, else highest active interface IP. Changes need `clear ip ospf process`.
- DR election: highest priority (default 1, 0 = never), then highest RID. Not preemptive. `ip ospf network point-to-point` removes it.
- Cost = 100 Mbps / bandwidth (so 100M, 1G and 10G all cost 1 unless `auto-cost reference-bandwidth` is raised).
- OSPFv3: per-interface `ospfv3 1 ipv6 area 0` (or `ipv6 ospf 1 area 0`), needs a manual router ID if the router has no IPv4 address; neighbours use link-local addresses.

## FHRP

| | HSRP | VRRP |
| --- | --- | --- |
| Standard | Cisco | IETF (RFC 5798) |
| Roles | Active / standby | Master / backup |
| Default priority | 100 | 100 (255 = address owner) |
| Preempt by default | No | Yes |
| Virtual MAC | `0000.0c07.acXX` (v1), `0000.0c9f.fXXX` (v2) | `0000.5e00.01XX` |
| Multicast | 224.0.0.2 (v1), 224.0.0.102 (v2) | 224.0.0.18 |

- Both routers show Active/Master: they cannot hear each other's hellos (VLAN, ACL or group/version mismatch).

## Services

- DHCP: Discover, Offer, Request, Ack (**DORA**). Relay: `ip helper-address <server>` on the **client-facing** interface or SVI. Exclusions are global: `ip dhcp excluded-address`.
- DNS: **A** name→IPv4, **AAAA** name→IPv6, **CNAME** alias→name, **MX** mail server for a domain (points to a name), **NS** authoritative server, **PTR** IP→name (reverse).
- NAT: inside local (private, real), inside global (public, translated). PAT = `overload`. Mark `ip nat inside` and `ip nat outside`.
- SCP: `ip scp server enable` plus SSH and a privilege-15 user; `copy running-config scp://admin@10.9.9.30/r1.cfg`; check images with `verify /md5`.

## Security

- `enable secret` (hashed) beats `enable password`. `service password-encryption` is weak type 7 only.
- SSH: hostname, `ip domain name`, `crypto key generate rsa modulus 2048`, `ip ssh version 2`, `login local`, `transport input ssh`.
- AAA: `aaa new-model`; `aaa authentication login default group tacacs+ local`. Local is used only if TACACS+ is **unreachable**, not if it rejects the login.
- TACACS+: TCP 49, encrypts the whole body, separates authentication/authorization/accounting, device admin. RADIUS: UDP 1812/1813, encrypts only the password, combines authN/authZ, network access (802.1X).
- ACLs: standard 1–99/1300–1999 (source only, place near the **destination**); extended 100–199/2000–2699 (place near the **source**). Top-down, first match, **implicit deny any** at the end.
- IPsec: IKE (UDP 500) builds the tunnel; **ESP** (IP 50) encrypts and authenticates; **AH** (IP 51) authenticates only, no encryption, breaks with NAT. **Tunnel mode** protects the whole original packet (site-to-site); **transport mode** protects the payload only.
- Layer 2: **DHCP snooping** (trust only the port toward the real server) → **DAI** uses its binding table. **Storm control** caps broadcast/multicast. **RA guard** blocks rogue IPv6 router advertisements. **Port security** violation modes: protect (drop silently), restrict (drop, log, count), shutdown (err-disable, the default).

## AI and operations

- **Generative AI** answers one prompt. **Agentic AI** pursues a goal: it plans, calls tools (APIs, MCP servers), observes results and repeats. Guardrails: least privilege (read-only accounts), human approval for changes, staged rollout, backup and rollback.
- Prompt components: **data classification** (mask secrets, use an approved service), **persona** (role and audience), **instructions** (task, platform and release, evidence, scope), **output format** (commands only, table, JSON with named fields).
- Management approaches: device-based (CLI box by box), cloud-based (Meraki dashboard), controller-based (Catalyst Center, WLC), automation-based (scripts, Ansible), infrastructure as code (declarative files in Git, reviewed and pipelined).
- SNMP: manager polls agents (UDP 161), agents send traps/informs (UDP 162; informs are acknowledged). v2c = community strings in clear text; **v3 authPriv** = authentication + encryption.
- Ansible: agentless, SSH, YAML playbooks, push model. `cisco.ios.ios_command` runs show commands; `cisco.ios.ios_config` changes config.
- Syslog `%FACILITY-SEVERITY-MNEMONIC`: 0 emergencies, 1 alerts, 2 critical, 3 errors, 4 warnings, 5 notifications, 6 informational, 7 debugging ("Every Awesome Cisco Engineer Will Need Ice cream Daily"). `logging trap warnings` sends 0–4.

## Wireless

- 2.4 GHz non-overlapping channels: **1, 6, 11**. 5 GHz: many 20 MHz channels, DFS on some. 6 GHz (Wi-Fi 6E/7): WPA3 or OWE required.
- WPA2: AES-CCMP, PSK or 802.1X. **WPA3**: SAE replaces PSK (Personal), 192-bit option (Enterprise), PMF mandatory. OWE = encrypted open networks.
- RSSI closer to 0 is stronger (−65 dBm good, −85 dBm poor). SNR = signal − noise; aim for 25 dB or more. +3 dB doubles power, +10 dB is ten times.
- Interference: co-channel (same channel), adjacent-channel (overlapping), and non-Wi-Fi sources (microwaves, Bluetooth, cordless phones, radar on DFS channels).

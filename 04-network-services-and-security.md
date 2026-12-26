# Domain 4 – Network Services and Security (20%)

## 4.1 Local users, SSH and AAA

### Local usernames and secrets

```ios
R1(config)#enable algorithm-type scrypt secret En@ble-2026
R1(config)#username admin privilege 15 algorithm-type scrypt secret Adm1n-2026
R1(config)#username helpdesk privilege 1 algorithm-type sha256 secret H3lp-2026
R1(config)#service password-encryption
```

| Type | How it is stored | Use |
| --- | --- | --- |
| 0 | Clear text | Never |
| 7 | **Reversible** Cisco obfuscation (`service password-encryption`) | Only hides `password` commands from shoulder-surfing |
| 5 | MD5 hash | Legacy `secret` |
| 8 | PBKDF2 with SHA-256 (`algorithm-type sha256`) | Good |
| 9 | scrypt (`algorithm-type scrypt`) | **Best** |

- **`secret`** is hashed; **`password`** is clear text (type 0) until `service password-encryption` turns it into **type 7**, which tools reverse instantly.
- If both `enable secret` and `enable password` exist, **`enable secret` wins**.
- **Privilege levels** run 0–15. **Level 1** is user EXEC (`R1>`); **level 15** is privileged EXEC (`R1#`). Levels 2–14 can be given selected commands. With `login local`, a `privilege 15` user lands directly at `#`.

### Secure management access (SSH)

```ios
R1(config)#hostname R1
R1(config)#ip domain name example.com
R1(config)#crypto key generate rsa modulus 2048
The name for the keys will be: R1.example.com

% The key modulus size is 2048 bits
% Generating 2048 bit RSA keys, keys will be non-exportable...
[OK] (elapsed time was 1 seconds)
R1(config)#ip ssh version 2
R1(config)#ip access-list standard MGMT
R1(config-std-nacl)#permit 10.99.0.0 0.0.0.255
R1(config-std-nacl)#exit
R1(config)#line con 0
R1(config-line)#login local
R1(config-line)#exec-timeout 10 0
R1(config-line)#line vty 0 15
R1(config-line)#login local
R1(config-line)#transport input ssh
R1(config-line)#exec-timeout 10 0
R1(config-line)#access-class MGMT in
```

- SSH needs a **non-default hostname**, a **domain name** (classic IOS: `ip domain-name`), an **RSA key pair** (SSHv2 needs at least 768 bits; use **2048**) and a **login method** (`login local` or AAA).
- **`transport input ssh`** blocks Telnet on the vty lines. **`exec-timeout 10 0`** logs out idle sessions after 10 minutes 0 seconds (`0 0` disables the timeout).
- **`access-class MGMT in`** on the vty lines limits **which source addresses may connect** to the device. `ip access-group` would filter traffic through an interface instead.
- Verify with `show ip ssh` ("SSH Enabled - version 2.0"), `show ssh` (active sessions) and `show users`.

### AAA client (TACACS+ and RADIUS)

```ios
R1(config)#username admin privilege 15 algorithm-type scrypt secret Adm1n-2026
R1(config)#aaa new-model
R1(config)#tacacs server ISE-TAC
R1(config-server-tacacs)#address ipv4 10.99.0.10
R1(config-server-tacacs)#key T@cacsKey-26
R1(config-server-tacacs)#exit
R1(config)#radius server ISE-RAD
R1(config-radius-server)#address ipv4 10.99.0.11 auth-port 1812 acct-port 1813
R1(config-radius-server)#key R@diusKey-26
R1(config-radius-server)#exit
R1(config)#aaa group server tacacs+ TAC-GRP
R1(config-sg-tacacs+)#server name ISE-TAC
R1(config-sg-tacacs+)#exit
R1(config)#aaa group server radius RAD-GRP
R1(config-sg-radius)#server name ISE-RAD
R1(config-sg-radius)#exit
R1(config)#aaa authentication login default group TAC-GRP local
R1(config)#aaa authorization exec default group TAC-GRP local
R1(config)#aaa accounting exec default start-stop group TAC-GRP
R1(config)#aaa accounting commands 15 default start-stop group TAC-GRP
R1(config)#ip tacacs source-interface Loopback0
```

- **Create a local privilege 15 user before `aaa new-model`** so you cannot lock yourself out. After `aaa new-model`, lines use the **`default`** method list, or a named list applied with `login authentication NAME` under the line.
- **`group tacacs+`** (or `group radius`) uses every configured server of that type; a named group (`group TAC-GRP`) uses only its members.
- **Method lists are tried left to right.** The next method (`local`) is used **only if the server returns an error (no response, unreachable)**. If the server **rejects** the credentials, login fails and local is **not** tried.
- **Authentication** = who you are. **Authorization** (`aaa authorization exec`) = what you may do; it lets the server assign privilege level 15 so the user lands at `#`. **Accounting** = record of sessions and commands.
- **`ip tacacs source-interface`** / `ip radius source-interface` fix the source IP so it matches the device entry on the server.
- Verify: `show aaa servers` (state UP/DEAD, counters), `test aaa group TAC-GRP admin Adm1n-2026 legacy`, `debug aaa authentication`.

```ios
R1#test aaa group TAC-GRP admin Adm1n-2026 legacy
Attempting authentication test to server-group TAC-GRP using tacacs+
User was successfully authenticated.
```

| Feature | TACACS+ | RADIUS |
| --- | --- | --- |
| Origin | Cisco (published as RFC 8907) | Open standard (RFC 2865, accounting RFC 2866) |
| Transport | **TCP 49** | **UDP 1812** authentication, **1813** accounting (legacy 1645/1646) |
| Encryption | **Entire payload** | **Password only** |
| AAA functions | Authentication, authorization and accounting **separated** | Authentication and authorization **combined** |
| Per-command authorization | **Yes** | No |
| Typical use | **Device administration** (who may run which commands) | **Network access**: 802.1X, VPN, Wi-Fi |
| Server example | Cisco ISE | Cisco ISE |

## 4.2 Secure file transfer (SCP and SFTP)

**TFTP and FTP send files and credentials in clear text** (TFTP has no authentication at all). **SCP and SFTP run over SSH (TCP 22)**, so they are encrypted and authenticated.

### Router as an SCP server

```ios
R1(config)#ip ssh version 2
R1(config)#aaa new-model
R1(config)#aaa authentication login default local
R1(config)#aaa authorization exec default local
R1(config)#username admin privilege 15 algorithm-type scrypt secret Adm1n-2026
R1(config)#ip scp server enable
```

The SCP server needs **SSH**, **AAA authentication** and **`aaa authorization exec`** so the user arrives at **privilege 15**. From a workstation:

```bash
scp isr4300-universalk9.17.09.05.SPA.bin admin@10.99.0.1:flash:isr4300-universalk9.17.09.05.SPA.bin
```

OpenSSH 9.0 and later use the SFTP protocol for `scp` by default; add `-O` to force the classic SCP protocol if the router refuses the transfer.

### Router as a client

```ios
R1#copy scp://admin@10.99.0.50/isr4300-universalk9.17.09.05.SPA.bin flash:
Destination filename [isr4300-universalk9.17.09.05.SPA.bin]?
Password:
 Sending file modes: C0644 728031487 isr4300-universalk9.17.09.05.SPA.bin
!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
728031487 bytes copied in 412.337 secs (1765627 bytes/sec)

R1#copy running-config scp://admin@10.99.0.50/backups/R1.cfg
R1#copy flash:R1-baseline.cfg sftp://admin@10.99.0.50/backups/R1-baseline.cfg
```

### Verify the file and upgrade

```ios
R1#dir flash:
Directory of bootflash:/

   12  -rw-        728031487  Dec 26 2026 14:02:11 +00:00  isr4300-universalk9.17.09.05.SPA.bin
   13  -rw-        701552124  Mar 3 2026 10:22:05 +00:00   isr4300-universalk9.17.06.05.SPA.bin

7194652672 bytes total (5432111104 bytes free)

R1#verify /md5 flash:isr4300-universalk9.17.09.05.SPA.bin
.........................................................Done!
verify /md5 (flash:isr4300-universalk9.17.09.05.SPA.bin) = 6a4b1f0e9d2c3b7a8e5f4d3c2b1a0918

R1#show file systems
File Systems:

       Size(b)       Free(b)      Type  Flags  Prefixes
             -             -    opaque     rw   system:
*   7194652672    5432111104      disk     rw   bootflash: flash:
             -             -   network     rw   scp:
             -             -   network     rw   sftp:
             -             -   network     rw   tftp:
```

- **Compare the MD5 (or `verify /sha512`) value with the hash published by Cisco.** A mismatch means a corrupted or tampered file: copy it again.
- Check **free space** with `dir flash:` before copying; `show file systems` lists the file systems and URL prefixes.

```ios
R1(config)#no boot system
R1(config)#boot system flash:isr4300-universalk9.17.09.05.SPA.bin
R1(config)#end
R1#write memory
R1#show bootvar
R1#reload
```

**`boot system`** is saved only when you **`write memory`**; without it the router boots the old image after reload. After the reload, `show version` confirms the running release. (IOS XE in install mode uses `install add file flash:FILE activate commit` instead.)

## 4.3 NAT and PAT

| Term | Meaning |
| --- | --- |
| Inside local | Address of the **inside host as seen inside** (usually private, `10.1.10.21`) |
| Inside global | Address that **represents the inside host on the outside** (public, `203.0.113.2`) |
| Outside local | Address of the **outside host as seen from inside** (usually the same as outside global) |
| Outside global | **Real address of the outside host** (`192.0.2.15`) |

R1: inside Gi0/0/1 `10.1.10.1/24`; outside Gi0/0/0 `203.0.113.2/30` to the ISP. The ISP also routes `198.51.100.0/28` to R1.

```ios
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ip nat inside
R1(config-if)#interface GigabitEthernet0/0/0
R1(config-if)#ip nat outside
R1(config-if)#exit
! Static NAT: server always appears as 198.51.100.10
R1(config)#ip nat inside source static 10.1.10.50 198.51.100.10
! Static PAT (port forward) alternative
R1(config)#ip nat inside source static tcp 10.1.10.51 443 198.51.100.11 443
! Which inside hosts may be translated
R1(config)#access-list 1 permit 10.1.10.0 0.0.0.255
```

Then **one** of these dynamic rules for the users:

```ios
! Dynamic NAT: one public address per host, from a pool
R1(config)#ip nat pool PUB 198.51.100.1 198.51.100.8 netmask 255.255.255.240
R1(config)#ip nat inside source list 1 pool PUB
! PAT with a pool
R1(config)#ip nat inside source list 1 pool PUB overload
! PAT on the outside interface address (most common)
R1(config)#ip nat inside source list 1 interface GigabitEthernet0/0/0 overload
```

- **Static NAT** is one-to-one and permanent, so outside users can **start** connections to the server.
- **Dynamic NAT** maps hosts one-to-one from a pool; when the pool is used up, new hosts fail.
- **PAT (overload)** shares one address using **source ports**; thousands of hosts fit on one IP.

```ios
R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
---  198.51.100.10         10.1.10.50            ---                   ---
tcp  203.0.113.2:51000     10.1.10.21:51000      192.0.2.15:443        192.0.2.15:443
tcp  203.0.113.2:1024      10.1.10.22:51000      192.0.2.15:443        192.0.2.15:443
udp  203.0.113.2:60512     10.1.10.23:60512      192.0.2.53:53         192.0.2.53:53
Total number of translations: 4

R1#show ip nat statistics
Total active translations: 4 (1 static, 3 dynamic; 3 extended)
Outside interfaces:
  GigabitEthernet0/0/0
Inside interfaces:
  GigabitEthernet0/0/1
Hits: 18452  Misses: 37
Expired translations: 112
Dynamic mappings:
-- Inside Source
[Id: 1] access-list 1 interface GigabitEthernet0/0/0 refcount 3
```

Two hosts used source port 51000, so PAT gave the second one port 1024. The static line has no ports and no outside addresses because it exists permanently. A pool that has run out looks like this in the statistics:

```ios
[Id: 2] access-list 1 pool PUB refcount 8
 pool PUB: id 1, netmask 255.255.255.240
  start 198.51.100.1 end 198.51.100.8
  type generic, total addresses 8, allocated 8 (100%), misses 23
```

**`clear ip nat translation *`** removes dynamic entries (not static ones). IOS asks you to clear them before it lets you change a dynamic rule that is in use. `debug ip nat` shows each translation.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| No translations, hits stay 0 | `ip nat inside` / `ip nat outside` **missing or swapped** | Inside on the LAN interface, outside on the ISP interface |
| Some subnets never translated | **ACL does not match** them (wrong wildcard or subnet) | Fix the NAT ACL |
| First 8 hosts work, the rest fail; misses climb | Pool without **`overload`** is exhausted | Add `overload` or enlarge the pool |
| Pool shows allocated 100% | **Pool exhausted** | Bigger pool or PAT |
| Translations appear but replies never return | ISP has **no route to the inside global** addresses (pool or static) | ISP must route the public block to R1 |
| Outside users cannot reach the server | No static NAT, or they use the **inside local** address | Static NAT; publish the inside global in DNS |
| Inside hosts translated but cannot reach the internet | No **default route** toward the ISP | `ip route 0.0.0.0 0.0.0.0 203.0.113.1` |

## 4.4 DNS records

| Record | Maps | Example |
| --- | --- | --- |
| A | Name to **IPv4** address | `www.example.com. A 192.0.2.10` |
| AAAA | Name to **IPv6** address | `www.example.com. AAAA 2001:db8:10::10` |
| CNAME | **Alias name to canonical name** (must point to a name) | `shop.example.com. CNAME www.example.com.` |
| MX | Domain to **mail server hostname** with a **preference** (lower is preferred) | `example.com. MX 10 mail1.example.com.` |
| NS | Zone to its **authoritative name server** | `example.com. NS ns1.example.com.` |
| PTR | **IP address to name** (reverse lookup) | `10.2.0.192.in-addr.arpa. PTR www.example.com.` |

- **CNAME rules**: a name with a CNAME **cannot have any other record** (so no CNAME at the zone apex, which already has SOA and NS), and its target must be a **hostname, not an IP**.
- **MX** must point to a **hostname that has an A/AAAA record**, never to an IP address or a CNAME. Several MX records give backup mail servers (`MX 20 mail2...`).
- **PTR** records live in reverse zones: IPv4 octets reversed under **`in-addr.arpa`**; IPv6 nibbles reversed under **`ip6.arpa`**.

### Resolution and caching

1. The client checks its **cache** and hosts file.
2. It sends a **recursive query** to its configured resolver (**UDP 53**; TCP 53 for large replies and zone transfers).
3. The resolver answers from cache, or queries iteratively: **root**, then the **TLD** (`.com`) servers, then the domain's **authoritative** server (found from **NS** records).
4. The answer is returned and cached for its **TTL** (seconds). Negative answers (NXDOMAIN) are cached too. Until the TTL expires, clients can keep using an **old address** after a change; lower the TTL before a migration.

| Symptom | Likely DNS cause |
| --- | --- |
| Works by IP address but not by name | Client has a wrong or unreachable DNS server, UDP 53 blocked, or the A record is missing |
| Name returns the old server IP after a change | Cached record; the TTL has not expired (flush the client cache) |
| Mail to the domain is not delivered | MX missing, points to an IP or CNAME, or its target has no A record |
| Reverse lookup fails; mail flagged as spam; SSH logins slow | Missing PTR record in the reverse zone |
| IPv6-capable clients fail or are slow, IPv4 clients fine | AAAA record exists but the IPv6 path to the server is broken; clients try IPv6 first |
| NXDOMAIN for an alias | CNAME target name does not exist (typo) |
| Zone rejects the alias record | CNAME at a name that already has other records (for example the apex) |
| Some users get a different answer | Different resolvers or a stale secondary/NS server |
| IOS hangs on "Translating..." after a typo | `ip domain lookup` on with no reachable name server |

### DNS on IOS and clients

```ios
R1(config)#ip domain lookup
R1(config)#ip domain name example.com
R1(config)#ip name-server 10.99.0.53 10.99.0.54
R1(config)#ip host core-sw1 10.99.0.2
R1#show hosts
Default domain is example.com
Name/address lookup uses domain service
Name servers are 10.99.0.53, 10.99.0.54

Host                      Port  Flags      Age Type   Address(es)
core-sw1                  None  (perm, OK)  0   IP    10.99.0.2
www.example.com           None  (temp, OK)  0   IP    192.0.2.10
```

`ip host` is a static local entry (perm). With no `ip name-server`, IOS broadcasts lookups to 255.255.255.255; `no ip domain lookup` stops the delay when you mistype a command.

```bash
nslookup www.example.com
nslookup -type=mx example.com
dig www.example.com AAAA
dig example.com MX +short
dig -x 192.0.2.10 +short
dig @10.99.0.53 www.example.com
```

On Windows, `Resolve-DnsName www.example.com -Type AAAA` (PowerShell), `ipconfig /displaydns` and `ipconfig /flushdns`.

## 4.5 IPsec VPNs

| VPN type | Connects | Typical technology |
| --- | --- | --- |
| **Site-to-site** | Two networks, gateway to gateway; users need no client | IPsec (IKEv1 or IKEv2), often GRE over IPsec or a VTI |
| **Remote access** | One user device to the company network | **Cisco Secure Client** (formerly AnyConnect) using **SSL/TLS (DTLS)** or **IKEv2/IPsec** |

- **IKEv1 phase 1** builds the **ISAKMP (IKE) SA**: peers agree on encryption, hash, authentication (pre-shared key or certificates), **Diffie-Hellman** group and lifetime, and authenticate each other (main mode, or aggressive mode). **Phase 2** (quick mode) builds the **IPsec SAs** (one per direction) using a transform set such as ESP with AES and SHA.
- **IKEv2** does the same in fewer messages (IKE_SA_INIT and IKE_AUTH), with built-in NAT traversal and dead peer detection, and supports EAP for remote access.
- **ESP** provides **confidentiality** (encryption), integrity, origin authentication and anti-replay. **AH** provides integrity and authentication **without encryption**, and it **fails through NAT** because it protects the IP header that NAT rewrites.
- **NAT-T**: when NAT is detected, ESP is wrapped in **UDP 4500**.
- **Crypto map vs VTI**: a crypto map is applied to a physical interface and an ACL selects the "interesting" traffic; a **virtual tunnel interface** (`tunnel mode ipsec ipv4`) is a routable interface, so traffic is sent into it by routing.
- **GRE over IPsec**: classic IPsec carries only unicast IP, so routing protocols and multicast (OSPF hellos) ride inside **GRE**, and IPsec encrypts the GRE packets.
- **Split tunneling**: only traffic for corporate subnets goes through the VPN; internet traffic goes directly. **Full tunnel** sends everything through the head-end (ASA, FTD or an IOS XE router).

| Protocol | Purpose |
| --- | --- |
| IKE / ISAKMP (UDP 500) | Negotiates and authenticates the SAs and keys |
| NAT-T (UDP 4500) | Carries IKE and ESP through NAT devices |
| ESP (IP protocol 50) | Encrypts and authenticates the data |
| AH (IP protocol 51) | Authenticates only, no encryption; fails through NAT |
| GRE over IPsec (GRE is IP protocol 47) | Tunnels multicast and routing protocols, encrypted by IPsec |
| SSL/TLS VPN (TCP 443, DTLS UDP 443) | Remote access with Cisco Secure Client or a browser |

| Mode | What is protected | Typical use |
| --- | --- | --- |
| Transport | Only the **payload**; the original IP header is kept | Host to host, and GRE over IPsec between routers |
| Tunnel | The **whole original packet**, inside a **new IP header** | Site-to-site gateways and remote access (the default) |

## 4.6 IPv4 access control lists

| ACL type | Number range | Matches on | Place it |
| --- | --- | --- | --- |
| Standard numbered | 1–99, 1300–1999 | **Source IP only** | Close to the **destination** |
| Extended numbered | 100–199, 2000–2699 | Protocol, source and destination IP, ports, ICMP type, TCP flags | Close to the **source** |
| Named standard | A name (`ip access-list standard NAME`) | Source IP only | Close to the destination |
| Named extended | A name (`ip access-list extended NAME`) | As extended | Close to the source |

### Wildcard masks

A wildcard bit of **0 = must match**, **1 = ignore**. For a subnet, the wildcard is **255.255.255.255 minus the mask**.

| Match | Address and wildcard |
| --- | --- |
| One host 10.1.10.5 | `10.1.10.5 0.0.0.0` = `host 10.1.10.5` |
| Everything | `0.0.0.0 255.255.255.255` = `any` |
| 10.1.10.0/24 | `10.1.10.0 0.0.0.255` |
| 10.1.10.64/26 (.64–.127) | `10.1.10.64 0.0.0.63` |
| 10.0.15.0/30 | `10.0.15.0 0.0.0.3` |
| 172.16.16.0–172.16.31.255 (/20) | `172.16.16.0 0.0.15.255` |

### Processing rules

- Entries are checked **top-down; the first match wins** and nothing below it is read. Put specific entries before general ones.
- Every ACL ends with an invisible **implicit `deny any`** (`deny ip any any` for extended). An ACL of only deny lines blocks everything.
- **One ACL per interface, per direction, per protocol.** Apply with **`ip access-group NAME|NUMBER in|out`** on the interface; filter vty logins with **`access-class`** on the line.
- Inbound is checked before routing; outbound after routing. Traffic **generated by the router itself is not filtered by outbound ACLs**.

### Worked examples

Users on 10.1.10.0/24 (R1 Gi0/0/1) may reach the web server 10.2.20.80 on HTTP and HTTPS, the DNS server 10.2.20.53, ping anywhere, and only the admin PC 10.1.10.5 may SSH to devices in 10.99.0.0/24:

```ios
R1(config)#ip access-list extended USERS-IN
R1(config-ext-nacl)#10 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.80 eq www
R1(config-ext-nacl)#20 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.80 eq 443
R1(config-ext-nacl)#30 permit tcp host 10.1.10.5 10.99.0.0 0.0.0.255 eq 22
R1(config-ext-nacl)#40 permit udp 10.1.10.0 0.0.0.255 host 10.2.20.53 eq domain
R1(config-ext-nacl)#50 permit icmp 10.1.10.0 0.0.0.255 any echo
R1(config-ext-nacl)#60 deny ip any any log
R1(config-ext-nacl)#exit
R1(config)#interface GigabitEthernet0/0/1
R1(config-if)#ip access-group USERS-IN in
```

Port keywords: `www` 80, `telnet` 23, `smtp` 25, `domain` 53, `ftp` 21, `pop3` 110; IOS shows known numbers as these names. Use `eq 22` for SSH and `eq 443` for HTTPS. Other operators: `gt`, `lt`, `neq`, `range 20 21`.

A standard ACL, placed near the destination, stops host 10.1.10.66 reaching the server LAN on R2 Gi0/0/2 without blocking it from anything else:

```ios
R2(config)#access-list 10 deny host 10.1.10.66
R2(config)#access-list 10 permit any
R2(config)#interface GigabitEthernet0/0/2
R2(config-if)#ip access-group 10 out
```

**`established`** matches TCP segments with the **ACK or RST** bit set, so only replies to connections started from inside get in (on a router without NAT):

```ios
R3(config)#ip access-list extended FROM-PARTNER
R3(config-ext-nacl)#permit tcp any 10.1.10.0 0.0.0.255 established
R3(config-ext-nacl)#permit icmp any 10.1.10.0 0.0.0.255 echo-reply
R3(config-ext-nacl)#deny ip any any
```

### Editing and verifying

```ios
R1(config)#ip access-list extended USERS-IN
R1(config-ext-nacl)#35 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.25 eq smtp
R1(config-ext-nacl)#no 30
R1(config-ext-nacl)#exit
R1(config)#ip access-list resequence USERS-IN 10 10
R1#show access-lists
Standard IP access list MGMT
    10 permit 10.99.0.0, wildcard bits 0.0.0.255 (12 matches)
Extended IP access list USERS-IN
    10 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.80 eq www (1532 matches)
    20 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.80 eq 443 (8841 matches)
    30 permit tcp 10.1.10.0 0.0.0.255 host 10.2.20.25 eq smtp
    40 permit udp 10.1.10.0 0.0.0.255 host 10.2.20.53 eq domain (3120 matches)
    50 permit icmp 10.1.10.0 0.0.0.255 any echo (210 matches)
    60 deny ip any any log (47 matches)
```

- Named ACLs number entries **10, 20, 30…**; insert with a free number (`35`), delete one line with **`no 30`**. Numbered ACLs can be edited the same way under `ip access-list extended 101`.
- **Hit counters** show which line matches; a line with no matches may be shadowed by an earlier line. `clear access-list counters` resets them.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Everything blocked after applying the ACL | Only deny lines; **implicit deny** drops the rest | Add the needed permits (or `permit ip any any` last) |
| A permit line never gets matches | An **earlier, broader line** matches first, or the ACL is on the wrong interface/direction | Reorder with sequence numbers; check `in` vs `out` |
| ACL matches far more hosts than planned | **Subnet mask used as wildcard** (`0.0.0.255` vs `255.255.255.0`) | Use the inverse mask |
| Standard ACL blocks the host from everything | Placed **near the source** | Move it near the destination |
| OSPF neighbours drop after an inbound ACL | Implicit deny drops **OSPF (IP protocol 89)** | `permit ospf any any` |
| Admin PC cannot SSH to the router | vty `access-class` does not permit its address | Fix the standard ACL used by `access-class` |
| Return traffic dropped | ACL permits only one direction | Permit the replies (`established`, `echo-reply`) |

## 4.7 Layer 2 security features

| Feature | Stops | Key commands |
| --- | --- | --- |
| DHCP snooping | **Rogue DHCP servers**, DHCP starvation | `ip dhcp snooping`, `ip dhcp snooping vlan 10`, `ip dhcp snooping trust`, `ip dhcp snooping limit rate 15` |
| Dynamic ARP inspection (DAI) | **ARP spoofing / poisoning** (man-in-the-middle) | `ip arp inspection vlan 10`, `ip arp inspection trust`, `ip arp inspection filter ACL vlan 10` |
| Storm control | **Broadcast, multicast or unknown unicast floods** | `storm-control broadcast level 5.00`, `storm-control action shutdown\|trap` |
| RA guard | **Rogue IPv6 router advertisements** from host ports | `ipv6 nd raguard policy NAME`, `device-role host`, `ipv6 nd raguard attach-policy NAME` |
| Port security | **Unknown MAC addresses**, MAC flooding | `switchport port-security`, `maximum`, `mac-address sticky`, `violation` |

### 4.7.a DHCP snooping

```ios
SW1(config)#ip dhcp snooping
SW1(config)#ip dhcp snooping vlan 10,20
SW1(config)#no ip dhcp snooping information option
SW1(config)#interface GigabitEthernet1/0/48
SW1(config-if)#description Uplink toward the DHCP server
SW1(config-if)#ip dhcp snooping trust
SW1(config-if)#interface range GigabitEthernet1/0/1 - 24
SW1(config-if-range)#ip dhcp snooping limit rate 15
```

- All ports are **untrusted** by default. Untrusted ports **drop DHCP server messages** (OFFER, ACK, NAK), so a rogue server on an access port cannot hand out addresses. **Trust only the uplinks toward the real server.**
- Exceeding the **rate limit** (packets per second) err-disables the port (cause `dhcp-rate-limit`).
- The switch builds a **binding table** (MAC, IP, lease, VLAN, port) that DAI and IP Source Guard use.
- **Option 82**: by default the switch inserts option 82 with a giaddr of 0.0.0.0. An **IOS DHCP server or relay drops these** and clients get no address. Fix with **`no ip dhcp snooping information option`** on the switch (or trust option 82 on the relay with `ip dhcp relay information trust-all`).

```ios
SW1#show ip dhcp snooping binding
MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
00:50:56:A1:22:01   10.1.10.21       85432       dhcp-snooping   10    GigabitEthernet1/0/5
00:50:56:A1:22:02   10.1.10.22       85120       dhcp-snooping   10    GigabitEthernet1/0/6
Total number of bindings: 2
```

### 4.7.b Dynamic ARP inspection

```ios
SW1(config)#ip arp inspection vlan 10,20
SW1(config)#interface GigabitEthernet1/0/48
SW1(config-if)#ip arp inspection trust
SW1(config-if)#exit
SW1(config)#arp access-list STATIC-HOSTS
SW1(config-arp-nacl)#permit ip host 10.1.10.200 mac host 0050.56a1.2299
SW1(config-arp-nacl)#exit
SW1(config)#ip arp inspection filter STATIC-HOSTS vlan 10
```

- DAI checks every ARP on **untrusted** ports against the **DHCP snooping binding table**; ARPs whose IP-to-MAC pairing is not in the table are dropped and logged, for example `%SW_DAI-4-DHCP_SNOOPING_DENY: 1 Invalid ARPs (Req) on Gi1/0/7, vlan 10`.
- **Hosts with static IPs have no binding**, so their ARPs are dropped unless an **ARP ACL** permits them.
- Untrusted ports are rate limited to **15 ARP packets per second** by default; exceeding it err-disables the port (cause `arp-inspection`).
- Verify with `show ip arp inspection vlan 10` and `show ip arp inspection statistics`.

### 4.7.c Storm control

```ios
SW1(config)#interface GigabitEthernet1/0/5
SW1(config-if)#storm-control broadcast level 5.00 3.00
SW1(config-if)#storm-control multicast level pps 2000 1000
SW1(config-if)#storm-control action trap
SW1(config-if)#end
SW1#show storm-control GigabitEthernet1/0/5 broadcast
Interface  Filter State   Upper        Lower        Current
---------  -------------  -----------  -----------  ----------
Gi1/0/5    Forwarding         5.00%        3.00%        0.12%
```

- Thresholds are a **percentage of bandwidth**, **pps** or **bps**, with an optional lower (falling) threshold.
- Default action: **drop the excess** traffic until it falls below the lower threshold (Filter State `Blocking`). **`action trap`** also sends an SNMP trap; **`action shutdown`** err-disables the port.

### 4.7.d RA guard

```ios
SW1(config)#ipv6 nd raguard policy HOSTS
SW1(config-nd-raguard)#device-role host
SW1(config-nd-raguard)#exit
SW1(config)#ipv6 nd raguard policy ROUTERS
SW1(config-nd-raguard)#device-role router
SW1(config-nd-raguard)#exit
SW1(config)#interface range GigabitEthernet1/0/1 - 24
SW1(config-if-range)#ipv6 nd raguard attach-policy HOSTS
SW1(config-if-range)#interface GigabitEthernet1/0/48
SW1(config-if)#ipv6 nd raguard attach-policy ROUTERS
```

RA guard is part of **IPv6 First Hop Security**. On ports with **`device-role host`**, router advertisements are **dropped**, so a rogue device cannot become the default gateway or hand out a fake SLAAC prefix. Verify with `show ipv6 nd raguard policy HOSTS`.

### 4.7.e Port security

```ios
SW1(config)#interface GigabitEthernet1/0/5
SW1(config-if)#switchport mode access
SW1(config-if)#switchport access vlan 10
SW1(config-if)#switchport port-security
SW1(config-if)#switchport port-security maximum 2
SW1(config-if)#switchport port-security mac-address sticky
SW1(config-if)#switchport port-security violation restrict
```

- Works only on a port set **statically** to `switchport mode access` or `trunk`. On a dynamic (DTP) port IOS replies "Command rejected: GigabitEthernet1/0/5 is a dynamic port."
- Defaults once enabled: **maximum 1** MAC, violation **shutdown**, no aging.
- **Sticky** learning writes each learned MAC into the running config (`switchport port-security mac-address sticky 0050.56a1.2233`); save the config to keep them after a reload.

| Violation mode | Drops offending traffic | Logs and counts | Err-disables the port |
| --- | --- | --- | --- |
| protect | Yes | No | No |
| restrict | Yes | Yes (syslog, SNMP trap, violation counter) | No |
| shutdown (default) | Yes | Yes | **Yes** |

```ios
SW1#show port-security interface GigabitEthernet1/0/7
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
Last Source Address:Vlan   : 0050.56a1.7777:10
Security Violation Count   : 1
```

A healthy port shows **`Secure-up`**. Here an unknown MAC arrived on a port allowed one address, so the switch logged `%PORT_SECURITY-2-PSECURE_VIOLATION` and `%PM-4-ERR_DISABLE: psecure-violation error detected on Gi1/0/7, putting Gi1/0/7 in err-disable state`. **Recover** by removing the cause, then **`shutdown`** and **`no shutdown`** on the interface, or automatically with `errdisable recovery cause psecure-violation` (default interval 300 s). `show interfaces status err-disabled` lists such ports.

## Exam patterns

| Question pattern | Pick this |
| --- | --- |
| Strongest local password storage | Type 9 (`algorithm-type scrypt secret`) |
| Effect of `service password-encryption` | Type 7, easily reversible |
| SSH prerequisites | Hostname, domain name, RSA key, login method |
| Allow only SSH to the vty lines | `transport input ssh` |
| Limit which hosts may SSH to the device | `access-class ACL in` on the vty lines |
| User EXEC / privileged EXEC level | 1 / 15 |
| TACACS+ transport | TCP 49 |
| RADIUS transport | UDP 1812 authentication, 1813 accounting |
| Encrypts the whole packet body | TACACS+ |
| When is `local` in a method list used | Only when the AAA server does not respond |
| Server rejects the password | Login fails; local is not tried |
| AAA user should land at privilege 15 | `aaa authorization exec` |
| Turn the router into an SCP server | `ip scp server enable` |
| SCP server also requires | SSH plus AAA authentication and exec authorization (priv 15) |
| Check an image after copying | `verify /md5 flash:FILE` against Cisco's hash |
| Boot a new image | `boot system flash:FILE`, `write memory`, `reload` |
| Inside local | Private address of an inside host |
| Inside global | Public address that represents an inside host |
| PAT on the outside interface address | `ip nat inside source list 1 interface Gi0/0/0 overload` |
| Fixed one-to-one mapping for a server | `ip nat inside source static` |
| No translations at all, ACL correct | `ip nat inside` / `outside` missing or swapped |
| Only the first pool-size hosts get out | Pool without `overload` is exhausted |
| Name to IPv4 / IPv6 address | A / AAAA |
| Alias for another name | CNAME |
| Record that tells senders where to deliver mail | MX (preference plus hostname) |
| Reverse lookup record | PTR (in-addr.arpa or ip6.arpa) |
| Reachable by IP but not by name | DNS server setting or missing A record |
| Old address returned after a DNS change | Cached answer; wait for the TTL |
| IKE and NAT-T ports | UDP 500 and UDP 4500 |
| ESP / AH protocol numbers | IP 50 / IP 51 |
| Mode that adds a new IP header | Tunnel mode |
| Run OSPF across a crypto-map IPsec VPN | GRE over IPsec |
| Only corporate traffic uses the VPN | Split tunneling |
| Standard / extended ACL numbers | 1–99, 1300–1999 / 100–199, 2000–2699 |
| Where to place a standard / extended ACL | Near destination / near source |
| Wildcard mask for a /26 | `0.0.0.63` |
| Last line of every ACL | Implicit deny any |
| Permit only replies to inside TCP sessions | `established` |
| Stops a rogue DHCP server | DHCP snooping |
| Clients fail after snooping is enabled with an IOS DHCP server | Option 82: `no ip dhcp snooping information option` |
| Stops ARP poisoning | Dynamic ARP inspection |
| Static-IP host blocked by DAI | Permit it with an ARP ACL |
| Stops rogue IPv6 router advertisements | RA guard with `device-role host` |
| Port security defaults | Maximum 1 MAC, violation shutdown |
| Drops and logs, port stays up | `violation restrict` |
| Port security command rejected | Port is dynamic; set `switchport mode access` |
| Recover an err-disabled port | `shutdown` then `no shutdown` |

## Exam traps

- **The local fallback works only when the AAA server is unreachable.** If TACACS+ answers with a reject, the router does not try the next method. A wrong password on the server is final.
- **Type 7 is obfuscation, not encryption.** `service password-encryption` only hides `password` commands; use `secret` with type 8 or 9 for real protection.
- **`access-class` filters vty logins; `ip access-group` filters interface traffic.** To restrict who can SSH to the device, apply the ACL to the vty lines.
- **A CNAME cannot share its name with any other record.** That is why the zone apex (which has SOA and NS) cannot be a CNAME.
- **MX records point to hostnames, never to IP addresses.** The hostname then needs its own A or AAAA record.
- **NAT inside and outside are interface roles you must set.** If they are missing or swapped, nothing is translated even when the ACL and pool are correct.
- **Wildcard masks are inverted subnet masks.** `10.1.10.0 255.255.255.0` in an ACL matches every address ending in .0, not the /24.
- **Every ACL ends with an implicit deny.** It silently drops routing protocol traffic and replies you forgot to permit.
- **Standard ACLs go near the destination; extended ACLs near the source.** A standard ACL near the source blocks the host from every destination.
- **Port security needs a static access or trunk port.** On a dynamic (DTP) port the command is rejected; the default violation mode is shutdown.

import { dnd, multi, single, type Draft } from "./build.ts";

const questions: Draft[] = [
  // ---------- 4.1 Local users and AAA ----------
  single({
    section: "d4-4-1",
    prompt:
      "Refer to the exhibit. Both users log in to R1 over SSH. netadmin lands at the `R1#` prompt and helpdesk lands at `R1>`. Which statement explains the difference?",
    exhibit: `R1#show running-config | include username|line vty|login|transport
username netadmin privilege 15 secret 9 $9$mQkT3fVb0aQx1E$Jk2s0PZr8wYv7lUeQ9nM4tB6cX1dR5hA3gF8jK0LpSo
username helpdesk secret 9 $9$Hv2Lq8RtNw4cYe$Pm7Xa1Zs5Dk9Fb3Gj6Qn0Wr2Ty8Uc4Ve1Io7Kl3Sh5Aa
line vty 0 4
 login local
 transport input ssh`,
    lang: "ios",
    options: [
      "transport input ssh limits every user except the first one to user EXEC mode.",
      "helpdesk has the default privilege level 1, while netadmin is configured with privilege 15.",
      "helpdesk can reach privileged EXEC mode only by logging in through the console.",
      "login local grants privilege 15 only to the first username in the configuration.",
    ],
    answer: 1,
    explain:
      "A local user without a `privilege` keyword gets level 1 (user EXEC). `privilege 15` places the user straight into privileged EXEC after login. The transport and login commands treat both users the same.",
  }),
  multi({
    section: "d4-4-1",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show running-config | include enable
enable secret 9 $9$h4ZpR2tXq9LkmE$u8YbW3cN6vT1sQ0rA5dF7gH2jK9lZxC4vB1nM3pQ6eS
enable password 7 0822455D0A16`,
    lang: "ios",
    options: [
      "Only the enable secret is accepted at the enable prompt; the enable password is ignored.",
      "Either value is accepted at the enable prompt.",
      "The type 9 value uses reversible Vigenère encryption.",
      "The type 7 value can easily be reversed to recover the plaintext.",
      "service password-encryption converts the type 9 secret into type 7.",
    ],
    answer: [0, 3],
    explain:
      "When both exist, `enable secret` takes precedence and `enable password` is not used. Type 9 (scrypt) is a one-way hash, while type 7 is weak, reversible obfuscation, which is all `service password-encryption` produces.",
  }),
  single({
    section: "d4-4-1",
    prompt:
      "Refer to the exhibit. ISE1 is reachable and has no account named backup. An administrator logs in to R1 over SSH as backup with the correct local password. What happens?",
    exhibit: `aaa new-model
aaa authentication login default group tacacs+ local
!
tacacs server ISE1
 address ipv4 192.0.2.30
 key Tac4csK3y!
!
username backup privilege 15 secret 9 $9$Rt6Yw2Qa8Zp4Lm$Xc3Vb7Nm1Kj5Hg9Fd2Sa6Qw0Er4Ty8Ui2Op6As1Df3G`,
    lang: "ios",
    options: [
      "Login succeeds because the local method is tried after TACACS+ rejects the user.",
      "Login succeeds only on the console, because the default list does not apply to vty lines.",
      "Login fails; the local method is used only if ISE1 does not respond, not when it rejects the user.",
      "Login succeeds after a short delay because TACACS+ returns no answer for unknown users.",
    ],
    answer: 2,
    explain:
      "A method list moves to the next method only on an error (server unreachable or not responding). A FAIL (reject) from a reachable server ends the attempt. The `default` list applies to all lines, including vty and console.",
  }),
  dnd({
    section: "d4-4-1",
    prompt: "Sort each characteristic under the AAA protocol it describes.",
    groups: {
      "TACACS+": ["TCP 49", "Encrypts the entire payload", "Separates authentication and authorization", "Typical for device administration"],
      RADIUS: ["UDP 1812 and 1813", "Encrypts only the password", "Combines authentication and authorization", "Typical for network access (802.1X)"],
    },
    explain:
      "TACACS+ (TCP 49) encrypts the whole body and handles AAA separately, which allows per-command authorization for admins. RADIUS (UDP 1812/1813) hides only the password and combines authentication with authorization, which suits network access.",
  }),
  multi({
    section: "d4-4-1",
    prompt:
      "R1 already has the hostname R1. Which three configuration items are required before R1 accepts SSH logins with local accounts, using the default RSA key name? (Choose three.)",
    options: [
      "`ip domain name example.com`",
      "`service password-encryption`",
      "`crypto key generate rsa modulus 2048`",
      "`ip http secure-server`",
      "`username netadmin secret Str0ng!Pass\nline vty 0 4\n login local`",
      "`transport input telnet`",
    ],
    answer: [0, 2, 4],
    explain:
      "The default RSA key is named from the hostname and domain name, so both must exist before `crypto key generate rsa` (at least 768 bits for SSHv2). Logins also need a local user with `login local`. Adding `transport input ssh` then blocks Telnet.",
  }),

  // ---------- 4.2 SCP / SFTP ----------
  single({
    section: "d4-4-2",
    prompt:
      "Refer to the exhibit. RSA keys exist and netadmin can SSH to R1. From a laptop, `scp c8000v-universalk9.17.12.04.SPA.bin netadmin@192.0.2.10:bootflash:` fails right after authentication. Which command fixes the problem?",
    exhibit: `hostname R1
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
 transport input ssh`,
    lang: "ios",
    options: ["`ip ftp username netadmin`", "`ip http secure-server`", "`ip ssh version 1`", "`ip scp server enable`"],
    answer: 3,
    explain:
      "SCP to a router needs SSH, AAA authentication and exec authorization, and a privilege 15 user, all of which are present. It also needs the SCP server to be turned on with `ip scp server enable`, which is off by default.",
  }),
  single({
    section: "d4-4-2",
    prompt: "An engineer on R1 must pull a new image from the SCP server 192.0.2.50 into bootflash using the account netadmin. Which command does this?",
    options: [
      "`copy scp://netadmin@192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin bootflash:`",
      "`copy bootflash: scp://netadmin@192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin`",
      "`copy tftp://192.0.2.50/c8000v-universalk9.17.12.04.SPA.bin bootflash:`",
      "`ip scp server enable`",
    ],
    answer: 0,
    explain:
      "`copy source destination`: the SCP URL is the source and bootflash: is the destination. Reversing them uploads the file instead, TFTP has no authentication or encryption, and `ip scp server enable` makes the router a server, not a client.",
  }),
  single({
    section: "d4-4-2",
    prompt:
      "Refer to the exhibit. Cisco's download page lists the MD5 hash of this image as 8a77c0e1d29f43b6a5e0c3d7f1b2946e. What should the engineer do?",
    exhibit: `R1#verify /md5 bootflash:c8000v-universalk9.17.12.04.SPA.bin
..........................................................................Done!
verify /md5 (bootflash:c8000v-universalk9.17.12.04.SPA.bin) = 3f1c9a0d6b7e42a58c11e0f2d4b9a761`,
    lang: "ios",
    options: [
      "Configure boot system for the image; the MD5 check matters only for TFTP transfers.",
      "Ignore the difference; SCP changes the hash because it encrypts the file in transit.",
      "Do not boot the image; copy it again and re-verify, because the file is corrupted or altered.",
      "Run verify /md5 again; the first calculation after a copy always differs.",
    ],
    answer: 2,
    explain:
      "A hash that does not match the published value means the file on flash is not the file Cisco released. Encryption in transit does not change the stored file, so copy it again and verify before setting `boot system`.",
  }),
  multi({
    section: "d4-4-2",
    prompt:
      "A new image has been copied to bootflash: and verified on a router running in bundle mode. Which two steps make the router load the new image at the next reload? (Choose two.)",
    options: [
      "`verify /md5 bootflash:c8000v-universalk9.17.12.04.SPA.bin`",
      "`boot system bootflash:c8000v-universalk9.17.12.04.SPA.bin`",
      "`config-register 0x2142`",
      "`ip scp server enable`",
      "`copy running-config startup-config`",
    ],
    answer: [1, 4],
    explain:
      "`boot system` names the image, and the router reads it from the startup configuration at boot, so the config must be saved. 0x2142 makes the router ignore the startup config, and `verify` only checks the file.",
  }),
  single({
    section: "d4-4-2",
    prompt: "Why is SCP preferred over TFTP for copying a new IOS XE image to a router across the WAN?",
    options: [
      "SCP uses UDP, which transfers large files faster than TFTP.",
      "SCP runs over SSH, so the user is authenticated and the file is encrypted in transit.",
      "SCP needs no credentials, which simplifies automation.",
      "SCP automatically verifies the image signature and sets the boot variable.",
    ],
    answer: 1,
    explain:
      "SCP and SFTP run over SSH (TCP 22), giving authentication, encryption and integrity. TFTP (UDP 69) has no authentication and sends everything in clear text.",
  }),

  // ---------- 4.3 NAT / PAT ----------
  multi({
    section: "d4-4-3",
    prompt: "Refer to the exhibit. Which two statements are true? (Choose two.)",
    exhibit: `R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.5:51544     192.168.10.21:51544   198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.5:49210     192.168.10.34:49210   198.51.100.80:443     198.51.100.80:443
udp  203.0.113.5:53211     192.168.10.21:53211   192.0.2.53:53         192.0.2.53:53
Total number of translations: 3`,
    lang: "ios",
    options: [
      "198.51.100.80 is an inside global address.",
      "Outside addresses are being translated, because the outside local column is populated.",
      "PAT is in use; two inside hosts share the inside global address 203.0.113.5.",
      "Host 192.168.10.21 has a static one-to-one translation to 203.0.113.5.",
      "192.168.10.34 is an inside local address.",
    ],
    answer: [2, 4],
    explain:
      "Inside local is the host's private address, and several hosts share the same inside global address with different ports (PAT). Outside local equals outside global here, so the outside addresses are not translated.",
  }),
  single({
    section: "d4-4-3",
    prompt: "Refer to the exhibit. LAN users cannot reach the Internet, and `show ip nat translations` is empty. What is the problem?",
    exhibit: `interface GigabitEthernet0/0/0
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
access-list 1 permit 192.168.10.0 0.0.0.255`,
    lang: "ios",
    options: [
      "The overload keyword is missing from the NAT command.",
      "ACL 1 must be an extended ACL to be used for NAT.",
      "The ip nat inside source command must reference the LAN interface instead.",
      "The ip nat inside and ip nat outside commands are on the wrong interfaces.",
    ],
    answer: 3,
    explain:
      "`ip nat inside source` translates packets arriving on an inside interface. Here the LAN is marked outside and the ISP link inside, so LAN traffic is never translated. Swap the two commands.",
  }),
  single({
    section: "d4-4-3",
    prompt: "Refer to the exhibit. Two LAN users can browse the Internet, but every other user fails. What fixes the problem?",
    exhibit: `R1#show running-config | include ip nat|access-list
 ip nat outside
 ip nat inside
ip nat pool PUBLIC 203.0.113.10 203.0.113.11 netmask 255.255.255.248
ip nat inside source list 1 pool PUBLIC
access-list 1 permit 192.168.10.0 0.0.0.255

R1#show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
---  203.0.113.10          192.168.10.21         ---                   ---
---  203.0.113.11          192.168.10.34         ---                   ---
Total number of translations: 2`,
    lang: "ios",
    options: [
      "Add the overload keyword to the ip nat inside source list 1 pool PUBLIC command.",
      "Change the pool netmask to 255.255.255.0.",
      "Replace ACL 1 with an extended ACL that permits TCP 80 and 443.",
      "Move ip nat inside to the Internet-facing interface.",
    ],
    answer: 0,
    explain:
      "Without `overload`, dynamic NAT maps one inside host to each pool address, so a two-address pool serves only two hosts. `overload` turns on PAT, so many hosts share the pool addresses using different ports.",
  }),
  single({
    section: "d4-4-3",
    prompt: "Refer to the exhibit. Users on 192.168.10.0/24 cannot reach the Internet, and no translations are created. What is the cause?",
    exhibit: `interface GigabitEthernet0/0/0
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
    10 permit 192.168.1.0, wildcard bits 0.0.0.255`,
    lang: "ios",
    options: [
      "The overload keyword is missing.",
      "ACL 1 permits 192.168.1.0/24, which does not match the LAN 192.168.10.0/24.",
      "The NAT command must reference a pool, not an interface.",
      "ip nat inside and ip nat outside are reversed.",
    ],
    answer: 1,
    explain:
      "The NAT ACL selects which inside sources are translated, and 192.168.1.0 0.0.0.255 never matches 192.168.10.x. Interface PAT with `overload` and the inside/outside roles are correct as shown.",
  }),
  single({
    section: "d4-4-3",
    prompt:
      "An internal web server at 192.168.10.50 must be reachable from the Internet at 203.0.113.6. Gi0/0/1 (LAN) is `ip nat inside` and Gi0/0/0 (ISP) is `ip nat outside`. Which command completes the configuration?",
    options: [
      "`ip nat inside source static 203.0.113.6 192.168.10.50`",
      "`ip nat outside source static 192.168.10.50 203.0.113.6`",
      "`ip nat inside source static 192.168.10.50 203.0.113.6`",
      "`ip nat inside source list 1 interface GigabitEthernet0/0/0 overload`",
    ],
    answer: 2,
    explain:
      "Static NAT is `ip nat inside source static inside-local inside-global`, which creates a permanent two-way mapping so outside users can start connections. Dynamic PAT does not allow inbound connections to begin from outside.",
  }),
  multi({
    section: "d4-4-3",
    prompt:
      "R1 must translate the LAN 192.168.10.0/24 on Gi0/0/1 to the address of its ISP interface Gi0/0/0 using PAT. ACL 1 already permits 192.168.10.0 0.0.0.255. Which three commands are required? (Choose three.)",
    options: [
      "`interface GigabitEthernet0/0/1\n ip nat inside`",
      "`interface GigabitEthernet0/0/0\n ip nat inside`",
      "`ip nat pool LAN 192.168.10.1 192.168.10.254 netmask 255.255.255.0`",
      "`interface GigabitEthernet0/0/0\n ip nat outside`",
      "`ip nat outside source list 1 interface GigabitEthernet0/0/0`",
      "`ip nat inside source list 1 interface GigabitEthernet0/0/0 overload`",
    ],
    answer: [0, 3, 5],
    explain:
      "Mark the LAN as inside and the ISP link as outside, then map the ACL to the outside interface's address with `overload`. Interface PAT needs no pool.",
  }),

  // ---------- 4.4 DNS ----------
  single({
    section: "d4-4-4",
    prompt: "Refer to the exhibit. External mail servers cannot deliver mail to example.com. What is the cause?",
    exhibit: `$ nslookup -type=mx example.com 192.0.2.53
Server:		192.0.2.53
Address:	192.0.2.53#53

example.com	mail exchanger = 10 mail.example.com.

$ nslookup mail.example.com 192.0.2.53
Server:		192.0.2.53
Address:	192.0.2.53#53

** server can't find mail.example.com: NXDOMAIN`,
    lang: "text",
    options: [
      "The MX record points to mail.example.com, which has no A or AAAA record.",
      "An MX preference of 10 is too high; the primary server must use 0.",
      "The MX record must contain the mail server's IP address instead of a name.",
      "example.com is missing a PTR record, which MX lookups require.",
    ],
    answer: 0,
    explain:
      "Senders look up the MX record, then resolve its target name to an address. NXDOMAIN for mail.example.com means that A/AAAA record is missing. An MX must point to a name, and any preference value is valid.",
  }),
  single({
    section: "d4-4-4",
    prompt:
      "Refer to the exhibit. A syslog server shows 192.0.2.81 instead of the name app01.example.com because its reverse lookup fails. Which record must be added?",
    exhibit: `$ nslookup app01.example.com
Server:		192.0.2.53
Address:	192.0.2.53#53

Name:	app01.example.com
Address: 192.0.2.81

$ nslookup 192.0.2.81
Server:		192.0.2.53
Address:	192.0.2.53#53

** server can't find 81.2.0.192.in-addr.arpa: NXDOMAIN`,
    lang: "text",
    options: [
      "An A record for app01.example.com",
      "A CNAME record that maps 192.0.2.81 to app01.example.com",
      "An NS record for app01.example.com",
      "A PTR record for 81.2.0.192.in-addr.arpa that points to app01.example.com",
    ],
    answer: 3,
    explain:
      "The forward A record works, but the reverse lookup fails. Reverse lookups use PTR records in the in-addr.arpa zone, with the octets reversed.",
  }),
  single({
    section: "d4-4-4",
    prompt:
      "Refer to the exhibit. The portal has moved to web02 (192.0.2.90). Which change makes portal.example.com reach the new server while web01.example.com still reaches web01?",
    exhibit: `; example.com zone (excerpt)
portal   IN  CNAME  web01.example.com.
web01    IN  A      192.0.2.80
web02    IN  A      192.0.2.90`,
    lang: "text",
    options: [
      "Change web01's A record to 192.0.2.90.",
      "Change the portal CNAME so it points to web02.example.com.",
      "Add portal IN A 192.0.2.90 alongside the existing CNAME.",
      "Add an MX record for portal that points to web02.example.com.",
    ],
    answer: 1,
    explain:
      "portal is an alias, so pointing the CNAME at web02 moves only the alias. Editing web01's A record would also move web01, and a name with a CNAME cannot hold any other record. Clients may keep the old answer until the TTL expires.",
  }),
  dnd({
    section: "d4-4-4",
    prompt: "Drag each DNS record type onto what it maps.",
    pairs: [
      ["A", "Name to IPv4 address"],
      ["AAAA", "Name to IPv6 address"],
      ["CNAME", "Alias to canonical name"],
      ["MX", "Domain to its mail server"],
      ["NS", "Zone to its authoritative name server"],
      ["PTR", "IP address to name (reverse lookup)"],
    ],
    explain:
      "A and AAAA give IPv4 and IPv6 addresses, and a CNAME is an alias for another name. MX names the mail exchangers for a domain, NS names a zone's authoritative servers, and PTR maps an address back to a name.",
  }),
  single({
    section: "d4-4-4",
    prompt: "Refer to the exhibit. R1 must resolve names using the company DNS server 192.0.2.53. Which command fixes the problem?",
    exhibit: `R1#ping www.example.com
Translating "www.example.com"...domain server (255.255.255.255)
% Unrecognized host or address, or protocol not running.

R1#show running-config | include ip domain|ip name
ip domain name example.com`,
    lang: "ios",
    options: ["`ip domain lookup`", "`ip dns server`", "`ip name-server 192.0.2.53`", "`ip domain name example.com`"],
    answer: 2,
    explain:
      "Querying 255.255.255.255 shows that lookups are enabled but no name server is configured, so R1 broadcasts. `ip dns server` would make R1 a DNS server, and the domain name is already set.",
  }),

  // ---------- 4.5 IPsec VPNs ----------
  dnd({
    section: "d4-4-5",
    prompt: "Drag each transport onto the VPN protocol that uses it.",
    pairs: [
      ["IKE (ISAKMP)", "UDP 500"],
      ["NAT traversal (NAT-T)", "UDP 4500"],
      ["ESP", "IP protocol 50"],
      ["AH", "IP protocol 51"],
      ["GRE", "IP protocol 47"],
    ],
    extra: ["TCP 49"],
    code: true,
    explain:
      "IKE negotiates the SAs on UDP 500 and moves to UDP 4500 when NAT is detected. ESP (IP 50) encrypts, AH (IP 51) authenticates without encryption, and GRE is IP 47. TCP 49 is TACACS+.",
  }),
  multi({
    section: "d4-4-5",
    prompt: "Which two statements about IPsec transport mode and tunnel mode are true? (Choose two.)",
    options: [
      "Transport mode encrypts the original IP header so that the real source is hidden.",
      "Tunnel mode encapsulates the entire original IP packet and adds a new IP header.",
      "Tunnel mode can be used only with AH.",
      "Site-to-site VPNs between two gateways normally use tunnel mode.",
      "Transport mode is required whenever traffic crosses the Internet.",
    ],
    answer: [1, 3],
    explain:
      "Tunnel mode wraps the whole original packet behind a new outer header, which is what gateway-to-gateway VPNs need. Transport mode keeps the original IP header and protects only the payload. It is used host to host or with GRE over IPsec.",
  }),
  multi({
    section: "d4-4-5",
    prompt:
      "Two sites need an encrypted VPN across the Internet that also runs OSPF between the site routers. The engineer chooses GRE over IPsec. Which two statements explain this choice? (Choose two.)",
    options: [
      "GRE provides strong encryption, so IPsec is optional.",
      "GRE can carry multicast, so OSPF hellos can run across the tunnel.",
      "A crypto-map (policy-based) IPsec tunnel carries OSPF multicast hellos without GRE.",
      "IPsec encrypts the GRE packets, adding the confidentiality that GRE lacks.",
      "GRE over IPsec is used only for remote-access clients.",
    ],
    answer: [1, 3],
    explain:
      "GRE carries multicast and routing protocols but has no encryption. Policy-based IPsec protects only unicast traffic that matches its ACL. Combining them gives a routable, encrypted site-to-site tunnel.",
  }),
  single({
    section: "d4-4-5",
    prompt:
      "Refer to the exhibit. The Site A router sits behind a NAT device. IKE negotiation starts, but the site-to-site tunnel never passes traffic. Which change on the Site B firewall fixes this?",
    exhibit: `Site B firewall log (inbound from 203.0.113.10 to 198.51.100.2)
permit udp 203.0.113.10:500  -> 198.51.100.2:500
deny   udp 203.0.113.10:4500 -> 198.51.100.2:4500
deny   udp 203.0.113.10:4500 -> 198.51.100.2:4500`,
    lang: "text",
    options: [
      "Permit IP protocol 50 (ESP), which the peers still send natively.",
      "Permit TCP 500 instead of UDP 500.",
      "Have the peers use AH instead of ESP so the traffic passes through NAT.",
      "Permit UDP 4500, which IKE and ESP move to when NAT is detected.",
    ],
    answer: 3,
    explain:
      "When NAT is detected, NAT-T moves IKE to UDP 4500 and wraps ESP in UDP 4500 too, so that port must be allowed. AH cannot cross NAT because it authenticates the IP header that NAT changes.",
  }),

  // ---------- 4.6 ACLs ----------
  single({
    section: "d4-4-6",
    prompt:
      "Refer to the exhibit. ACL 110 is applied inbound on R1's LAN interface. Host 192.168.10.25 pings 192.0.2.80. What happens to the echo request?",
    exhibit: `R1#show access-lists 110
Extended IP access list 110
    10 deny tcp 192.168.10.0 0.0.0.255 any eq telnet (12 matches)
    20 permit tcp 192.168.10.0 0.0.0.255 host 192.0.2.80 eq 443 (1543 matches)
    30 deny ip 192.168.10.0 0.0.0.255 192.0.2.0 0.0.0.255 (87 matches)
    40 permit icmp any any (41 matches)`,
    lang: "ios",
    options: [
      "Permitted by sequence 40, which allows ICMP from any source",
      "Denied by sequence 30, the first entry that matches",
      "Permitted by sequence 20, which matches host 192.0.2.80",
      "Denied by the implicit deny at the end of the ACL",
    ],
    answer: 1,
    explain:
      "ACLs are processed top-down and stop at the first match. ICMP is not TCP, so 10 and 20 do not match, but 30 matches all IP from the subnet to 192.0.2.0/24 and denies it before 40 is reached.",
  }),
  single({
    section: "d4-4-6",
    prompt:
      "Refer to the exhibit. Sales users must not reach the server LAN but must still reach everything else. The engineer uses standard ACL 10: `access-list 10 deny 10.1.1.0 0.0.0.255` and `access-list 10 permit any`. Where should it be applied?",
    exhibit: `[Sales 10.1.1.0/24]--Gi0/0/0 R1 Gi0/0/1----Gi0/0/1 R2 Gi0/0/0--[Servers 10.2.2.0/24]
                                                 R2 Gi0/0/2--[Internet edge]`,
    lang: "text",
    options: [
      "Outbound on R2 Gi0/0/0, toward the server LAN",
      "Inbound on R1 Gi0/0/0, the Sales LAN interface",
      "Inbound on R2 Gi0/0/1, from R1",
      "Outbound on R1 Gi0/0/1, toward R2",
    ],
    answer: 0,
    explain:
      "A standard ACL matches only the source, so it goes as close to the destination as possible. Any of the other placements would also block Sales from the Internet edge.",
  }),
  single({
    section: "d4-4-6",
    prompt:
      "Refer to the exhibit. SSH must also be allowed from host 10.20.5.15 without removing or retyping any existing entries. Which configuration achieves this?",
    exhibit: `R1#show access-lists MGMT-IN
Extended IP access list MGMT-IN
    10 permit tcp 10.10.99.0 0.0.0.255 any eq 22 (214 matches)
    20 deny tcp any any eq 22 (37 matches)
    30 permit ip any any (98112 matches)`,
    lang: "ios",
    options: [
      "`access-list MGMT-IN permit tcp host 10.20.5.15 any eq 22`",
      "`ip access-list extended MGMT-IN\n permit tcp host 10.20.5.15 any eq 22`",
      "`ip access-list extended MGMT-IN\n 25 permit tcp host 10.20.5.15 any eq 22`",
      "`ip access-list extended MGMT-IN\n 15 permit tcp host 10.20.5.15 any eq 22`",
    ],
    answer: 3,
    explain:
      "Named ACLs let you insert an entry by sequence number, and 15 places the permit before the deny at 20. An entry without a number is appended as 40, and 25 also lands after the deny, so neither would ever match.",
  }),
  single({
    section: "d4-4-6",
    prompt:
      "Refer to the exhibit. After the ACL was applied, all traffic arriving on Gi0/0/1 stopped and the OSPF neighbor on that interface went down. What should the engineer do?",
    exhibit: `ip access-list extended BLOCK-TELNET
 10 deny tcp any any eq telnet
!
interface GigabitEthernet0/0/1
 ip access-group BLOCK-TELNET in`,
    lang: "ios",
    options: [
      "Match UDP instead, because Telnet runs over UDP and the TCP entry matches everything.",
      "Apply the ACL outbound, because inbound ACLs filter all traffic.",
      "Add 20 permit ip any any, because every ACL ends with an implicit deny.",
      "Add a remark for OSPF, because named ACLs block routing protocols unless they are listed.",
    ],
    answer: 2,
    explain:
      "Every ACL ends with an invisible `deny any`, so an ACL with only deny entries blocks everything, including OSPF hellos. Add a permit after the deny.",
  }),
  single({
    section: "d4-4-6",
    prompt: "Refer to the exhibit. Which management connection to R1 succeeds?",
    exhibit: `access-list 15 permit 10.10.99.0 0.0.0.255
!
line vty 0 4
 access-class 15 in
 transport input ssh
 login local`,
    lang: "ios",
    options: ["SSH from 10.10.99.40", "Telnet from 10.10.99.40", "SSH from 10.10.98.20", "Telnet from 10.10.98.20"],
    answer: 0,
    explain:
      "`access-class 15 in` allows vty sessions only from 10.10.99.0/24 (everything else hits the implicit deny), and `transport input ssh` blocks Telnet from any source.",
  }),
  multi({
    section: "d4-4-6",
    prompt: "Which two statements about IPv4 ACLs on Cisco IOS are true? (Choose two.)",
    options: [
      "Standard ACLs match on the destination IPv4 address.",
      "Standard numbered ACLs use the ranges 1–99 and 1300–1999.",
      "An ACL that contains only deny entries permits all other traffic.",
      "Extended numbered ACLs use the ranges 100–199 and 1300–1999.",
      "Extended ACLs can match source, destination, protocol and port.",
    ],
    answer: [1, 4],
    explain:
      "Standard ACLs (1–99, 1300–1999) match only the source address. Extended ACLs (100–199, 2000–2699) add destination, protocol and ports. The implicit deny means a deny-only ACL blocks everything.",
  }),
  dnd({
    section: "d4-4-6",
    prompt: "Drag each address range onto the ACL entry that matches it.",
    pairs: [
      ["access-list 10 permit 10.1.1.0 0.0.0.255", "10.1.1.0 to 10.1.1.255"],
      ["access-list 10 permit 10.1.0.0 0.0.3.255", "10.1.0.0 to 10.1.3.255"],
      ["access-list 10 permit 10.1.1.0 0.0.0.15", "10.1.1.0 to 10.1.1.15"],
      ["access-list 10 permit host 10.1.1.10", "Only 10.1.1.10"],
      ["access-list 10 permit any", "Every IPv4 address"],
    ],
    extra: ["10.1.1.0 to 10.1.1.127"],
    code: true,
    explain:
      "A wildcard 0 bit must match and a 1 bit is ignored: 0.0.0.255 spans a /24, 0.0.3.255 spans four /24s (a /22), and 0.0.0.15 spans 16 addresses. `host` equals wildcard 0.0.0.0 and `any` equals 255.255.255.255.",
  }),

  // ---------- 4.7 Layer 2 security ----------
  single({
    section: "d4-4-7",
    prompt:
      "Refer to the exhibit. The DHCP server is reached through SW1's uplink Gi1/0/24. After DHCP snooping was enabled, clients on VLAN 10 no longer get addresses. What is the cause?",
    exhibit: `SW1#show ip dhcp snooping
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
-----------------------    -------    ------------    ----------------`,
    lang: "ios",
    options: [
      "DHCP snooping is not enabled for VLAN 10.",
      "No interface is trusted, so SW1 drops the server's replies arriving on Gi1/0/24.",
      "The access ports must be trusted so that clients can send DHCPDISCOVER messages.",
      "The rate limit on the uplink is too low for the number of clients.",
    ],
    answer: 1,
    explain:
      "Every port is untrusted by default, and DHCPOFFER/ACK messages arriving on an untrusted port are dropped. Configure `ip dhcp snooping trust` on Gi1/0/24 and leave the access ports untrusted.",
  }),
  single({
    section: "d4-4-7",
    prompt:
      "Refer to the exhibit. SW1 is a Layer 2 access switch with DHCP snooping enabled on VLAN 10 and its uplink trusted. The DHCP server is router R1 on the same VLAN, with no relay agent. Clients get no address, and R1 shows this debug output. What is the fix?",
    exhibit: `R1#debug ip dhcp server packet
DHCPD: inconsistent relay information.
DHCPD: relay information option exists, but giaddr is zero`,
    lang: "ios",
    options: [
      "Trust all access ports on SW1.",
      "Configure ip helper-address on SW1's access ports.",
      "Disable dynamic ARP inspection on VLAN 10.",
      "On SW1, stop inserting Option 82 with no ip dhcp snooping information option.",
    ],
    answer: 3,
    explain:
      "By default, snooping inserts Option 82 but leaves giaddr at 0, and an IOS DHCP server drops such requests. Disable insertion on the switch, or configure R1 to accept them with `ip dhcp relay information trust-all`.",
  }),
  single({
    section: "d4-4-7",
    prompt:
      "Refer to the exhibit. Dynamic ARP inspection was enabled on VLAN 20. A server with the static address 10.1.20.50 on Gi1/0/5 lost connectivity, while DHCP clients still work. Why?",
    exhibit: `%SW_DAI-4-DHCP_SNOOPING_DENY: 1 Invalid ARPs (Req) on Gi1/0/5, vlan 20.([0050.56ab.1234/10.1.20.50/0000.0000.0000/10.1.20.1/10:42:17 UTC Mon Dec 21 2026])

SW1#show ip dhcp snooping binding vlan 20
MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface
------------------  ---------------  ----------  -------------  ----  --------------------
00:50:56:AB:22:10   10.1.20.101      84213       dhcp-snooping   20    GigabitEthernet1/0/3
Total number of bindings: 1`,
    lang: "ios",
    options: [
      "DAI checks ARP against the DHCP snooping binding table, which has no entry for the static host.",
      "The server exceeded the default ARP rate limit on an untrusted port.",
      "The server's ARP request is invalid because its target MAC address is all zeros.",
      "DHCP snooping is disabled on VLAN 20, so DAI drops every ARP message.",
    ],
    answer: 0,
    explain:
      "DAI validates the sender IP/MAC in ARP against the snooping bindings, and a static host never creates one. Permit it with an ARP ACL (`ip arp inspection filter`). A rate-limit violation would err-disable the port with a different message.",
  }),
  single({
    section: "d4-4-7",
    prompt: "Refer to the exhibit. How should the engineer restore service on Gi1/0/7?",
    exhibit: `SW1#show port-security interface GigabitEthernet1/0/7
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
Security Violation Count   : 1`,
    lang: "ios",
    options: [
      "Wait for the aging time to expire; the port then recovers on its own.",
      "Change the violation mode to restrict; the port comes back up immediately.",
      "Remove the unauthorized device, then enter shutdown and no shutdown on Gi1/0/7.",
      "Enter clear port-security sticky; the port then returns to up/up automatically.",
    ],
    answer: 2,
    explain:
      "Shutdown mode err-disabled the port (Secure-shutdown). It stays down until `shutdown` / `no shutdown`, or until `errdisable recovery cause psecure-violation` is configured. Remove the offending device first, or the port shuts again.",
  }),
  multi({
    section: "d4-4-7",
    prompt: "Which two statements about port security violation modes are true? (Choose two.)",
    options: [
      "Protect drops frames from unknown MACs but does not log or increment the violation counter.",
      "Restrict err-disables the port after three violations.",
      "Protect err-disables the port and sends an SNMP trap.",
      "Shutdown is not the default violation mode.",
      "Restrict drops frames from unknown MACs, sends a syslog message and increments the violation counter.",
    ],
    answer: [0, 4],
    explain:
      "Protect drops silently, restrict drops with a log and a counter increase, and shutdown (the default) err-disables the port. Neither protect nor restrict ever disables the port.",
  }),
  dnd({
    section: "d4-4-7",
    prompt: "Drag each threat onto the Layer 2 security feature that mitigates it.",
    pairs: [
      ["DHCP snooping", "Rogue DHCP server"],
      ["Dynamic ARP inspection", "ARP spoofing"],
      ["Storm control", "Broadcast flood"],
      ["RA guard", "Rogue IPv6 router advertisements"],
      ["Port security", "Unauthorized MAC addresses"],
    ],
    explain:
      "Snooping drops server messages on untrusted ports, DAI drops ARP that does not match the bindings, and storm control limits broadcast/multicast/unicast floods. RA guard drops RAs from host ports, and port security limits which MAC addresses a port accepts.",
  }),
  single({
    section: "d4-4-7",
    prompt: "Refer to the exhibit. What happens when broadcast traffic on Gi1/0/10 reaches 6 percent of the link bandwidth?",
    exhibit: `interface GigabitEthernet1/0/10
 switchport mode access
 switchport access vlan 30
 storm-control broadcast level 5.00 3.00
 storm-control action shutdown`,
    lang: "ios",
    options: [
      "Broadcasts above 5 percent are dropped, and forwarding resumes when traffic falls below 3 percent.",
      "The port is error-disabled because broadcast traffic rose above the 5 percent threshold.",
      "The switch only sends an SNMP trap; no traffic is dropped.",
      "Broadcast traffic is rate-limited to 3 percent of the link bandwidth.",
    ],
    answer: 1,
    explain:
      "5.00 is the rising threshold and 3.00 the falling threshold. With `storm-control action shutdown`, crossing the rising threshold err-disables the port. Dropping above 5% and resuming below 3% is the default filtering behavior, which applies only without the shutdown action.",
  }),
  single({
    section: "d4-4-7",
    prompt: "Refer to the exhibit. Ports Gi1/0/1–24 connect only to end hosts. Rogue router advertisements from a host on Gi1/0/12 still reach other hosts. What should be changed?",
    exhibit: `ipv6 nd raguard policy EDGE
 device-role router
!
interface range GigabitEthernet1/0/1 - 24
 ipv6 nd raguard attach-policy EDGE`,
    lang: "ios",
    options: [
      "Attach the policy to the uplink instead of the access ports.",
      "Enable DHCP snooping on the host VLAN.",
      "Configure port security with a maximum of one MAC address.",
      "Change the policy to device-role host so RAs arriving on these ports are dropped.",
    ],
    answer: 3,
    explain:
      "RA guard drops RAs only on ports whose policy role is host, and `device-role router` permits them. Host is the default role, so removing that line also works. DHCP snooping and port security do not inspect RAs.",
  }),
];

export default questions;

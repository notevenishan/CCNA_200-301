export interface FillBlank {
  id: string;
  domain: number;
  sectionId: string;
  title: string;
  prompt: string;
  lang: string;
  /** Code with `[[n]]` placeholders; n indexes `answers`. */
  template: string;
  answers: string[];
  distractors: string[];
  explain: string;
}

export const fillBlanks: FillBlank[] = [
  {
    id: "fb-ipv4-iface",
    domain: 1,
    sectionId: "d1-1-3",
    title: "Router interface addressing",
    prompt: "Give Gi0/1 the last usable address of 172.16.8.0/22 and bring it up.",
    lang: "ios",
    template: `R1(config)# interface [[0]]
R1(config-if)# ip address [[1]] [[2]]
R1(config-if)# [[3]]`,
    answers: ["GigabitEthernet0/1", "172.16.11.254", "255.255.252.0", "no shutdown"],
    distractors: ["172.16.11.255", "172.16.8.254", "255.255.255.0", "255.255.248.0", "shutdown"],
    explain: "A /22 spans four /24s: 172.16.8.0 – 172.16.11.255. The broadcast is .11.255, so the last usable host is 172.16.11.254, mask 255.255.252.0. Router interfaces are shut by default.",
  },
  {
    id: "fb-ipv6-eui",
    domain: 1,
    sectionId: "d1-1-4",
    title: "IPv6 on a router interface",
    prompt: "Enable IPv6 routing, then let Gi0/0 build its interface ID from its MAC address inside 2001:db8:acad:10::/64.",
    lang: "ios",
    template: `R1(config)# ipv6 [[0]]
R1(config)# interface g0/0
R1(config-if)# ipv6 address 2001:db8:acad:10::/[[1]] [[2]]`,
    answers: ["unicast-routing", "64", "eui-64"],
    distractors: ["routing", "48", "128", "link-local", "autoconfig"],
    explain: "`ipv6 unicast-routing` makes the router forward IPv6 and send RAs. `eui-64` splits the MAC, inserts FFFE and flips the seventh bit to form the last 64 bits.",
  },
  {
    id: "fb-dhcp-server",
    domain: 1,
    sectionId: "d1-1-7",
    title: "IOS DHCP server",
    prompt: "Serve 192.168.50.0/24, keep .1 – .10 for static devices and hand out the gateway and DNS server.",
    lang: "ios",
    template: `R1(config)# ip dhcp [[0]] 192.168.50.1 192.168.50.10
R1(config)# ip dhcp pool OFFICE
R1(dhcp-config)# [[1]] 192.168.50.0 255.255.255.0
R1(dhcp-config)# [[2]] 192.168.50.1
R1(dhcp-config)# [[3]] 8.8.8.8`,
    answers: ["excluded-address", "network", "default-router", "dns-server"],
    distractors: ["exclude", "subnet", "default-gateway", "ip name-server", "gateway"],
    explain: "Exclusions are global (`ip dhcp excluded-address`). Inside the pool it is `network`, `default-router` (not default-gateway) and `dns-server`.",
  },
  {
    id: "fb-dhcp-relay",
    domain: 1,
    sectionId: "d1-1-7",
    title: "DHCP relay on an SVI",
    prompt: "Clients in VLAN 30 get 169.254.x.x addresses. The DHCP server is 10.9.9.9, three hops away. Fix it on the Layer 3 switch.",
    lang: "ios",
    template: `DSW1(config)# interface [[0]]
DSW1(config-if)# ip [[1]] [[2]]`,
    answers: ["vlan 30", "helper-address", "10.9.9.9"],
    distractors: ["g1/0/48", "dhcp-relay", "dhcp server", "10.30.0.1"],
    explain: "Relay goes on the interface that receives the client broadcasts, which for VLAN 30 is SVI 30. `ip helper-address` turns the broadcast into a unicast to the server.",
  },
  {
    id: "fb-access-voice",
    domain: 2,
    sectionId: "d2-2-2",
    title: "Desk port with an IP phone",
    prompt: "Gi1/0/12 connects an IP phone with a PC behind it. Data is VLAN 10, voice is VLAN 110, and the port must come up immediately.",
    lang: "ios",
    template: `SW1(config)# interface g1/0/12
SW1(config-if)# switchport mode [[0]]
SW1(config-if)# switchport [[1]] vlan 10
SW1(config-if)# switchport [[2]] vlan 110
SW1(config-if)# spanning-tree [[3]]`,
    answers: ["access", "access", "voice", "portfast"],
    distractors: ["trunk", "native", "data", "bpdufilter", "dynamic auto"],
    explain: "A phone port stays an access port: the data VLAN is untagged and the voice VLAN is tagged via CDP/LLDP-MED. PortFast moves an edge port straight to forwarding.",
  },
  {
    id: "fb-trunk",
    domain: 2,
    sectionId: "d2-2-1",
    title: "802.1Q trunk with a safe native VLAN",
    prompt: "Hard-code a trunk on Gi1/0/48, use native VLAN 999, and add VLAN 40 to the existing allowed list without removing anything.",
    lang: "ios",
    template: `SW1(config-if)# switchport mode [[0]]
SW1(config-if)# switchport [[1]]
SW1(config-if)# switchport trunk native vlan [[2]]
SW1(config-if)# switchport trunk allowed vlan [[3]] 40`,
    answers: ["trunk", "nonegotiate", "999", "add"],
    distractors: ["dynamic desirable", "negotiate", "1", "except", "remove"],
    explain: "`switchport nonegotiate` stops DTP. Without `add`, `switchport trunk allowed vlan 40` replaces the whole list and every other VLAN stops crossing the trunk.",
  },
  {
    id: "fb-lacp",
    domain: 2,
    sectionId: "d2-2-1",
    title: "Layer 3 LACP EtherChannel",
    prompt: "Bundle Gi1/0/1-2 into a routed port-channel 5 that actively negotiates LACP.",
    lang: "ios",
    template: `DSW1(config)# interface [[0]] g1/0/1 - 2
DSW1(config-if-range)# [[1]]
DSW1(config-if-range)# channel-group 5 mode [[2]]
DSW1(config)# interface port-channel 5
DSW1(config-if)# ip address 10.0.5.1 255.255.255.252`,
    answers: ["range", "no switchport", "active"],
    distractors: ["group", "switchport mode routed", "desirable", "on", "passive"],
    explain: "Member ports must be Layer 3 (`no switchport`) before they join a routed port-channel. `active` sends LACP; `desirable` is PAgP; `on` uses no protocol.",
  },
  {
    id: "fb-stp",
    domain: 2,
    sectionId: "d2-2-5",
    title: "Rapid PVST+ root and guards",
    prompt: "Make this switch root for VLAN 10 and protect the edge and downlink ports.",
    lang: "ios",
    template: `DSW1(config)# spanning-tree mode [[0]]
DSW1(config)# spanning-tree vlan 10 root [[1]]
DSW1(config)# interface g1/0/20
DSW1(config-if)# spanning-tree bpduguard [[2]]
DSW1(config)# interface g1/0/10
DSW1(config-if)# spanning-tree guard [[3]]`,
    answers: ["rapid-pvst", "primary", "enable", "root"],
    distractors: ["pvst", "mst", "secondary", "default", "loop"],
    explain: "`root primary` sets priority 24576 (or lower if needed). BPDU guard err-disables an edge port that hears a BPDU; root guard blocks a port that receives a superior BPDU (root-inconsistent).",
  },
  {
    id: "fb-svi",
    domain: 2,
    sectionId: "d2-2-1",
    title: "Inter-VLAN routing with SVIs",
    prompt: "Route between VLAN 10 and VLAN 20 on a Layer 3 switch.",
    lang: "ios",
    template: `DSW1(config)# ip [[0]]
DSW1(config)# interface [[1]] 10
DSW1(config-if)# ip address 10.10.10.1 255.255.255.0
DSW1(config-if)# [[2]]`,
    answers: ["routing", "vlan", "no shutdown"],
    distractors: ["unicast-routing", "gigabitethernet", "switchport", "encapsulation dot1q 10"],
    explain: "`ip routing` is off by default on many switches. An SVI is `interface vlan N`, and it only comes up if the VLAN exists and has at least one active port forwarding in it.",
  },
  {
    id: "fb-static",
    domain: 3,
    sectionId: "d3-3-2",
    title: "Default, host and floating static routes",
    prompt: "Primary default via 203.0.113.1, a backup default via 198.51.100.1 that only installs if the primary fails, and a host route to 192.0.2.50.",
    lang: "ios",
    template: `R1(config)# ip route [[0]] 0.0.0.0 203.0.113.1
R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 [[1]]
R1(config)# ip route 192.0.2.50 [[2]] 198.51.100.1`,
    answers: ["0.0.0.0", "250", "255.255.255.255"],
    distractors: ["255.255.255.0", "1", "0", "0.0.0.255", "permanent"],
    explain: "A floating static has a higher administrative distance than the primary (static default is 1), so it only enters the routing table when the primary disappears. A host route uses a /32 mask.",
  },
  {
    id: "fb-ospf",
    domain: 3,
    sectionId: "d3-3-3",
    title: "OSPFv2 process",
    prompt: "Advertise 10.1.0.0/16 into area 0, set a stable router ID and stop hellos toward users on Gi0/1.",
    lang: "ios",
    template: `R1(config)# router ospf 1
R1(config-router)# [[0]] 1.1.1.1
R1(config-router)# network 10.1.0.0 [[1]] area [[2]]
R1(config-router)# [[3]] g0/1`,
    answers: ["router-id", "0.0.255.255", "0", "passive-interface"],
    distractors: ["255.255.0.0", "0.0.0.255", "1", "hostname", "no network"],
    explain: "OSPF `network` statements use a wildcard mask (inverse of 255.255.0.0 is 0.0.255.255). A passive interface is still advertised but sends no hellos, so no neighbour can form there.",
  },
  {
    id: "fb-ospf-p2p",
    domain: 3,
    sectionId: "d3-3-3",
    title: "OSPF interface settings",
    prompt: "Enable OSPF directly on the interface, remove the DR/BDR election on this point-to-point Ethernet link, and give R1 the highest possible priority so it is preferred as DR on the LAN.",
    lang: "ios",
    template: `R1(config)# interface g0/0
R1(config-if)# ip ospf 1 [[0]] 0
R1(config-if)# ip ospf network [[1]]
R1(config)# interface g0/1
R1(config-if)# ip ospf priority [[2]]`,
    answers: ["area", "point-to-point", "255"],
    distractors: ["network", "broadcast", "0", "1", "non-broadcast"],
    explain: "Priority 255 makes this router win the DR election (priority 0 would mean never DR). The election is not preemptive, so it only wins when the election runs.",
  },
  {
    id: "fb-ospfv3",
    domain: 3,
    sectionId: "d3-3-3",
    title: "OSPFv3 on an IPv6-only router",
    prompt: "This router has no IPv4 addresses. Bring Gi0/0 into OSPFv3 area 0.",
    lang: "ios",
    template: `R2(config)# ipv6 unicast-routing
R2(config)# router [[0]] 1
R2(config-router)# router-id [[1]]
R2(config)# interface g0/0
R2(config-if)# ospfv3 1 [[2]] area 0`,
    answers: ["ospfv3", "2.2.2.2", "ipv6"],
    distractors: ["ospf", "2001:db8::2", "ip", "network"],
    explain: "OSPFv3 still uses a 32-bit dotted router ID. With no IPv4 address to borrow from, you must set it by hand or the process will not start.",
  },
  {
    id: "fb-hsrp",
    domain: 3,
    sectionId: "d3-3-4",
    title: "HSRP active router",
    prompt: "Make R1 the active gateway for 10.1.1.1 and let it reclaim the role after a reboot.",
    lang: "ios",
    template: `R1(config-if)# standby 1 ip [[0]]
R1(config-if)# standby 1 [[1]] 120
R1(config-if)# standby 1 [[2]]`,
    answers: ["10.1.1.1", "priority", "preempt"],
    distractors: ["10.1.1.2", "track", "weight", "master"],
    explain: "Higher priority wins (default 100). HSRP preemption is off by default, so without `preempt` R1 stays standby after it recovers.",
  },
  {
    id: "fb-ssh",
    domain: 4,
    sectionId: "d4-4-1",
    title: "SSH-only management",
    prompt: "Complete the prerequisites, store the admin password as a hash, and lock the VTY lines to SSH with local logins.",
    lang: "ios",
    template: `R1(config)# ip domain name corp.example
R1(config)# crypto key generate [[0]] modulus 2048
R1(config)# username admin privilege 15 [[1]] Adm1n!
R1(config)# line vty 0 4
R1(config-line)# login [[2]]
R1(config-line)# transport input [[3]]`,
    answers: ["rsa", "secret", "local", "ssh"],
    distractors: ["dsa", "password", "tacacs", "telnet", "all"],
    explain: "SSH needs a hostname, a domain name and RSA keys. `secret` stores a hashed password; `password` is plain or type 7. `transport input ssh` blocks Telnet.",
  },
  {
    id: "fb-aaa",
    domain: 4,
    sectionId: "d4-4-1",
    title: "AAA with RADIUS and local fallback",
    prompt: "Authenticate logins against RADIUS server NPS1, falling back to local users only if RADIUS is unreachable.",
    lang: "ios",
    template: `R1(config)# aaa [[0]]
R1(config)# radius server NPS1
R1(config-radius-server)# address ipv4 10.9.9.30 auth-port [[1]] acct-port 1813
R1(config-radius-server)# key R4diusKey
R1(config)# aaa authentication login default group [[2]] [[3]]`,
    answers: ["new-model", "1812", "radius", "local"],
    distractors: ["enable", "49", "1646", "tacacs+", "none"],
    explain: "Method lists are tried in order, and the next method is used only on an error (server unreachable), never after a rejected password. RADIUS uses UDP 1812/1813; TACACS+ uses TCP 49.",
  },
  {
    id: "fb-scp",
    domain: 4,
    sectionId: "d4-4-2",
    title: "Secure file transfer with SCP",
    prompt: "Turn on the SCP server, then copy a new image into flash from the workstation 10.9.9.40 over SCP and confirm it is intact.",
    lang: "ios",
    template: `R1(config)# ip scp server [[0]]
R1# copy [[1]]//admin@10.9.9.40/c8000-universalk9.17.12.04.SPA.bin flash:
R1# [[2]] /md5 flash:c8000-universalk9.17.12.04.SPA.bin`,
    answers: ["enable", "scp:", "verify"],
    distractors: ["start", "tftp:", "ftp:", "check", "show"],
    explain: "`ip scp server enable` lets workstations push files to the router (it also needs SSH and an authorized privilege-15 user). `copy scp://` makes the router an SCP client that pulls the file. `verify /md5` compares the hash with the one Cisco publishes.",
  },
  {
    id: "fb-pat",
    domain: 4,
    sectionId: "d4-4-3",
    title: "PAT on IOS XE",
    prompt: "Translate the inside LAN to the address of Gi0/0 using port numbers.",
    lang: "ios",
    template: `R1(config)# access-list 1 permit 192.168.1.0 [[0]]
R1(config)# interface g0/1
R1(config-if)# ip nat [[1]]
R1(config)# interface g0/0
R1(config-if)# ip nat [[2]]
R1(config)# ip nat inside source list 1 interface g0/0 [[3]]`,
    answers: ["0.0.0.255", "inside", "outside", "overload"],
    distractors: ["255.255.255.0", "pool", "static", "translate", "port"],
    explain: "The ACL uses a wildcard mask. Without `overload` this is dynamic one-to-one NAT and only one inside host at a time can use the address.",
  },
  {
    id: "fb-acl-ext",
    domain: 4,
    sectionId: "d4-4-6",
    title: "Named extended ACL",
    prompt: "Allow 10.1.1.0/24 to SSH to the server 10.2.2.5, block it from everything else on the server, and permit all other traffic.",
    lang: "ios",
    template: `R1(config)# ip access-list [[0]] SERVER-IN
R1(config-ext-nacl)# permit tcp 10.1.1.0 0.0.0.255 host 10.2.2.5 eq [[1]]
R1(config-ext-nacl)# deny ip 10.1.1.0 0.0.0.255 [[2]] 10.2.2.5
R1(config-ext-nacl)# permit ip [[3]] any
R1(config)# interface g0/1
R1(config-if)# ip access-group SERVER-IN in`,
    answers: ["extended", "22", "host", "any"],
    distractors: ["standard", "23", "443", "0.0.0.0", "all"],
    explain: "Extended ACLs match source, destination, protocol and port; place them close to the source. Without the final permit the implicit deny would drop all other traffic.",
  },
  {
    id: "fb-l2sec",
    domain: 4,
    sectionId: "d4-4-7",
    title: "DHCP snooping, DAI and port security",
    prompt: "Protect VLAN 10. The uplink Gi1/0/48 leads to the real DHCP server. Port-security violations on Gi1/0/5 must be dropped and logged without disabling the port.",
    lang: "ios",
    template: `SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10
SW1(config)# ip arp [[0]] vlan 10
SW1(config)# interface g1/0/48
SW1(config-if)# ip dhcp snooping [[1]]
SW1(config)# interface g1/0/5
SW1(config-if)# switchport port-security maximum 2
SW1(config-if)# switchport port-security violation [[2]]`,
    answers: ["inspection", "trust", "restrict"],
    distractors: ["snooping", "enable", "drop", "err-disable"],
    explain: "DAI checks ARP against the DHCP snooping binding table, so snooping must be on. Only the port toward the legitimate server is trusted. `restrict` drops, logs and counts but keeps the port up.",
  },
  {
    id: "fb-syslog",
    domain: 5,
    sectionId: "d5-5-6",
    title: "Syslog to a collector",
    prompt: "Send errors, warnings and everything more severe to 10.9.9.50, with millisecond timestamps.",
    lang: "ios",
    template: `R1(config)# service timestamps log datetime [[0]]
R1(config)# logging [[1]] 10.9.9.50
R1(config)# logging trap [[2]]`,
    answers: ["msec", "host", "warnings"],
    distractors: ["seconds", "server", "errors", "notifications", "debugging"],
    explain: "`logging trap warnings` sends level 4 and everything more severe (0–4), which includes errors (3). Choosing `errors` would miss the warnings.",
  },
  {
    id: "fb-ansible",
    domain: 5,
    sectionId: "d5-5-5",
    title: "Ansible: run show commands",
    prompt: "Complete the play that runs `show ip interface brief` on every IOS XE router and prints the output.",
    lang: "yaml",
    template: `- name: Collect interface status
  hosts: routers
  gather_facts: false
  vars:
    ansible_connection: ansible.netcommon.[[0]]
    ansible_network_os: cisco.ios.ios
  tasks:
    - name: Run show command
      cisco.ios.[[1]]:
        commands: show ip interface brief
      [[2]]: output
    - ansible.builtin.debug:
        var: output.stdout_lines`,
    answers: ["network_cli", "ios_command", "register"],
    distractors: ["ssh", "ios_config", "save", "netconf", "store"],
    explain: "Network devices use the `network_cli` connection over SSH (Ansible is agentless). `ios_command` runs exec commands; `ios_config` pushes configuration. `register` saves the result in a variable.",
  },
];

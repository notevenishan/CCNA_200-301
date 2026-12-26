import type { DeviceSpec } from "../lib/ios";

/**
 * A check passes when a running-config section (exact key or pattern) holds a line matching `line`,
 * when any command in the history matches `ran`, or when any of `any` passes.
 */
export type Check = { in: string | RegExp; line: RegExp } | { ran: RegExp } | { any: Check[] };

export interface LabTask {
  text: string;
  /** Commands that complete the task, shown on request. */
  hint: string;
  checks: Check[];
}

export interface Lab {
  id: string;
  title: string;
  domain: number;
  sectionId: string;
  scenario: string;
  topology?: string;
  device: DeviceSpec;
  tasks: LabTask[];
  shows?: { match: RegExp; output: string }[];
}

const range = (prefix: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${from + i}`);
const SWITCH_PORTS = [...range("GigabitEthernet1/0/", 1, 24), "GigabitEthernet1/0/48"];
const ROUTER_PORTS = ["GigabitEthernet0/0", "GigabitEthernet0/1", "GigabitEthernet0/2"];
const cfg = (inKey: string | RegExp, line: RegExp): Check => ({ in: inKey, line });
const iface = (n: string) => `interface ${n}`;
const VTY = /^line vty 0 (4|15)$/;
const OSPF = /^router ospf \d+$/;
const OSPF3 = /^(router ospfv3 \d+( > address-family ipv6 unicast)?|ipv6 router ospf \d+)$/;
const SAVE: Check = { ran: /^(write( memory)?|copy running-config startup-config)$/ };

export const labs: Lab[] = [
  {
    id: "lab-ssh",
    title: "Secure management access with SSH",
    domain: 4,
    sectionId: "d4-4-1",
    scenario: "A new edge router arrives with a factory config. Harden management access before it goes into the rack: local credentials, SSH version 2 only, and nothing else allowed on the VTY lines.",
    device: { hostname: "Router", kind: "router", interfaces: ROUTER_PORTS },
    tasks: [
      { text: "Name the router R1-EDGE.", hint: "hostname R1-EDGE", checks: [cfg("global", /^hostname R1-EDGE$/)] },
      { text: "Protect privileged EXEC with an enable secret (any value).", hint: "enable secret Str0ngEnable!", checks: [cfg("global", /^enable (algorithm-type \S+ )?secret \S+/)] },
      { text: "Create a local user admin with privilege 15 and a secret.", hint: "username admin privilege 15 secret Adm1nPass!", checks: [cfg("global", /^username admin privilege 15 (algorithm-type \S+ )?secret \S+/)] },
      { text: "Set the domain name to lab.local (SSH keys need it).", hint: "ip domain name lab.local", checks: [cfg("global", /^ip domain[ -]name lab\.local$/)] },
      { text: "Generate a 2048-bit (or larger) RSA key pair.", hint: "crypto key generate rsa modulus 2048", checks: [{ ran: /^crypto key generate rsa modulus (2048|3072|4096)$/ }] },
      { text: "Allow SSH version 2 only.", hint: "ip ssh version 2", checks: [cfg("global", /^ip ssh version 2$/)] },
      { text: "On VTY 0 4, authenticate against the local user database.", hint: "line vty 0 4\n login local", checks: [cfg(VTY, /^login local$/)] },
      { text: "On VTY 0 4, accept SSH only (no Telnet).", hint: "line vty 0 4\n transport input ssh", checks: [cfg(VTY, /^transport input ssh$/)] },
      { text: "Save the configuration so it survives a reload.", hint: "end\ncopy running-config startup-config", checks: [SAVE] },
    ],
  },
  {
    id: "lab-edge",
    title: "Edge ports for a PC, IP phone and printer",
    domain: 2,
    sectionId: "d2-2-2",
    scenario: "Desk 5 has an IP phone with a PC daisy-chained behind it on Gi1/0/5. A network printer sits on Gi1/0/6. Build the VLANs and the edge ports so both come up instantly and stay safe from rogue switches.",
    topology: `  [PC]──[IP phone]──Gi1/0/5┐
                          SW1
            [Printer]──Gi1/0/6┘`,
    device: { hostname: "SW1", kind: "switch", interfaces: SWITCH_PORTS },
    tasks: [
      { text: "Create VLAN 10 named USERS.", hint: "vlan 10\n name USERS", checks: [cfg("vlan 10", /^name USERS$/)] },
      { text: "Create VLAN 20 named VOICE.", hint: "vlan 20\n name VOICE", checks: [cfg("vlan 20", /^name VOICE$/)] },
      { text: "Create VLAN 30 named PRINTERS.", hint: "vlan 30\n name PRINTERS", checks: [cfg("vlan 30", /^name PRINTERS$/)] },
      { text: "Make Gi1/0/5 a static access port in VLAN 10.", hint: "interface g1/0/5\n switchport mode access\n switchport access vlan 10", checks: [cfg(iface("GigabitEthernet1/0/5"), /^switchport mode access$/), cfg(iface("GigabitEthernet1/0/5"), /^switchport access vlan 10$/)] },
      { text: "Give the phone on Gi1/0/5 the voice VLAN 20.", hint: " switchport voice vlan 20", checks: [cfg(iface("GigabitEthernet1/0/5"), /^switchport voice vlan 20$/)] },
      { text: "Put the printer port Gi1/0/6 in access VLAN 30.", hint: "interface g1/0/6\n switchport mode access\n switchport access vlan 30", checks: [cfg(iface("GigabitEthernet1/0/6"), /^switchport mode access$/), cfg(iface("GigabitEthernet1/0/6"), /^switchport access vlan 30$/)] },
      { text: "Enable PortFast and BPDU guard on both edge ports.", hint: "interface range g1/0/5 - 6\n spanning-tree portfast\n spanning-tree bpduguard enable", checks: ["GigabitEthernet1/0/5", "GigabitEthernet1/0/6"].flatMap((p) => [cfg(iface(p), /^spanning-tree portfast( edge)?$/), cfg(iface(p), /^spanning-tree bpduguard enable$/)]) },
      { text: "Verify the port assignments with show vlan brief.", hint: "do show vlan brief", checks: [{ ran: /^show vlan( brief)?$/ }] },
    ],
  },
  {
    id: "lab-trunk",
    title: "802.1Q trunk to the distribution switch",
    domain: 2,
    sectionId: "d2-2-1",
    scenario: "SW1's uplink Gi1/0/24 connects to DSW1. Build a hard-coded 802.1Q trunk that carries only the VLANs in use, with an unused native VLAN. Then a new VLAN 30 must be added without disturbing the others.",
    topology: `SW1 Gi1/0/24 ════ 802.1Q ════ Gi1/0/1 DSW1`,
    device: { hostname: "SW1", kind: "switch", interfaces: SWITCH_PORTS, initial: { "vlan 10": ["name USERS"], "vlan 20": ["name VOICE"], "vlan 99": ["name NATIVE"] } },
    tasks: [
      { text: "Make Gi1/0/24 a static trunk.", hint: "interface g1/0/24\n switchport mode trunk", checks: [cfg(iface("GigabitEthernet1/0/24"), /^switchport mode trunk$/)] },
      { text: "Turn off DTP negotiation on the trunk.", hint: " switchport nonegotiate", checks: [cfg(iface("GigabitEthernet1/0/24"), /^switchport nonegotiate$/)] },
      { text: "Set the native VLAN to 99.", hint: " switchport trunk native vlan 99", checks: [cfg(iface("GigabitEthernet1/0/24"), /^switchport trunk native vlan 99$/)] },
      { text: "Allow only VLANs 10, 20 and 99 on the trunk.", hint: " switchport trunk allowed vlan 10,20,99", checks: [cfg(iface("GigabitEthernet1/0/24"), /^switchport trunk allowed vlan 10,20,(30,)?99$/)] },
      { text: "Create VLAN 30 named PRINTERS.", hint: "vlan 30\n name PRINTERS", checks: [cfg("vlan 30", /^name PRINTERS$/)] },
      { text: "Add VLAN 30 to the trunk without removing 10, 20 or 99. (The trap: leaving out add replaces the list.)", hint: "interface g1/0/24\n switchport trunk allowed vlan add 30", checks: [cfg(iface("GigabitEthernet1/0/24"), /^switchport trunk allowed vlan 10,20,30,99$/)] },
      { text: "Verify with show interfaces trunk.", hint: "do show interfaces trunk", checks: [{ ran: /^show interfaces trunk/ }] },
    ],
  },
  {
    id: "lab-lacp",
    title: "LACP EtherChannel between switches",
    domain: 2,
    sectionId: "d2-2-1",
    scenario: "Two uplinks, Gi1/0/1 and Gi1/0/2, run from SW1 to SW2. Bundle them with LACP so both links forward instead of one being blocked by spanning tree, and trunk the bundle.",
    topology: `SW1 Gi1/0/1 ════╗
                ╠═ Po1 (LACP) ═ SW2
SW1 Gi1/0/2 ════╝`,
    device: { hostname: "SW1", kind: "switch", interfaces: SWITCH_PORTS, initial: { "vlan 10": ["name USERS"], "vlan 20": ["name SERVERS"] } },
    tasks: [
      { text: "Put Gi1/0/1 and Gi1/0/2 in channel-group 1 so this side actively starts LACP.", hint: "interface range g1/0/1 - 2\n channel-group 1 mode active", checks: ["GigabitEthernet1/0/1", "GigabitEthernet1/0/2"].map((p) => cfg(iface(p), /^channel-group 1 mode active$/)) },
      { text: "Configure Port-channel1 as an 802.1Q trunk.", hint: "interface port-channel 1\n switchport mode trunk", checks: [cfg(iface("Port-channel1"), /^switchport mode trunk$/)] },
      { text: "Allow only VLANs 10 and 20 on Port-channel1.", hint: " switchport trunk allowed vlan 10,20", checks: [cfg(iface("Port-channel1"), /^switchport trunk allowed vlan 10,20$/)] },
      { text: "Check the bundle with show etherchannel summary.", hint: "do show etherchannel summary", checks: [{ ran: /^show etherchannel summary/ }] },
    ],
  },
  {
    id: "lab-svi",
    title: "Inter-VLAN routing on a Layer 3 switch",
    domain: 2,
    sectionId: "d2-2-1",
    scenario: "DSW1 must route between VLAN 10 and VLAN 20 using SVIs, and reach the WAN router through a routed uplink on Gi1/0/48.",
    topology: `VLAN 10 ─┐            Gi1/0/48 10.0.0.2/30
          DSW1 (L3) ─────────────────── R1 10.0.0.1
VLAN 20 ─┘`,
    device: { hostname: "DSW1", kind: "switch", interfaces: SWITCH_PORTS, initial: { "vlan 10": ["name USERS"], "vlan 20": ["name SERVERS"] } },
    tasks: [
      { text: "Turn on IPv4 routing.", hint: "ip routing", checks: [cfg("global", /^ip routing$/)] },
      { text: "Create SVI VLAN 10 with 10.10.10.1/24 and bring it up.", hint: "interface vlan 10\n ip address 10.10.10.1 255.255.255.0\n no shutdown", checks: [cfg(iface("Vlan10"), /^ip address 10\.10\.10\.1 255\.255\.255\.0$/), cfg(iface("Vlan10"), /^no shutdown$/)] },
      { text: "Create SVI VLAN 20 with 10.10.20.1/24 and bring it up.", hint: "interface vlan 20\n ip address 10.10.20.1 255.255.255.0\n no shutdown", checks: [cfg(iface("Vlan20"), /^ip address 10\.10\.20\.1 255\.255\.255\.0$/), cfg(iface("Vlan20"), /^no shutdown$/)] },
      { text: "Make Gi1/0/48 a routed port with 10.0.0.2/30.", hint: "interface g1/0/48\n no switchport\n ip address 10.0.0.2 255.255.255.252", checks: [cfg(iface("GigabitEthernet1/0/48"), /^no switchport$/), cfg(iface("GigabitEthernet1/0/48"), /^ip address 10\.0\.0\.2 255\.255\.255\.252$/)] },
      { text: "Add a default route to R1 (10.0.0.1).", hint: "ip route 0.0.0.0 0.0.0.0 10.0.0.1", checks: [cfg("global", /^ip route 0\.0\.0\.0 0\.0\.0\.0 10\.0\.0\.1$/)] },
      { text: "Confirm the SVIs are up/up with show ip interface brief.", hint: "do show ip interface brief", checks: [{ ran: /^show ip interface brief/ }] },
    ],
  },
  {
    id: "lab-stp",
    title: "Rapid PVST+ root and protection",
    domain: 2,
    sectionId: "d2-2-5",
    scenario: "DSW1 is the distribution switch and must be the root bridge for VLANs 10 and 20. Gi1/0/10 faces an access switch that must never become root, Gi1/0/1 is the alternate-path uplink to DSW2, and Gi1/0/20 is a server edge port.",
    device: { hostname: "DSW1", kind: "switch", interfaces: SWITCH_PORTS, initial: { "vlan 10": ["name USERS"], "vlan 20": ["name SERVERS"] } },
    tasks: [
      { text: "Run Rapid PVST+.", hint: "spanning-tree mode rapid-pvst", checks: [cfg("global", /^spanning-tree mode rapid-pvst$/)] },
      {
        text: "Make DSW1 the root bridge for VLAN 10 and VLAN 20.",
        hint: "spanning-tree vlan 10,20 root primary",
        checks: ["10", "20"].map((v) => cfg("global", new RegExp(`^spanning-tree vlan (\\S*,)?${v}(,\\S*)? (root primary|priority (0|4096|8192|12288|16384|20480|24576))$`))),
      },
      { text: "Stop the access switch on Gi1/0/10 from ever becoming root.", hint: "interface g1/0/10\n spanning-tree guard root", checks: [cfg(iface("GigabitEthernet1/0/10"), /^spanning-tree guard root$/)] },
      { text: "Protect Gi1/0/1 against a unidirectional link turning the alternate port into a loop.", hint: "interface g1/0/1\n spanning-tree guard loop", checks: [cfg(iface("GigabitEthernet1/0/1"), /^spanning-tree guard loop$/)] },
      { text: "Make Gi1/0/20 an edge port that err-disables if a BPDU arrives.", hint: "interface g1/0/20\n spanning-tree portfast\n spanning-tree bpduguard enable", checks: [cfg(iface("GigabitEthernet1/0/20"), /^spanning-tree portfast( edge)?$/), cfg(iface("GigabitEthernet1/0/20"), /^spanning-tree bpduguard enable$/)] },
    ],
    shows: [
      {
        match: /^spanning-tree( vlan 10)?$/,
        output: `VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0c1a.2b3c.4d00
             This bridge is the root
  Bridge ID  Priority    24586  (priority 24576 sys-id-ext 10)
             Address     0c1a.2b3c.4d00

Interface           Role Sts Cost      Prio.Nbr Type
------------------- ---- --- --------- -------- --------------------------------
Gi1/0/1             Desg FWD 4         128.1    P2p
Gi1/0/10            Desg FWD 4         128.10   P2p
Gi1/0/20            Desg FWD 4         128.20   P2p Edge`,
      },
    ],
  },
  {
    id: "lab-static",
    title: "Static, floating and IPv6 routes",
    domain: 3,
    sectionId: "d3-3-2",
    scenario: "R1 has two ISPs. ISP1 on Gi0/0 is primary; ISP2 on Gi0/1 is backup only. A partner server 192.0.2.10 must always go via ISP2. Add the IPv6 routes too.",
    topology: `ISP1 203.0.113.1 ── Gi0/0 203.0.113.2/30
                              R1 ── Gi0/2 LAN 10.1.1.1/24
ISP2 198.51.100.1 ── Gi0/1 198.51.100.2/30   (IPv6 link-local of ISP2: FE80::2)`,
    device: {
      hostname: "R1",
      kind: "router",
      interfaces: ROUTER_PORTS,
      initial: {
        [iface("GigabitEthernet0/0")]: ["ip address 203.0.113.2 255.255.255.252", "ipv6 address 2001:DB8:FFFF::2/64", "no shutdown"],
        [iface("GigabitEthernet0/1")]: ["ip address 198.51.100.2 255.255.255.252", "ipv6 address 2001:DB8:EEEE::2/64", "no shutdown"],
        [iface("GigabitEthernet0/2")]: ["ip address 10.1.1.1 255.255.255.0", "no shutdown"],
      },
    },
    tasks: [
      { text: "Add the primary IPv4 default route via ISP1 (203.0.113.1).", hint: "ip route 0.0.0.0 0.0.0.0 203.0.113.1", checks: [cfg("global", /^ip route 0\.0\.0\.0 0\.0\.0\.0 (GigabitEthernet0\/0 )?203\.0\.113\.1$/)] },
      { text: "Add a floating default route via ISP2 (198.51.100.1) with administrative distance 200.", hint: "ip route 0.0.0.0 0.0.0.0 198.51.100.1 200", checks: [cfg("global", /^ip route 0\.0\.0\.0 0\.0\.0\.0 (GigabitEthernet0\/1 )?198\.51\.100\.1 200$/)] },
      { text: "Add a host route so 192.0.2.10 always uses ISP2.", hint: "ip route 192.0.2.10 255.255.255.255 198.51.100.1", checks: [cfg("global", /^ip route 192\.0\.2\.10 255\.255\.255\.255 (GigabitEthernet0\/1 )?198\.51\.100\.1$/)] },
      { text: "Enable IPv6 routing.", hint: "ipv6 unicast-routing", checks: [cfg("global", /^ipv6 unicast-routing$/)] },
      { text: "Add an IPv6 default route via ISP1 2001:db8:ffff::1.", hint: "ipv6 route ::/0 2001:db8:ffff::1", checks: [cfg("global", /^ipv6 route ::\/0 (GigabitEthernet0\/0 )?2001:db8:ffff::1$/i)] },
      { text: "Route 2001:db8:20::/64 via ISP2's link-local address FE80::2. (A link-local next hop needs the exit interface.)", hint: "ipv6 route 2001:db8:20::/64 g0/1 fe80::2", checks: [cfg("global", /^ipv6 route 2001:db8:20::\/64 GigabitEthernet0\/1 fe80::2$/i)] },
    ],
  },
  {
    id: "lab-ospf",
    title: "Single-area OSPFv2",
    domain: 3,
    sectionId: "d3-3-3",
    scenario: "Bring R1 into OSPF area 0 with R2 over the point-to-point link on Gi0/0, advertise the LAN on Gi0/1 without sending hellos there, and share R1's internet default route.",
    topology: `R2 ── 10.0.12.0/30 ── Gi0/0 R1 Gi0/1 ── LAN 10.1.1.0/24
                        Loopback0 1.1.1.1/32`,
    device: {
      hostname: "R1",
      kind: "router",
      interfaces: ROUTER_PORTS,
      initial: {
        [iface("GigabitEthernet0/0")]: ["ip address 10.0.12.1 255.255.255.252", "no shutdown"],
        [iface("GigabitEthernet0/1")]: ["ip address 10.1.1.1 255.255.255.0", "no shutdown"],
        [iface("Loopback0")]: ["ip address 1.1.1.1 255.255.255.255"],
        global: ["ip route 0.0.0.0 0.0.0.0 203.0.113.1"],
      },
    },
    tasks: [
      { text: "Start OSPF process 1 with router ID 1.1.1.1.", hint: "router ospf 1\n router-id 1.1.1.1", checks: [cfg(OSPF, /^router-id 1\.1\.1\.1$/)] },
      {
        text: "Advertise the R1–R2 link 10.0.12.0/30 in area 0 (network statement or interface command).",
        hint: " network 10.0.12.0 0.0.0.3 area 0",
        checks: [{ any: [cfg(OSPF, /^network 10\.0\.12\.[0-3] 0\.0\.0\.[03] area 0$/), cfg(iface("GigabitEthernet0/0"), /^ip ospf \d+ area 0$/)] }],
      },
      {
        text: "Advertise the LAN 10.1.1.0/24 in area 0.",
        hint: " network 10.1.1.0 0.0.0.255 area 0",
        checks: [{ any: [cfg(OSPF, /^network 10\.1\.1\.\d+ 0\.0\.0\.(255|0) area 0$/), cfg(iface("GigabitEthernet0/1"), /^ip ospf \d+ area 0$/)] }],
      },
      { text: "Stop hellos on the LAN interface Gi0/1.", hint: " passive-interface g0/1", checks: [cfg(OSPF, /^passive-interface GigabitEthernet0\/1$/)] },
      { text: "Skip the DR/BDR election on Gi0/0: it is a point-to-point link.", hint: "interface g0/0\n ip ospf network point-to-point", checks: [cfg(iface("GigabitEthernet0/0"), /^ip ospf network point-to-point$/)] },
      { text: "Advertise R1's default route into OSPF.", hint: "router ospf 1\n default-information originate", checks: [cfg(OSPF, /^default-information originate( always)?$/)] },
    ],
    shows: [
      {
        match: /^ip ospf neighbor/,
        output: `Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   FULL/  -        00:00:36    10.0.12.2       GigabitEthernet0/0`,
      },
    ],
  },
  {
    id: "lab-ospfv3",
    title: "OSPFv3 for IPv6",
    domain: 3,
    sectionId: "d3-3-3",
    scenario: "R2 is IPv6-only: it has no IPv4 address at all. Run OSPFv3 in area 0 on both interfaces. Without an IPv4 address the router ID must be set by hand.",
    topology: `R1 ── 2001:db8:12::/64 ── Gi0/0 R2 Gi0/1 ── LAN 2001:db8:2::/64`,
    device: {
      hostname: "R2",
      kind: "router",
      interfaces: ROUTER_PORTS,
      initial: {
        [iface("GigabitEthernet0/0")]: ["ipv6 address 2001:DB8:12::2/64", "no shutdown"],
        [iface("GigabitEthernet0/1")]: ["ipv6 address 2001:DB8:2::1/64", "no shutdown"],
      },
    },
    tasks: [
      { text: "Enable IPv6 unicast routing.", hint: "ipv6 unicast-routing", checks: [cfg("global", /^ipv6 unicast-routing$/)] },
      { text: "Create OSPFv3 process 1 with router ID 2.2.2.2.", hint: "router ospfv3 1\n router-id 2.2.2.2", checks: [cfg(OSPF3, /^router-id 2\.2\.2\.2$/)] },
      { text: "Enable OSPFv3 area 0 on Gi0/0.", hint: "interface g0/0\n ospfv3 1 ipv6 area 0", checks: [cfg(iface("GigabitEthernet0/0"), /^(ospfv3 1 ipv6 area 0|ipv6 ospf 1 area 0)$/)] },
      { text: "Enable OSPFv3 area 0 on Gi0/1.", hint: "interface g0/1\n ospfv3 1 ipv6 area 0", checks: [cfg(iface("GigabitEthernet0/1"), /^(ospfv3 1 ipv6 area 0|ipv6 ospf 1 area 0)$/)] },
      { text: "Make the LAN interface Gi0/1 passive.", hint: "router ospfv3 1\n address-family ipv6 unicast\n  passive-interface g0/1", checks: [cfg(OSPF3, /^passive-interface GigabitEthernet0\/1$/)] },
    ],
    shows: [
      {
        match: /^(ospfv3 neighbor|ipv6 ospf neighbor)/,
        output: `Neighbor ID     Pri   State           Dead Time   Interface ID    Interface
1.1.1.1           1   FULL/DR         00:00:33    3               GigabitEthernet0/0`,
      },
    ],
  },
  {
    id: "lab-hsrp",
    title: "HSRP gateway redundancy",
    domain: 3,
    sectionId: "d3-3-4",
    scenario: "R1 and R2 share the LAN 10.1.1.0/24. Hosts use 10.1.1.1 as their gateway. Make R1 the active HSRP router and let it take the role back after it recovers.",
    topology: `        hosts → gateway 10.1.1.1 (virtual)
R1 Gi0/1 10.1.1.2 ──┬── R2 Gi0/1 10.1.1.3`,
    device: { hostname: "R1", kind: "router", interfaces: ROUTER_PORTS, initial: { [iface("GigabitEthernet0/1")]: ["ip address 10.1.1.2 255.255.255.0", "no shutdown"] } },
    tasks: [
      { text: "Use HSRP version 2 on Gi0/1.", hint: "interface g0/1\n standby version 2", checks: [cfg(iface("GigabitEthernet0/1"), /^standby version 2$/)] },
      { text: "Create HSRP group 10 with virtual IP 10.1.1.1.", hint: " standby 10 ip 10.1.1.1", checks: [cfg(iface("GigabitEthernet0/1"), /^standby 10 ip 10\.1\.1\.1$/)] },
      { text: "Give R1 priority 110 (default is 100).", hint: " standby 10 priority 110", checks: [cfg(iface("GigabitEthernet0/1"), /^standby 10 priority 110$/)] },
      { text: "Let R1 take over as active again when it comes back (preemption is off by default).", hint: " standby 10 preempt", checks: [cfg(iface("GigabitEthernet0/1"), /^standby 10 preempt/)] },
      { text: "Read the result with show standby brief.", hint: "do show standby brief", checks: [{ ran: /^show standby( brief)?$/ }] },
    ],
    shows: [
      {
        match: /^standby( brief)?$/,
        output: `                     P indicates configured to preempt.
                     |
Interface   Grp  Pri P State   Active          Standby         Virtual IP
Gi0/1       10   110 P Active  local           10.1.1.3        10.1.1.1`,
      },
    ],
  },
  {
    id: "lab-dhcp",
    title: "DHCP server and relay",
    domain: 1,
    sectionId: "d1-1-7",
    scenario: "R1 serves addresses to the user LAN on Gi0/1 itself. Clients behind Gi0/2 must get theirs from the central server 10.9.9.9 instead, and today they are falling back to 169.254.x.x.",
    topology: `users 10.1.10.0/24 ── Gi0/1 R1 Gi0/2 ── 10.1.20.0/24 clients
                         R1 Gi0/0 ── ... ── DHCP server 10.9.9.9`,
    device: {
      hostname: "R1",
      kind: "router",
      interfaces: ROUTER_PORTS,
      initial: {
        [iface("GigabitEthernet0/1")]: ["ip address 10.1.10.1 255.255.255.0", "no shutdown"],
        [iface("GigabitEthernet0/2")]: ["ip address 10.1.20.1 255.255.255.0", "no shutdown"],
      },
    },
    tasks: [
      { text: "Reserve 10.1.10.1 to 10.1.10.20 for static devices.", hint: "ip dhcp excluded-address 10.1.10.1 10.1.10.20", checks: [cfg("global", /^ip dhcp excluded-address 10\.1\.10\.1 10\.1\.10\.20$/)] },
      { text: "Create pool USERS for 10.1.10.0/24.", hint: "ip dhcp pool USERS\n network 10.1.10.0 255.255.255.0", checks: [cfg("ip dhcp pool USERS", /^network 10\.1\.10\.0 (255\.255\.255\.0|\/24)$/)] },
      { text: "Hand out 10.1.10.1 as the default gateway.", hint: " default-router 10.1.10.1", checks: [cfg("ip dhcp pool USERS", /^default-router 10\.1\.10\.1$/)] },
      { text: "Hand out DNS server 10.9.9.53.", hint: " dns-server 10.9.9.53", checks: [cfg("ip dhcp pool USERS", /^dns-server 10\.9\.9\.53$/)] },
      { text: "Relay DHCP broadcasts arriving on Gi0/2 to 10.9.9.9.", hint: "interface g0/2\n ip helper-address 10.9.9.9", checks: [cfg(iface("GigabitEthernet0/2"), /^ip helper-address 10\.9\.9\.9$/)] },
    ],
    shows: [
      {
        match: /^ip dhcp binding/,
        output: `Bindings from all pools not associated with VRF:
IP address      Client-ID/              Lease expiration        Type       State      Interface
                Hardware address/
                User name
10.1.10.21      0100.50b6.1a2b.3c       Jan 03 2027 09:14 AM    Automatic  Active     GigabitEthernet0/1`,
      },
    ],
  },
  {
    id: "lab-nat",
    title: "PAT and static NAT on IOS XE",
    domain: 4,
    sectionId: "d4-4-3",
    scenario: "The office LAN 192.168.1.0/24 must reach the internet through R1's single public address on Gi0/0. The web server 192.168.1.10 must also be reachable from outside at 203.0.113.5.",
    topology: `LAN 192.168.1.0/24 ── Gi0/1 (inside) R1 Gi0/0 (outside) 203.0.113.2/29 ── ISP`,
    device: {
      hostname: "R1",
      kind: "router",
      interfaces: ROUTER_PORTS,
      initial: {
        [iface("GigabitEthernet0/0")]: ["ip address 203.0.113.2 255.255.255.248", "no shutdown"],
        [iface("GigabitEthernet0/1")]: ["ip address 192.168.1.1 255.255.255.0", "no shutdown"],
      },
    },
    tasks: [
      { text: "Mark Gi0/1 as the NAT inside interface.", hint: "interface g0/1\n ip nat inside", checks: [cfg(iface("GigabitEthernet0/1"), /^ip nat inside$/)] },
      { text: "Mark Gi0/0 as the NAT outside interface.", hint: "interface g0/0\n ip nat outside", checks: [cfg(iface("GigabitEthernet0/0"), /^ip nat outside$/)] },
      { text: "Match the LAN with standard ACL 1.", hint: "access-list 1 permit 192.168.1.0 0.0.0.255", checks: [cfg("global", /^access-list 1 permit 192\.168\.1\.0 0\.0\.0\.255$/)] },
      { text: "Overload (PAT) the LAN onto Gi0/0's address.", hint: "ip nat inside source list 1 interface g0/0 overload", checks: [cfg("global", /^ip nat inside source list 1 interface GigabitEthernet0\/0 overload$/)] },
      { text: "Publish the web server 192.168.1.10 as 203.0.113.5 with static NAT.", hint: "ip nat inside source static 192.168.1.10 203.0.113.5", checks: [cfg("global", /^ip nat inside source static 192\.168\.1\.10 203\.0\.113\.5$/)] },
    ],
    shows: [
      {
        match: /^ip nat translations/,
        output: `Pro  Inside global         Inside local          Outside local         Outside global
---  203.0.113.5           192.168.1.10          ---                   ---
tcp  203.0.113.2:1024      192.168.1.23:51544    198.51.100.80:443     198.51.100.80:443
tcp  203.0.113.5:443       192.168.1.10:443      198.51.100.7:60122    198.51.100.7:60122
Total number of translations: 3`,
      },
    ],
  },
  {
    id: "lab-acl",
    title: "Named extended and VTY ACLs",
    domain: 4,
    sectionId: "d4-4-6",
    scenario: "Only HTTPS and HTTP to the web server 10.2.2.10 may enter R1 from the internet on Gi0/0. Separately, only the management subnet 10.9.9.0/24 may SSH to R1.",
    device: { hostname: "R1", kind: "router", interfaces: ROUTER_PORTS, initial: { [iface("GigabitEthernet0/0")]: ["ip address 203.0.113.2 255.255.255.252", "no shutdown"] } },
    tasks: [
      { text: "Create extended ACL WEB-IN and permit HTTPS from anywhere to host 10.2.2.10.", hint: "ip access-list extended WEB-IN\n permit tcp any host 10.2.2.10 eq 443", checks: [cfg("ip access-list extended WEB-IN", /^permit tcp any host 10\.2\.2\.10 eq (443|https)$/)] },
      { text: "In WEB-IN, also permit HTTP to the same host.", hint: " permit tcp any host 10.2.2.10 eq www", checks: [cfg("ip access-list extended WEB-IN", /^permit tcp any host 10\.2\.2\.10 eq (80|www)$/)] },
      { text: "Apply WEB-IN inbound on Gi0/0.", hint: "interface g0/0\n ip access-group WEB-IN in", checks: [cfg(iface("GigabitEthernet0/0"), /^ip access-group WEB-IN in$/)] },
      { text: "Create standard ACL 10 permitting 10.9.9.0/24.", hint: "access-list 10 permit 10.9.9.0 0.0.0.255", checks: [cfg("global", /^access-list 10 permit 10\.9\.9\.0 0\.0\.0\.255$/)] },
      { text: "Filter VTY access with ACL 10.", hint: "line vty 0 4\n access-class 10 in", checks: [cfg(VTY, /^access-class 10 in$/)] },
    ],
  },
  {
    id: "lab-l2sec",
    title: "DHCP snooping, DAI, port security and storm control",
    domain: 4,
    sectionId: "d4-4-7",
    scenario: "VLAN 10 users sit on access ports; the uplink Gi1/0/24 leads to the real DHCP server. Stop rogue DHCP servers and ARP spoofing in VLAN 10, limit desk port Gi1/0/5 to two learned MACs, and cap broadcast storms there.",
    device: {
      hostname: "SW1",
      kind: "switch",
      interfaces: SWITCH_PORTS,
      initial: { "vlan 10": ["name USERS"], [iface("GigabitEthernet1/0/5")]: ["switchport access vlan 10", "switchport mode access"], [iface("GigabitEthernet1/0/24")]: ["switchport mode trunk"] },
    },
    tasks: [
      { text: "Enable DHCP snooping globally and for VLAN 10.", hint: "ip dhcp snooping\nip dhcp snooping vlan 10", checks: [cfg("global", /^ip dhcp snooping$/), cfg("global", /^ip dhcp snooping vlan 10$/)] },
      { text: "Trust the uplink Gi1/0/24 for DHCP.", hint: "interface g1/0/24\n ip dhcp snooping trust", checks: [cfg(iface("GigabitEthernet1/0/24"), /^ip dhcp snooping trust$/)] },
      { text: "Enable dynamic ARP inspection for VLAN 10 and trust the uplink.", hint: "ip arp inspection vlan 10\ninterface g1/0/24\n ip arp inspection trust", checks: [cfg("global", /^ip arp inspection vlan 10$/), cfg(iface("GigabitEthernet1/0/24"), /^ip arp inspection trust$/)] },
      { text: "Turn on port security on Gi1/0/5.", hint: "interface g1/0/5\n switchport port-security", checks: [cfg(iface("GigabitEthernet1/0/5"), /^switchport port-security$/)] },
      { text: "Allow at most 2 MAC addresses, learned sticky.", hint: " switchport port-security maximum 2\n switchport port-security mac-address sticky", checks: [cfg(iface("GigabitEthernet1/0/5"), /^switchport port-security maximum 2$/), cfg(iface("GigabitEthernet1/0/5"), /^switchport port-security mac-address sticky$/)] },
      { text: "On a violation, drop and log but keep the port up.", hint: " switchport port-security violation restrict", checks: [cfg(iface("GigabitEthernet1/0/5"), /^switchport port-security violation restrict$/)] },
      { text: "Limit broadcast traffic on Gi1/0/5 to 5% of the bandwidth.", hint: " storm-control broadcast level 5.00", checks: [cfg(iface("GigabitEthernet1/0/5"), /^storm-control broadcast level 5(\.0+)?$/)] },
    ],
  },
  {
    id: "lab-aaa",
    title: "AAA with TACACS+ and local fallback",
    domain: 4,
    sectionId: "d4-4-1",
    scenario: "Logins to R1 must be authenticated by the TACACS+ server 10.9.9.20. If the server cannot be reached, the local backup account must still work.",
    device: { hostname: "R1", kind: "router", interfaces: ROUTER_PORTS },
    tasks: [
      { text: "Create a local fallback account backup with privilege 15.", hint: "username backup privilege 15 secret B4ckupPass!", checks: [cfg("global", /^username backup privilege 15 (algorithm-type \S+ )?secret \S+/)] },
      { text: "Enable the AAA model.", hint: "aaa new-model", checks: [cfg("global", /^aaa new-model$/)] },
      { text: "Define TACACS+ server ISE1 at 10.9.9.20 with a shared key.", hint: "tacacs server ISE1\n address ipv4 10.9.9.20\n key T4cacsKey", checks: [cfg("tacacs server ISE1", /^address ipv4 10\.9\.9\.20$/), cfg("tacacs server ISE1", /^key \S+/)] },
      { text: "Authenticate logins with TACACS+ first, then the local database.", hint: "aaa authentication login default group tacacs+ local", checks: [cfg("global", /^aaa authentication login default group tacacs\+ local$/)] },
      { text: "Authorize EXEC sessions the same way.", hint: "aaa authorization exec default group tacacs+ local", checks: [cfg("global", /^aaa authorization exec default group tacacs\+ local( if-authenticated)?$/)] },
    ],
  },
  {
    id: "lab-ops",
    title: "Syslog, SNMPv3 and SCP backups",
    domain: 5,
    sectionId: "d5-5-6",
    scenario: "Send R1's important logs to the collector 10.9.9.50, let the NMS poll it securely with SNMPv3, and take an off-box backup over SCP instead of TFTP.",
    device: { hostname: "R1", kind: "router", interfaces: ROUTER_PORTS, initial: { global: ["ip domain name lab.local", "username admin privilege 15 secret 9 $9$Wx4lQ0", "ip ssh version 2"] } },
    tasks: [
      { text: "Timestamp log messages with date, time and milliseconds.", hint: "service timestamps log datetime msec", checks: [cfg("global", /^service timestamps log datetime msec/)] },
      { text: "Send syslog to 10.9.9.50.", hint: "logging host 10.9.9.50", checks: [cfg("global", /^logging host 10\.9\.9\.50$/)] },
      { text: "Send only warnings and more severe (levels 0–4) to the server.", hint: "logging trap warnings", checks: [cfg("global", /^logging trap (warnings|4)$/)] },
      { text: "Create SNMPv3 group NETOPS with authentication and encryption (authPriv).", hint: "snmp-server group NETOPS v3 priv", checks: [cfg("global", /^snmp-server group NETOPS v3 priv\b/)] },
      { text: "Create SNMPv3 user nms in NETOPS with SHA authentication and AES-128 privacy.", hint: "snmp-server user nms NETOPS v3 auth sha AuthPass1 priv aes 128 PrivPass1", checks: [cfg("global", /^snmp-server user nms NETOPS v3 auth sha \S+ priv aes 128 \S+$/)] },
      { text: "Enable R1 as an SCP server.", hint: "ip scp server enable", checks: [cfg("global", /^ip scp server enable$/)] },
      { text: "From privileged EXEC, back up the running config to 10.9.9.30 over SCP.", hint: "end\ncopy running-config scp://admin@10.9.9.30/r1-backup.cfg", checks: [{ ran: /^copy running-config scp:/ }] },
    ],
  },
];

export function sectionMatches(key: string, want: string | RegExp) {
  return typeof want === "string" ? key === want : want.test(key);
}

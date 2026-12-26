/** A small Cisco IOS CLI simulator: enough modes, abbreviations and show output to practise configuration tasks. */

export type Mode = "user" | "priv" | "config" | "if" | "subif" | "range" | "router" | "af" | "line" | "vlan" | "dhcp" | "acl" | "server" | "aaagroup" | "raguard";

export interface Ctx {
  mode: Mode;
  /** Running-config section key, e.g. "interface GigabitEthernet0/1"; "global" for global config. */
  key: string;
  /** Interface range / VLAN list members. */
  members?: string[];
  parent?: Ctx;
}

export interface DeviceSpec {
  hostname: string;
  kind: "switch" | "router";
  interfaces: string[];
  /** Pre-existing config, by section key. */
  initial?: Record<string, string[]>;
}

export interface HistoryEntry {
  ctx: string;
  cmd: string;
}

interface Pending {
  prompts: string[];
  answers: string[];
  finish: (answers: string[]) => string;
}

const MODE_PROMPT: Record<Mode, string> = {
  user: ">",
  priv: "#",
  config: "(config)#",
  if: "(config-if)#",
  subif: "(config-subif)#",
  range: "(config-if-range)#",
  router: "(config-router)#",
  af: "(config-router-af)#",
  line: "(config-line)#",
  vlan: "(config-vlan)#",
  dhcp: "(dhcp-config)#",
  acl: "(config-ext-nacl)#",
  server: "(config-server-tacacs)#",
  aaagroup: "(config-sg-tacacs+)#",
  raguard: "(config-ra-guard)#",
};

const COMMON_SUB = ["exit", "end", "do", "no", "default"];
const FIRST: Record<Mode, string[]> = {
  user: ["enable", "show", "ping", "traceroute", "exit", "logout", "terminal", "ssh"],
  priv: ["configure", "show", "copy", "write", "reload", "disable", "clear", "debug", "undebug", "dir", "verify", "ping", "traceroute", "terminal", "exit", "more", "delete", "ssh"],
  config: ["hostname", "interface", "router", "ip", "ipv6", "vlan", "line", "username", "enable", "service", "banner", "spanning-tree", "access-list", "crypto", "aaa", "tacacs", "radius", "logging", "snmp-server", "cdp", "lldp", "errdisable", "boot", "vtp", "ntp", "clock", "port-channel", "no", "do", "end", "exit", "default"],
  if: ["ip", "ipv6", "switchport", "shutdown", "description", "speed", "duplex", "channel-group", "channel-protocol", "spanning-tree", "encapsulation", "standby", "vrrp", "ospfv3", "power", "storm-control", "cdp", "lldp", "mtu", "bandwidth", "mdix", "negotiation", ...COMMON_SUB],
  subif: ["ip", "ipv6", "encapsulation", "description", "shutdown", "standby", "vrrp", ...COMMON_SUB],
  range: [],
  router: ["router-id", "network", "passive-interface", "default-information", "auto-cost", "maximum-paths", "address-family", "log-adjacency-changes", "area", "redistribute", "distance", ...COMMON_SUB],
  af: ["passive-interface", "default-information", "router-id", "maximum-paths", "exit-address-family", ...COMMON_SUB],
  line: ["login", "password", "transport", "exec-timeout", "access-class", "logging", "privilege", "history", ...COMMON_SUB],
  vlan: ["name", "state", ...COMMON_SUB],
  dhcp: ["network", "default-router", "dns-server", "domain-name", "lease", "option", ...COMMON_SUB],
  acl: ["permit", "deny", "remark", ...COMMON_SUB],
  server: ["address", "key", "timeout", "port", "single-connection", ...COMMON_SUB],
  aaagroup: ["server", ...COMMON_SUB],
  raguard: ["device-role", "managed-config-flag", "other-config-flag", ...COMMON_SUB],
};
FIRST.range = FIRST.if;

/** Allowed next keywords after a canonical keyword, so abbreviations resolve the way IOS would. */
const NEXT: Record<string, string[]> = {
  switchport: ["mode", "access", "trunk", "voice", "nonegotiate", "port-security", "host", "priority"],
  mode: ["access", "trunk", "dynamic", "active", "passive", "desirable", "auto", "on", "rapid-pvst", "pvst", "mst"],
  dynamic: ["auto", "desirable"],
  access: ["vlan"],
  voice: ["vlan"],
  trunk: ["native", "allowed", "encapsulation", "pruning"],
  native: ["vlan"],
  allowed: ["vlan"],
  "port-security": ["maximum", "violation", "mac-address", "aging"],
  violation: ["protect", "restrict", "shutdown"],
  "mac-address": ["sticky"],
  ip: ["address", "route", "routing", "nat", "helper-address", "access-group", "ospf", "dhcp", "domain", "domain-name", "name-server", "ssh", "scp", "http", "access-list", "arp", "default-gateway", "host", "tacacs", "radius", "interface", "cef", "ftp", "tftp", "domain-lookup", "protocols"],
  nat: ["inside", "outside", "pool", "translations", "statistics"],
  inside: ["source"],
  source: ["list", "static"],
  ospf: ["neighbor", "interface", "database", "network", "cost", "priority", "hello-interval", "dead-interval"],
  network: ["point-to-point", "broadcast"],
  ipv6: ["address", "unicast-routing", "route", "enable", "ospf", "router", "nd", "dhcp", "access-list", "traffic-filter", "interface"],
  nd: ["raguard"],
  raguard: ["policy", "attach-policy"],
  "device-role": ["host", "router", "monitor", "switch"],
  "spanning-tree": ["mode", "vlan", "portfast", "bpduguard", "guard", "link-type", "cost", "port-priority", "bpdufilter", "summary", "interface", "root", "detail", "inconsistentports"],
  portfast: ["default", "trunk", "edge", "bpduguard"],
  bpduguard: ["enable", "disable", "default"],
  guard: ["root", "loop", "none"],
  root: ["primary", "secondary"],
  logging: ["host", "trap", "buffered", "console", "monitor", "facility", "source-interface", "synchronous"],
  trap: ["emergencies", "alerts", "critical", "errors", "warnings", "notifications", "informational", "debugging"],
  buffered: ["emergencies", "alerts", "critical", "errors", "warnings", "notifications", "informational", "debugging"],
  service: ["password-encryption", "timestamps", "sequence-numbers"],
  crypto: ["key"],
  key: ["generate", "zeroize"],
  generate: ["rsa"],
  rsa: ["modulus", "general-keys", "label"],
  aaa: ["new-model", "authentication", "authorization", "accounting", "group"],
  authentication: ["login", "enable", "dot1x"],
  authorization: ["exec", "commands", "network"],
  accounting: ["exec", "commands", "network"],
  line: ["vty", "console", "con", "aux"],
  transport: ["input", "output"],
  input: ["ssh", "telnet", "all", "none"],
  show: ["running-config", "startup-config", "ip", "interfaces", "vlan", "spanning-tree", "etherchannel", "cdp", "lldp", "mac", "version", "standby", "vrrp", "ipv6", "access-lists", "port-security", "logging", "history", "clock", "users", "ssh", "arp", "power", "flash:", "aaa", "snmp", "storm-control", "errdisable"],
  copy: ["running-config", "startup-config", "scp:", "flash:", "sftp:", "tftp:"],
  write: ["memory", "terminal", "erase"],
  configure: ["terminal"],
  router: ["ospf", "ospfv3", "eigrp", "bgp", "rip"],
  "default-information": ["originate"],
  "storm-control": ["broadcast", "multicast", "unicast", "action"],
  action: ["shutdown", "trap"],
  snooping: ["vlan", "trust", "limit", "information", "database", "binding"],
  inspection: ["vlan", "trust", "validate", "limit"],
  arp: ["inspection"],
  dhcp: ["snooping", "pool", "excluded-address", "binding", "conflict", "relay"],
  power: ["inline"],
  inline: ["auto", "never", "static", "consumption"],
  tacacs: ["server", "source-interface"],
  radius: ["server", "source-interface"],
  enable: ["secret", "password", "algorithm-type"],
  interfaces: ["status", "trunk", "description", "counters", "transceiver"],
  etherchannel: ["summary", "detail", "port-channel", "load-balance"],
  cdp: ["neighbors", "run", "enable", "interface"],
  lldp: ["neighbors", "run", "transmit", "receive"],
  neighbors: ["detail"],
  vlan: ["brief", "id"],
  domain: ["name", "lookup"],
  ssh: ["version", "time-out", "authentication-retries"],
  scp: ["server"],
  standby: ["brief", "version"],
  vrrp: ["brief"],
  "address-family": ["ipv6", "ipv4"],
  unicast: [],
  terminal: ["monitor", "length", "no"],
  "access-list": ["standard", "extended"],
  "access-group": ["in", "out"],
  "access-class": ["in", "out"],
  "exec-timeout": [],
  login: ["local", "authentication", "default"],
  "auto-cost": ["reference-bandwidth"],
  "passive-interface": ["default"],
  interface: ["brief", "range"],
};

const GLOBAL_WORDS = [...new Set([...Object.keys(NEXT), ...Object.values(NEXT).flat(), ...Object.values(FIRST).flat(), "any", "host", "eq", "tcp", "udp", "icmp", "established", "permit", "deny", "overload", "interface", "list", "static", "pool", "netmask", "prefix-length", "in", "out", "area", "priority", "cost", "local", "group", "tacacs+", "radius", "start-stop", "ipv4", "auth-port", "acct-port", "level", "eui-64", "link-local", "autoconfig", "preempt", "secret", "privilege", "modulus", "originate", "always", "reference-bandwidth", "summary", "brief", "detail", "trust", "vlan", "multicast", "broadcast", "unicast", "include", "section", "begin", "exclude", "dot1q", "encapsulation", "add", "remove", "except", "all", "none", "lookup", "name-server", "exec", "commands"])];

/** Tokens after these keywords are names, passwords or free text, never abbreviations. */
const RAW_REST = new Set(["description", "remark", "banner", "secret", "password", "key", "community", "snmp-server"]);
const RAW_NEXT = new Set(["name", "hostname", "username", "pool", "standard", "extended", "policy", "attach-policy", "domain-name", "server", "access-group", "access-class", "list", "tacacs+"]);

const IFACE: [RegExp, string][] = [
  [/^(?:g|gi|gig|giga|gigabit|gigabitethernet)$/i, "GigabitEthernet"],
  [/^(?:f|fa|fas|fast|fastethernet)$/i, "FastEthernet"],
  [/^(?:te|ten|tengig|tengigabitethernet)$/i, "TenGigabitEthernet"],
  [/^(?:po|port|port-channel)$/i, "Port-channel"],
  [/^(?:vl|vla|vlan)$/i, "Vlan"],
  [/^(?:lo|loop|loopback)$/i, "Loopback"],
  [/^(?:s|se|ser|serial)$/i, "Serial"],
  [/^(?:e|eth|ethernet)$/i, "Ethernet"],
  [/^(?:tu|tunnel)$/i, "Tunnel"],
];

/** "g0/1", "gi 0/1", "GigabitEthernet0/1.10" → "GigabitEthernet0/1"; null if it does not look like an interface. */
export function normIface(a: string, b?: string): { name: string; used: number } | null {
  const m = a.match(/^([a-z-]+)(\d[\d/.]*(?:-\d+)?)?$/i);
  if (!m) return null;
  const type = IFACE.find(([re]) => re.test(m[1]))?.[1];
  if (!type) return null;
  if (m[2]) return { name: type + m[2], used: 1 };
  if (b && /^\d[\d/.]*$/.test(b)) return { name: type + b, used: 2 };
  return null;
}

/** When an abbreviation is ambiguous out of context, IOS usually means one of these. */
const PREFER = ["interface", "access", "address", "trunk", "source", "static", "standby", "vlan", "host", "priority", "established", "overload", "inside", "outside"];

function expandWord(tok: string, candidates: string[]): string | null {
  const t = tok.toLowerCase();
  if (candidates.includes(t)) return t;
  const hits = candidates.filter((c) => c.startsWith(t));
  if (hits.length === 1) return hits[0];
  const preferred = hits.filter((h) => PREFER.includes(h));
  return preferred.length === 1 && t.length >= 2 ? preferred[0] : null;
}

/** Expand abbreviations and interface names into the canonical command IOS would store. */
export function canonical(line: string, mode: Mode): { cmd: string; error?: { at: number; kind: "invalid" | "ambiguous"; tok: string } } {
  const raw = line.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let rawRest = false;
  let rawNext = false;
  for (let i = 0; i < raw.length; i++) {
    const tok = raw[i];
    if (rawRest || rawNext || tok === "|") {
      out.push(tok);
      rawNext = false;
      if (tok === "|") rawRest = true;
      continue;
    }
    const prev = out[out.length - 1]?.toLowerCase();
    if (i === 0 || (i === 1 && (prev === "no" || prev === "do" || prev === "default"))) {
      const pool = prev === "do" ? [...FIRST.priv] : FIRST[mode === "range" ? "if" : mode].concat(mode === "user" || mode === "priv" ? [] : FIRST.config);
      const t = tok.toLowerCase();
      if (/^\d+$/.test(t) && mode === "acl") {
        out.push(t);
        continue;
      }
      const shortcuts: Record<string, string> = { sh: "show", conf: "configure", int: "interface", en: "enable", wr: "write", no: "no", do: "do", ex: "exit", sw: "switchport", desc: "description", shut: "shutdown", ping: "ping", tr: "traceroute", sp: "spanning-tree" };
      const shortcut = mode !== "if" && mode !== "range" && t === "sh" ? "show" : (mode === "if" || mode === "range" || mode === "subif") && t === "sh" ? "shutdown" : shortcuts[t];
      const hits = pool.filter((c) => c.startsWith(t));
      const w = pool.includes(t) ? t : shortcut && pool.includes(shortcut) ? shortcut : hits.length === 1 ? hits[0] : null;
      if (!w) return { cmd: line, error: { at: i, kind: [...new Set(hits)].length > 1 ? "ambiguous" : "invalid", tok } };
      out.push(w);
      if (RAW_REST.has(w)) rawRest = true;
      if (RAW_NEXT.has(w)) rawNext = true;
      continue;
    }
    if (/(^|-)interface$/.test(prev ?? "") || (prev === "range" && out.includes("interface"))) {
      const n = normIface(tok, raw[i + 1]);
      if (n) {
        out.push(n.name);
        i += n.used - 1;
        continue;
      }
    }
    if (/^[a-z-]+\d/i.test(tok)) {
      const n = normIface(tok);
      if (n) {
        out.push(n.name);
        continue;
      }
    }
    if (/^[\d./:,-]+$/.test(tok) || /^[0-9a-f:]+(\/\d+)?$/i.test(tok) && tok.includes(":")) {
      out.push(tok);
      continue;
    }
    const w = expandWord(tok, NEXT[prev ?? ""]?.length ? NEXT[prev!] : GLOBAL_WORDS) ?? expandWord(tok, GLOBAL_WORDS);
    const word = w ?? tok;
    out.push(word);
    if (RAW_REST.has(word)) rawRest = true;
    if (RAW_NEXT.has(word)) rawNext = true;
  }
  return { cmd: out.join(" ") };
}

/** Commands that replace an earlier value in the same section instead of adding a line. */
const REPLACE: RegExp[] = [
  /^hostname\b/,
  /^ip address (?!.*secondary)/,
  /^ipv6 address (?=.*link-local)/,
  /^description\b/,
  /^switchport mode\b/,
  /^switchport access vlan\b/,
  /^switchport voice vlan\b/,
  /^switchport trunk native vlan\b/,
  /^switchport trunk allowed vlan\b/,
  /^speed\b/,
  /^duplex\b/,
  /^channel-group\b/,
  /^spanning-tree mode\b/,
  /^router-id\b/,
  /^ip ospf priority\b/,
  /^ip ospf cost\b/,
  /^ip ospf network\b/,
  /^name\b/,
  /^ip domain[ -]name\b/,
  /^enable secret\b/,
  /^logging trap\b/,
  /^switchport port-security maximum\b/,
  /^switchport port-security violation\b/,
  /^default-router\b/,
  /^lease\b/,
  /^exec-timeout\b/,
  /^transport input\b/,
  /^login\b/,
  /^power inline\b/,
  /^ip ssh version\b/,
  /^key\b/,
  /^address ipv4\b/,
  /^storm-control action\b/,
  /^device-role\b/,
];

const replaceKey = (line: string) => {
  if (/^ip nat (inside|outside)$/.test(line)) return "ip nat side";
  const re = REPLACE.find((r) => r.test(line));
  return re ? line.match(re)![0] : null;
};

/** Commands that only exist in global configuration mode, even though their first word is valid in sub-modes. */
const GLOBAL_ONLY =
  /^(ip (route|routing|nat (inside source|pool)|dhcp (pool|excluded-address)|dhcp snooping( vlan .*| information option)?$|domain|name-server|ssh|scp|access-list|arp inspection vlan|default-gateway|http)|ipv6 (unicast-routing|route|router|nd raguard policy)|spanning-tree (mode|vlan|portfast (default|bpduguard)|loopguard default)|logging (host|trap|buffered|console|facility)|errdisable|vtp|cdp run|lldp run)/;

function vlanList(s: string): number[] {
  return s.split(",").flatMap((p) => {
    const [a, b] = p.split("-").map(Number);
    if (!Number.isFinite(a)) return [];
    return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a];
  });
}

function compressVlans(v: number[]): string {
  const s = [...new Set(v)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(j - i >= 2 ? `${s[i]}-${s[j]}` : s.slice(i, j + 1).join(","));
    i = j + 1;
  }
  return out.join(",");
}

const SEVERITY = ["emergencies", "alerts", "critical", "errors", "warnings", "notifications", "informational", "debugging"];

export class Device {
  spec: DeviceSpec;
  hostname: string;
  sections = new Map<string, string[]>();
  history: HistoryEntry[] = [];
  ctx: Ctx = { mode: "user", key: "exec" };
  pending: Pending | null = null;
  saved = false;
  customShows: { match: RegExp; output: string }[] = [];

  constructor(spec: DeviceSpec, shows: { match: RegExp; output: string }[] = []) {
    this.spec = spec;
    this.hostname = spec.hostname;
    this.customShows = shows;
    this.sections.set("global", []);
    for (const i of spec.interfaces) this.sections.set(`interface ${i}`, []);
    for (const [k, v] of Object.entries(spec.initial ?? {})) this.sections.set(k, [...v]);
  }

  prompt() {
    if (this.pending) return this.pending.prompts[this.pending.answers.length];
    return this.hostname + MODE_PROMPT[this.ctx.mode];
  }

  lines(key: string) {
    return this.sections.get(key) ?? [];
  }

  private addLine(key: string, line: string) {
    const cur = this.sections.get(key) ?? [];
    let next = [...cur];
    const allowedAdd = line.match(/^switchport trunk allowed vlan (add|remove|except) (.+)$/);
    if (allowedAdd) {
      const existing = next.find((l) => /^switchport trunk allowed vlan \d/.test(l));
      const have = existing ? vlanList(existing.split(" ").pop()!) : Array.from({ length: 4094 }, (_, i) => i + 1);
      const delta = vlanList(allowedAdd[2]);
      const merged = allowedAdd[1] === "add" ? [...have, ...delta] : have.filter((v) => !delta.includes(v));
      line = `switchport trunk allowed vlan ${compressVlans(merged)}`;
    }
    if (line.startsWith("no ")) {
      const target = line.slice(3);
      const before = next.length;
      next = next.filter((l) => l !== target && !l.startsWith(target + " ") && replaceKey(l) !== target);
      if (next.length === before || target === "shutdown") next.push(line);
    } else {
      const k = replaceKey(line);
      next = next.filter((l) => l !== line && l !== `no ${line}` && (!k || replaceKey(l) !== k));
      next.push(line);
    }
    this.sections.set(key, next);
  }

  private keys(): string[] {
    return this.ctx.members ? this.ctx.members : [this.ctx.key];
  }

  private exitTo(ctx: Ctx) {
    this.ctx = ctx;
  }

  private configCtx(): Ctx {
    return { mode: "config", key: "global" };
  }

  /** Run one line of input; returns the text IOS would print. */
  run(input: string): string {
    if (this.pending) {
      const p = this.pending;
      p.answers.push(input.trim());
      if (p.answers.length < p.prompts.length) return "";
      this.pending = null;
      return p.finish(p.answers);
    }
    const line = input.trim();
    if (!line) return "";
    if (line === "?" || line.endsWith(" ?")) return this.help();
    const mode = this.ctx.mode;
    const { cmd, error } = canonical(line, mode);
    if (error) {
      if (error.kind === "ambiguous") return `% Ambiguous command:  "${line}"`;
      const offset = this.prompt().length + line.indexOf(error.tok);
      return `${" ".repeat(offset)}^\n% Invalid input detected at '^' marker.`;
    }
    this.history.push({ ctx: this.ctx.key, cmd });
    const [first] = cmd.split(" ");

    if (first === "do" && mode !== "user" && mode !== "priv") {
      this.history[this.history.length - 1].cmd = cmd.slice(3);
      return this.exec(cmd.slice(3));
    }
    if (first === "end") {
      if (mode === "user" || mode === "priv") return "";
      this.exitTo({ mode: "priv", key: "exec" });
      return `%SYS-5-CONFIG_I: Configured from console by console`;
    }
    if (first === "exit" || first === "exit-address-family") {
      if (mode === "af") this.exitTo(this.ctx.parent!);
      else if (mode === "config") this.exitTo({ mode: "priv", key: "exec" });
      else if (mode === "user" || mode === "priv") return "";
      else this.exitTo(this.configCtx());
      return "";
    }
    if (mode === "user" || mode === "priv") return this.exec(cmd);
    return this.config(cmd);
  }

  private exec(cmd: string): string {
    const [first, ...rest] = cmd.split(" ");
    const mode = this.ctx.mode;
    switch (first) {
      case "enable":
        if (mode === "user") this.ctx = { mode: "priv", key: "exec" };
        return "";
      case "disable":
        this.ctx = { mode: "user", key: "exec" };
        return "";
      case "configure":
        if (mode === "user") return `% Invalid input detected at '^' marker.`;
        if (this.ctx.mode === "priv") this.ctx = this.configCtx();
        return "Enter configuration commands, one per line.  End with CNTL/Z.";
      case "show":
        return this.show(rest.join(" "));
      case "write":
      case "copy": {
        const target = cmd;
        if (/^write( memory)?$/.test(target) || /^copy running-config startup-config$/.test(target)) {
          this.saved = true;
          return first === "copy" ? "Destination filename [startup-config]? \nBuilding configuration...\n[OK]" : "Building configuration...\n[OK]";
        }
        const scp = target.match(/^copy (running-config|startup-config|flash:\S*) (scp|sftp):\/\/(\S+)@([\d.]+)\/(\S+)$/);
        if (scp) return `Writing ${scp[5]} \n!\n${(2800 + scp[5].length * 37).toLocaleString()} bytes copied in 1.204 secs`;
        if (/^copy (running-config|startup-config|flash:\S*) (scp|sftp):$/.test(target)) {
          this.pending = {
            prompts: ["Address or name of remote host []? ", "Destination username [admin]? ", `Destination filename [${this.hostname.toLowerCase()}-confg]? `],
            answers: [],
            finish: (a) => {
              this.history.push({ ctx: "exec", cmd: `${target}//${a[1] || "admin"}@${a[0]}/${a[2] || this.hostname.toLowerCase() + "-confg"}` });
              return `Password: \n!\n3561 bytes copied in 0.912 secs (3904 bytes/sec)`;
            },
          };
          return "";
        }
        return "%Error opening (No such file or directory)";
      }
      case "ping":
        return `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${rest[0] ?? "?"}, timeout is 2 seconds:\n!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms`;
      case "terminal":
        return "";
      case "clear":
        return "";
      case "reload":
        return "% Reload is disabled in this simulator.";
      default:
        return `% This command is not simulated here. Try show running-config.`;
    }
  }

  private config(cmd: string): string {
    const words = cmd.split(" ");
    const [first] = words;
    const mode = this.ctx.mode;
    const subVocab = FIRST[mode === "range" ? "if" : mode];
    const isNo = first === "no";
    const head = isNo ? words[1] : first;
    const body = isNo ? words.slice(1).join(" ") : cmd;

    // a global command typed inside a sub-mode runs globally and returns to (config), as on IOS
    const entersSection = /^(interface|router|line|vlan|ip dhcp pool|ip access-list|tacacs server|radius server|aaa group server|ipv6 nd raguard policy|ipv6 router) /.test(isNo ? "" : cmd);
    if (mode !== "config" && (entersSection || !subVocab.includes(head) || GLOBAL_ONLY.test(body))) this.ctx = this.configCtx();

    if (!isNo) {
      const iface = cmd.match(/^interface (range )?(.+)$/);
      if (iface) return this.enterInterface(iface[2], !!iface[1]);
      let m = cmd.match(/^router (ospf|ospfv3|eigrp) (\d+)$/) ?? cmd.match(/^ipv6 router (ospf) (\d+)$/);
      if (m) return this.enter({ mode: "router", key: cmd });
      m = cmd.match(/^address-family (ipv6|ipv4)( unicast)?$/);
      if (m && this.ctx.mode === "router") return this.enter({ mode: "af", key: `${this.ctx.key} > address-family ${m[1]} unicast`, parent: this.ctx });
      m = cmd.match(/^line (vty|console|con|aux) (\d+)(?: (\d+))?$/);
      if (m) return this.enter({ mode: "line", key: `line ${m[1] === "console" ? "con" : m[1]} ${m[2]}${m[3] ? " " + m[3] : ""}` });
      m = cmd.match(/^vlan ([\d,-]+)$/);
      if (m) {
        const ids = vlanList(m[1]);
        const keys = ids.map((v) => `vlan ${v}`);
        keys.forEach((k) => !this.sections.has(k) && this.sections.set(k, []));
        return this.enter({ mode: "vlan", key: keys[0], members: keys.length > 1 ? keys : undefined });
      }
      m = cmd.match(/^ip dhcp pool (\S+)$/);
      if (m) return this.enter({ mode: "dhcp", key: cmd });
      m = cmd.match(/^ip access-list (standard|extended) (\S+)$/);
      if (m) return this.enter({ mode: "acl", key: cmd });
      m = cmd.match(/^(tacacs|radius) server (\S+)$/);
      if (m) return this.enter({ mode: "server", key: cmd });
      m = cmd.match(/^aaa group server (tacacs\+|radius) (\S+)$/);
      if (m) return this.enter({ mode: "aaagroup", key: cmd });
      m = cmd.match(/^ipv6 nd raguard policy (\S+)$/);
      if (m) return this.enter({ mode: "raguard", key: cmd });
    }
    if (/^(interface|hostname|vlan|router|line)$/.test(cmd)) return "% Incomplete command.";

    if (this.ctx.mode === "config") {
      const h = cmd.match(/^hostname (\S+)$/);
      if (h) this.hostname = h[1];
      if (/^crypto key generate rsa/.test(cmd)) return this.cryptoKey(cmd);
      if (/^username \S+$/.test(cmd)) return "% Incomplete command.";
      this.addLine("global", cmd);
      return "";
    }

    let note = "";
    const stored = this.ctx.mode === "acl" ? cmd.replace(/^\d+ /, "") : cmd;
    for (const k of this.keys()) {
      this.addLine(k, stored);
      if (k.startsWith("interface ")) note += this.interfaceSideEffects(k, stored);
    }
    return note.trim();
  }

  private enter(ctx: Ctx) {
    if (!this.sections.has(ctx.key)) this.sections.set(ctx.key, []);
    this.ctx = ctx;
    return "";
  }

  private enterInterface(spec: string, range: boolean): string {
    const names: string[] = [];
    if (range) {
      for (const part of spec.split(/\s*,\s*/)) {
        const m = part.replace(/\s*-\s*/g, "-").match(/^(.*?)(\d+)-(\d+)$/);
        if (m) for (let i = Number(m[2]); i <= Number(m[3]); i++) names.push(`${m[1]}${i}`);
        else names.push(part.trim());
      }
    } else names.push(spec.replace(/\s+/g, ""));
    for (const n of names) {
      const known = this.spec.interfaces.includes(n) || /^(Vlan\d+|Loopback\d+|Port-channel\d+|Tunnel\d+)$/.test(n) || (/\.\d+$/.test(n) && this.spec.interfaces.includes(n.replace(/\.\d+$/, "")));
      if (!known) return `${" ".repeat(this.prompt().length + 10)}^\n% Invalid input detected at '^' marker.`;
    }
    const keys = names.map((n) => `interface ${n}`);
    keys.forEach((k) => !this.sections.has(k) && this.sections.set(k, []));
    if (range) this.ctx = { mode: "range", key: keys[0], members: keys };
    else this.ctx = { mode: /\.\d+$/.test(names[0]) ? "subif" : "if", key: keys[0] };
    return "";
  }

  private interfaceSideEffects(key: string, line: string): string {
    const name = key.replace(/^interface /, "");
    const cg = line.match(/^channel-group (\d+) mode (\S+)$/);
    if (cg) {
      const po = `interface Port-channel${cg[1]}`;
      if (!this.sections.has(po)) {
        const l2 = !this.lines(key).includes("no switchport");
        this.sections.set(po, l2 ? [] : ["no switchport"]);
        return `Creating a port-channel interface Port-channel ${cg[1]}\n`;
      }
    }
    if (line === "no shutdown" && this.spec.kind === "router") {
      return `%LINK-3-UPDOWN: Interface ${name}, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${name}, changed state to up\n`;
    }
    if (line === "spanning-tree portfast") {
      return `%Warning: portfast should only be enabled on ports connected to a single\n host. Connecting hubs, concentrators, switches, bridges, etc... to this\n interface  when portfast is enabled, can cause temporary bridging loops.\n Use with CAUTION\n\n%Portfast has been configured on ${name} but will only\n have effect when the interface is in a non-trunking mode.\n`;
    }
    return "";
  }

  private cryptoKey(cmd: string): string {
    const domain = this.lines("global").find((l) => /^ip domain[ -]name /.test(l));
    if (!domain) return "% Please define a domain-name first.";
    const fqdn = `${this.hostname}.${domain.split(" ").pop()}`;
    const done = (bits: string) => {
      this.history.push({ ctx: "global", cmd: `crypto key generate rsa modulus ${bits}` });
      return `The name for the keys will be: ${fqdn}\n% The key modulus size is ${bits} bits\n% Generating ${bits} bit RSA keys, keys will be non-exportable...\n[OK] (elapsed time was 1 seconds)\n%SSH-5-ENABLED: SSH 1.99 has been enabled`;
    };
    const m = cmd.match(/modulus (\d+)/);
    if (m) return done(m[1]);
    this.pending = {
      prompts: [`The name for the keys will be: ${fqdn}\nChoose the size of the key modulus in the range of 512 to 4096 for your\n  General Purpose Keys. Choosing a key modulus greater than 512 may take\n  a few minutes.\n\nHow many bits in the modulus [1024]: `],
      answers: [],
      finish: (a) => done(a[0] || "1024").split("\n").slice(1).join("\n"),
    };
    return "";
  }

  private help(): string {
    const words = FIRST[this.ctx.mode === "range" ? "if" : this.ctx.mode];
    return words
      .filter((w) => w !== "default")
      .map((w) => `  ${w}`)
      .join("\n");
  }

  // ---------- show ----------

  private show(arg: string): string {
    const [what, filter] = arg.split(/\s*\|\s*/);
    let out = this.showRaw(what.trim());
    if (filter) {
      const m = filter.match(/^(\S+) (.+)$/);
      const op = m && ["include", "exclude", "begin", "section"].find((o) => o.startsWith(m[1].toLowerCase()));
      const f = m && op ? [m[0], op, m[2]] : null;
      if (f) {
        const re = new RegExp(f[2].replace(/[.*+?^${}()[\]\\]/g, "\\$&"), "i");
        const lines = out.split("\n");
        if (f[1] === "include") out = lines.filter((l) => re.test(l)).join("\n");
        else if (f[1] === "exclude") out = lines.filter((l) => !re.test(l)).join("\n");
        else if (f[1] === "begin") out = lines.slice(Math.max(0, lines.findIndex((l) => re.test(l)))).join("\n");
        else {
          const blocks: string[] = [];
          let cur: string[] = [];
          for (const l of lines) {
            if (!l.startsWith(" ")) {
              if (cur.length && re.test(cur.join("\n"))) blocks.push(cur.join("\n"));
              cur = [l];
            } else cur.push(l);
          }
          if (cur.length && re.test(cur.join("\n"))) blocks.push(cur.join("\n"));
          out = blocks.join("\n");
        }
      }
    }
    return out;
  }

  private showRaw(what: string): string {
    const custom = this.customShows.find((s) => s.match.test(what));
    if (/^running-config/.test(what)) return this.runningConfig(what.replace(/^running-config\s*/, ""));
    if (/^startup-config/.test(what)) return this.saved ? this.runningConfig("") : "startup-config is not present";
    if (/^history/.test(what)) return this.history.map((h) => `  ${h.cmd}`).join("\n");
    if (custom) return custom.output;
    if (/^ip interface brief/.test(what)) return this.ipIntBrief();
    if (/^vlan( brief)?$/.test(what)) return this.vlanBrief();
    if (/^interfaces trunk/.test(what)) return this.trunks();
    if (/^etherchannel summary/.test(what)) return this.etherSummary();
    if (/^version/.test(what)) return `Cisco IOS XE Software, Version 17.12.04\nCisco IOS Software [Dublin], ${this.spec.kind === "switch" ? "Catalyst L3 Switch" : "ISR"} Software\n${this.hostname} uptime is 2 hours, 14 minutes`;
    return `% Output for "show ${what}" is not simulated in this lab.\n% Try: show running-config, show ip interface brief, show vlan brief,\n% show interfaces trunk, show etherchannel summary, show history`;
  }

  runningConfig(scope = ""): string {
    const out: string[] = ["Building configuration...", "", `Current configuration : ${2048 + this.history.length * 23} bytes`, "!", `hostname ${this.hostname}`, "!"];
    const global = this.lines("global").filter((l) => !/^hostname /.test(l));
    const section = (key: string) => {
      const children = [...this.sections.keys()].filter((k) => k.startsWith(`${key} > `));
      const body = this.lines(key).map((l) => ` ${l}`);
      for (const c of children) body.push(` ${c.split(" > ")[1]}`, ...this.lines(c).map((l) => `  ${l}`), " exit-address-family");
      return [key, ...body, "!"];
    };
    const keys = [...this.sections.keys()].filter((k) => k !== "global" && !k.includes(" > "));
    const order = (k: string) => (k.startsWith("vlan ") ? 0 : k.startsWith("interface ") ? 2 : k.startsWith("router ") || k.startsWith("ipv6 router") ? 3 : k.startsWith("line ") ? 9 : 5);
    const vlans = keys.filter((k) => k.startsWith("vlan ")).sort((a, b) => Number(a.split(" ")[1]) - Number(b.split(" ")[1]));
    if (scope) {
      const k = scope.replace(/^interface /, "");
      const key = keys.find((x) => x === `interface ${k}` || x === scope);
      return key ? ["Building configuration...", "", ...section(key), "end"].join("\n") : "% Invalid input detected at '^' marker.";
    }
    out.push(...global.filter((l) => !/^(ip route|ipv6 route|access-list|ip nat inside source|ip nat pool|logging host|snmp-server)/.test(l)));
    if (global.length) out.push("!");
    for (const v of vlans) out.push(...section(v));
    const rest = keys.filter((k) => !k.startsWith("vlan ")).sort((a, b) => order(a) - order(b) || this.ifaceSort(a, b));
    for (const k of rest.filter((x) => order(x) < 9)) out.push(...section(k));
    out.push(...global.filter((l) => /^(ip nat|ip route|ipv6 route|access-list|logging host|snmp-server)/.test(l)));
    out.push("!");
    for (const k of rest.filter((x) => order(x) === 9)) out.push(...section(k));
    out.push("end");
    return out.join("\n");
  }

  private ifaceSort(a: string, b: string) {
    const na = a.match(/\d+/g)?.map(Number) ?? [];
    const nb = b.match(/\d+/g)?.map(Number) ?? [];
    const ta = a.replace(/[\d/.]+/g, "");
    const tb = b.replace(/[\d/.]+/g, "");
    if (ta !== tb) return ta < tb ? -1 : 1;
    for (let i = 0; i < Math.max(na.length, nb.length); i++) if ((na[i] ?? 0) !== (nb[i] ?? 0)) return (na[i] ?? 0) - (nb[i] ?? 0);
    return 0;
  }

  private interfaces(): string[] {
    return [...this.sections.keys()].filter((k) => k.startsWith("interface ")).sort((a, b) => this.ifaceSort(a, b)).map((k) => k.replace(/^interface /, ""));
  }

  private ipIntBrief(): string {
    const rows = this.interfaces().map((n) => {
      const l = this.lines(`interface ${n}`);
      const ip = l.find((x) => x.startsWith("ip address "))?.split(" ")[2] ?? (l.includes("ip address dhcp") ? "dhcp" : "unassigned");
      const shut = l.includes("shutdown") || (this.spec.kind === "router" && !l.includes("no shutdown") && !/^(Loopback|Vlan)/.test(n));
      const svi = n.match(/^Vlan(\d+)$/);
      const sviDown = svi && !this.sections.has(`vlan ${svi[1]}`) && svi[1] !== "1";
      const status = shut ? "administratively down" : sviDown ? "down" : "up";
      const proto = shut || sviDown ? "down" : "up";
      return `${n.padEnd(23)}${ip.padEnd(16)}YES ${ip === "unassigned" ? "unset " : "manual"} ${status.padEnd(22)}${proto}`;
    });
    return ["Interface              IP-Address      OK? Method Status                Protocol", ...rows].join("\n");
  }

  private vlanBrief(): string {
    const vlans = new Map<number, string>([[1, "default"]]);
    for (const k of this.sections.keys()) {
      const m = k.match(/^vlan (\d+)$/);
      if (m) vlans.set(Number(m[1]), this.lines(k).find((l) => l.startsWith("name "))?.slice(5) ?? `VLAN${m[1].padStart(4, "0")}`);
    }
    const ports = new Map<number, string[]>();
    for (const n of this.interfaces()) {
      if (!/Ethernet/.test(n) || /\./.test(n)) continue;
      const l = this.lines(`interface ${n}`);
      if (l.includes("switchport mode trunk") || l.includes("no switchport") || l.some((x) => x.startsWith("channel-group"))) continue;
      const v = Number(l.find((x) => x.startsWith("switchport access vlan "))?.split(" ").pop() ?? 1);
      if (!vlans.has(v)) continue;
      const short = n.replace("GigabitEthernet", "Gi").replace("FastEthernet", "Fa").replace("TenGigabitEthernet", "Te");
      ports.set(v, [...(ports.get(v) ?? []), short]);
    }
    const rows = [...vlans.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([id, name]) => `${String(id).padEnd(5)}${name.slice(0, 32).padEnd(33)}active    ${(ports.get(id) ?? []).join(", ")}`);
    return ["VLAN Name                             Status    Ports", "---- -------------------------------- --------- -------------------------------", ...rows].join("\n");
  }

  private trunks(): string {
    const t = this.interfaces().filter((n) => this.lines(`interface ${n}`).includes("switchport mode trunk"));
    if (!t.length) return "";
    const short = (n: string) => n.replace("GigabitEthernet", "Gi").replace("Port-channel", "Po").replace("TenGigabitEthernet", "Te");
    const native = (n: string) => this.lines(`interface ${n}`).find((l) => l.startsWith("switchport trunk native vlan"))?.split(" ").pop() ?? "1";
    const allowed = (n: string) => this.lines(`interface ${n}`).find((l) => /^switchport trunk allowed vlan /.test(l))?.split(" ").pop() ?? "1-4094";
    return [
      "Port        Mode             Encapsulation  Status        Native vlan",
      ...t.map((n) => `${short(n).padEnd(12)}on               802.1q         trunking      ${native(n)}`),
      "",
      "Port        Vlans allowed on trunk",
      ...t.map((n) => `${short(n).padEnd(12)}${allowed(n)}`),
    ].join("\n");
  }

  private etherSummary(): string {
    const groups = new Map<string, { mode: string; members: string[] }>();
    for (const n of this.interfaces()) {
      const cg = this.lines(`interface ${n}`).find((l) => l.startsWith("channel-group "));
      if (!cg) continue;
      const [, id, , mode] = cg.split(" ");
      const g = groups.get(id) ?? { mode, members: [] };
      g.members.push(n.replace("GigabitEthernet", "Gi"));
      groups.set(id, g);
    }
    const proto = (m: string) => (m === "active" || m === "passive" ? "LACP" : m === "on" ? "-" : "PAgP");
    const l3 = (id: string) => this.lines(`interface Port-channel${id}`).includes("no switchport");
    return [
      "Flags:  D - down        P - bundled in port-channel",
      "        I - stand-alone s - suspended",
      "        R - Layer3      S - Layer2",
      "        U - in use      N - not in use, no aggregation",
      "",
      `Number of channel-groups in use: ${groups.size}`,
      "Group  Port-channel  Protocol    Ports",
      "------+-------------+-----------+-----------------------------------------------",
      ...[...groups.entries()].map(([id, g]) => `${id.padEnd(7)}Po${id}(${l3(id) ? "R" : "S"}U)${" ".repeat(Math.max(1, 9 - id.length))}${proto(g.mode).padEnd(12)}${g.members.map((m) => `${m}(P)`).join(" ")}`),
    ].join("\n");
  }
}

export { SEVERITY };

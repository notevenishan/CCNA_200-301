import { labs } from "../../data/labs";
import { domains } from "../../data/study";
import { href } from "../route";
import { eui64, maskOf, parseIPv4, parseMac, parsePrefix, prefixForHosts, subnetInfo, usableHosts, working } from "../subnet";
import { retrieve } from "./retrieve";

export interface Action {
  label: string;
  to: string;
}

export type ToolResult =
  | { kind: "subnet"; rows: [string, string][]; note: string; summary: string }
  | { kind: "eui64"; rows: [string, string][]; note: string; summary: string }
  | { kind: "quiz"; topic: string }
  | { kind: "navigate"; actions: Action[]; summary: string };

const IP = /\b(\d{1,3}(?:\.\d{1,3}){3})\s*(?:\/\s*(\d{1,2})|\s+(?:mask\s+)?(\d{1,3}(?:\.\d{1,3}){3}))/i;

function subnetTool(q: string): ToolResult | null {
  const m = q.match(IP);
  if (m && parseIPv4(m[1]) !== null) {
    const prefix = m[2] ? Number(m[2]) : parsePrefix(m[3]);
    if (prefix === null || prefix > 32) return null;
    const i = subnetInfo(m[1], prefix);
    const rows: [string, string][] = [
      ["Address", `${i.ip}/${i.prefix}`],
      ["Mask", i.mask],
      ["Wildcard", i.wildcard],
      ["Network", i.network],
      ["Broadcast", i.broadcast],
      ["Usable range", `${i.first} – ${i.last}`],
      ["Usable hosts", i.hosts.toLocaleString()],
    ];
    return { kind: "subnet", rows, note: working(i), summary: rows.map(([k, v]) => `${k}: ${v}`).join("; ") };
  }
  const hosts = q.match(/(\d{1,7})\s*(?:usable\s+)?(?:hosts|host addresses|devices|users|clients)/i);
  if (hosts && /mask|prefix|subnet|cidr|need|fit|size/i.test(q)) {
    const n = Number(hosts[1]);
    const p = prefixForHosts(n);
    const rows: [string, string][] = [
      ["Hosts needed", n.toLocaleString()],
      ["Smallest prefix", `/${p}`],
      ["Mask", maskOf(p)],
      ["Usable hosts", usableHosts(p).toLocaleString()],
    ];
    return { kind: "subnet", rows, note: `/${p + 1} would give only ${usableHosts(p + 1).toLocaleString()} usable hosts. /${p} gives 2^${32 - p} − 2 = ${usableHosts(p).toLocaleString()}.`, summary: rows.map(([k, v]) => `${k}: ${v}`).join("; ") };
  }
  const pfx = q.match(/(?:how many|number of).*?\/(\d{1,2})\b|\/(\d{1,2})\b.*?(?:hosts|addresses)/i);
  if (pfx) {
    const p = Number(pfx[1] ?? pfx[2]);
    if (p >= 1 && p <= 32) {
      const rows: [string, string][] = [
        ["Prefix", `/${p}`],
        ["Mask", maskOf(p)],
        ["Addresses", (2 ** (32 - p)).toLocaleString()],
        ["Usable hosts", usableHosts(p).toLocaleString()],
      ];
      return { kind: "subnet", rows, note: p >= 31 ? "/31 is for point-to-point links (RFC 3021, both addresses usable) and /32 is a single host route." : `${32 - p} host bits: 2^${32 - p} addresses, minus the network and broadcast addresses.`, summary: rows.map(([k, v]) => `${k}: ${v}`).join("; ") };
    }
  }
  return null;
}

function eui64Tool(q: string): ToolResult | null {
  const mac = q.match(/\b([0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}|(?:[0-9a-f]{2}[:-]){5}[0-9a-f]{2})\b/i);
  if (!mac || !/eui|ipv6|interface id|link-local/i.test(q)) return null;
  const bytes = parseMac(mac[1]);
  if (!bytes) return null;
  const prefix = q.match(/\b([0-9a-f]{1,4}(?::[0-9a-f]{0,4}){1,7}::?(?:\/64)?)/i)?.[1] ?? "fe80::";
  const r = eui64(bytes, prefix);
  const rows: [string, string][] = [
    ["MAC", mac[1]],
    ["Flipped first byte", `${bytes[0]} → ${r.flipped}`],
    ["Interface ID", r.iid],
    [prefix.startsWith("fe80") ? "Link-local address" : "Address", r.address],
  ];
  return { kind: "eui64", rows, note: r.steps, summary: rows.map(([k, v]) => `${k}: ${v}`).join("; ") };
}

function quizTool(q: string): ToolResult | null {
  const m = q.match(/\b(?:quiz|test|drill|ask)\s+me(?:\s+(?:on|about))?\s*(.*)$/i) ?? q.match(/^(?:give me |another )?(?:a )?(?:practice |exam )?question(?:s)?(?:\s+(?:on|about))?\s*(.*)$/i);
  if (!m) return null;
  return { kind: "quiz", topic: m[1].replace(/[?.!]+$/, "").trim() };
}

const ROUTES: [RegExp, Action][] = [
  [/mock|full exam|timed/i, { label: "Practice papers · mock exam", to: href("practice-papers") }],
  [/practice paper|question bank/i, { label: "Practice papers", to: href("practice-papers") }],
  [/subnet(ting)? (trainer|drill|practice)/i, { label: "Subnetting trainer", to: href("drill/subnet") }],
  [/flash/i, { label: "Flash-drill", to: href("drill/flash") }],
  [/fill|blank/i, { label: "Fill in the blank", to: href("drill/fill") }],
  [/drag|match/i, { label: "Drag and drop", to: href("drill/match") }],
  [/exhibit/i, { label: "Read the exhibit", to: href("drill/exhibit") }],
  [/cram|cheat/i, { label: "Last-day cram sheet", to: href("cram") }],
  [/plan|roadmap|schedule/i, { label: "Study plan", to: href("roadmap") }],
  [/v1\.1|bridge|old exam/i, { label: "v1.1 bridge", to: href("bridge") }],
];

function navigateTool(q: string): ToolResult | null {
  if (!/^(open|go to|take me to|show me|start|launch|navigate to|bring up)\b/i.test(q.trim())) return null;
  const rest = q.replace(/^(open|go to|take me to|show me|start|launch|navigate to|bring up)\s+(the\s+)?/i, "");
  const actions: Action[] = [];
  if (/lab/i.test(rest)) {
    const words = rest.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && w !== "lab" && w !== "config");
    const lab = labs.map((l) => ({ l, s: words.filter((w) => new RegExp(`\\b${w.replace(/[^a-z0-9]/g, "")}\\b`).test(`${l.title} ${l.scenario}`.toLowerCase())).length })).sort((a, b) => b.s - a.s)[0];
    actions.push(lab && lab.s ? { label: `Config lab · ${lab.l.title}`, to: href("drill/lab", { lab: lab.l.id }) } : { label: "Config lab", to: href("drill/lab") });
  }
  for (const [re, a] of ROUTES) if (re.test(rest) && !actions.some((x) => x.to === a.to)) actions.push(a);
  const dm = rest.match(/(?:domain|chapter)\s*(\d)/i);
  if (dm && domains.some((d) => d.n === Number(dm[1]))) actions.push({ label: `Chapter ${dm[1]} · ${domains.find((d) => d.n === Number(dm[1]))!.name}`, to: href(`domain/${dm[1]}`) });
  if (!actions.length) {
    const hit = retrieve(rest, 3).find((h) => h.chunk.kind === "notes");
    if (hit) {
      const id = hit.chunk.sectionId;
      const n = id.match(/^d(\d)-/)?.[1];
      actions.push({ label: hit.chunk.where, to: n ? href(`domain/${n}`, { s: id }) : id.startsWith("cram-") ? href("cram", { s: id }) : href("bridge", { s: id }) });
    }
  }
  if (!actions.length) return null;
  return { kind: "navigate", actions, summary: actions.map((a) => a.label).join(", ") };
}

export function runTools(q: string): ToolResult | null {
  return quizTool(q) ?? navigateTool(q) ?? eui64Tool(q) ?? subnetTool(q);
}

import { blocksText, inlineText, type Block } from "../../content/parse";
import { data, domains } from "../../data/study";

export interface Chunk {
  id: string;
  sectionId: string;
  /** "Domain 2 · 2.5 Rapid PVST+" */
  where: string;
  kind: "notes" | "pattern" | "trap";
  title: string;
  blocks: Block[];
  text: string;
  tokens: string[];
  /** For a single table row: the whole table it came from. */
  table?: Extract<Block, { t: "table" }>;
}

/** Acronyms and phrasings students use, expanded to the words the notes use. */
const SYNONYMS: Record<string, string[]> = {
  stp: ["spanning-tree", "spanning", "tree", "rapid", "pvst"],
  rstp: ["rapid", "pvst", "spanning-tree"],
  pvst: ["spanning-tree", "rapid"],
  ad: ["administrative", "distance"],
  acl: ["access", "list", "access-list"],
  acls: ["access", "list", "access-list"],
  pat: ["overload", "nat"],
  nat: ["inside", "outside", "translation"],
  fhrp: ["hsrp", "vrrp", "redundancy"],
  dai: ["dynamic", "arp", "inspection"],
  snmp: ["mib", "oid", "trap"],
  eui64: ["eui-64"],
  "eui-64": ["eui64", "modified"],
  slaac: ["autoconfiguration", "router", "advertisement"],
  wpa: ["wpa2", "wpa3", "security"],
  wifi: ["wireless", "wlan", "rf", "channel"],
  "wi-fi": ["wireless", "wlan", "rf", "channel"],
  vm: ["virtual", "machine", "hypervisor"],
  vms: ["virtual", "machine", "hypervisor"],
  lacp: ["etherchannel", "port-channel", "channel-group"],
  etherchannel: ["lacp", "port-channel", "channel-group"],
  svi: ["interface", "vlan", "routing"],
  dns: ["record", "resolution", "name"],
  ipsec: ["esp", "ike", "tunnel", "vpn"],
  vpn: ["ipsec", "tunnel", "remote", "site-to-site"],
  aaa: ["tacacs+", "radius", "authentication"],
  tacacs: ["tacacs+"],
  ai: ["agentic", "generative", "llm"],
  llm: ["generative", "prompt", "agentic"],
  iac: ["infrastructure", "code", "terraform"],
  poe: ["power", "inline", "802.3af", "802.3at", "802.3bt"],
  cdp: ["neighbors", "discovery"],
  lldp: ["neighbors", "discovery"],
  dhcp: ["dora", "helper-address", "pool", "relay"],
  ospf: ["neighbor", "area", "dr", "bdr", "router-id"],
  dr: ["designated", "router", "election"],
  bdr: ["backup", "designated", "election"],
  apipa: ["169.254"],
  crc: ["errors", "input", "cable"],
  duplex: ["mismatch", "half", "full", "collisions"],
  mtu: ["exstart"],
  syslog: ["severity", "logging", "facility"],
  scp: ["sftp", "copy", "secure"],
  sftp: ["scp", "copy", "secure"],
  vlan: ["access", "trunk", "802.1q"],
  trunk: ["802.1q", "native", "allowed"],
  "802.1q": ["trunk", "tag", "native"],
};

const STOP = new Set("a an the is are was were be to of in on for and or what whats what's which how why when do does did i me my you your it its this that with as by from at can should would could will tell explain about vs versus difference between give show please define meaning mean".split(" "));

export function tokenize(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9][a-z0-9+.\-/:]*[a-z0-9+]|[a-z0-9]/g) ?? []).filter((t) => !STOP.has(t));
}

function expand(tokens: string[]): string[] {
  const out = new Set(tokens);
  for (const t of tokens) for (const s of SYNONYMS[t] ?? []) out.add(s);
  return [...out];
}

function chunkSection(where: string, sectionId: string, title: string, blocks: Block[], out: Chunk[]) {
  let cur: Block[] = [];
  let sub = title;
  let n = 0;
  const flush = () => {
    if (!cur.length) return;
    const text = blocksText(cur);
    if (text.trim().length > 20) out.push({ id: `${sectionId}#${n++}`, sectionId, where, kind: "notes", title: sub, blocks: cur, text, tokens: tokenize(`${sub} ${text}`) });
    cur = [];
  };
  for (const b of blocks) {
    if (b.t === "h") {
      flush();
      sub = `${title} · ${b.text}`;
      continue;
    }
    if (b.t === "table" && b.rows.length > 4) {
      flush();
      const head = b.head.map((c) => inlineText(c));
      b.rows.forEach((r, i) => {
        const text = r.map((c, j) => `${head[j]}: ${inlineText(c)}`).join(" · ");
        out.push({ id: `${sectionId}#r${n}-${i}`, sectionId, where, kind: "notes", title: sub, blocks: [{ t: "table", head: b.head, rows: [r], align: b.align }], text, tokens: tokenize(`${sub} ${text}`), table: b });
      });
      n++;
      continue;
    }
    cur.push(b);
    if (blocksText(cur).length > 900) flush();
  }
  flush();
}

function build(): Chunk[] {
  const out: Chunk[] = [];
  for (const d of domains) {
    for (const s of d.sections) {
      const where = `Domain ${d.n}${s.num ? ` · ${s.num}` : ""} ${s.title}`;
      if (s.kind === "patterns" || s.kind === "errata") continue;
      chunkSection(where, s.id, s.title, s.blocks, out);
    }
  }
  for (const [doc, label] of [
    [data.cram, "Cram sheet"],
    [data.bridge, "v1.1 bridge"],
  ] as const)
    for (const s of doc.sections) chunkSection(`${label} · ${s.title}`, s.id, s.title, s.blocks, out);
  for (const p of data.patterns) {
    const text = `${p.qText} → ${p.aText}`;
    out.push({ id: p.id, sectionId: p.sectionId, where: `Domain ${p.domain} · exam pattern`, kind: "pattern", title: p.qText, blocks: [], text, tokens: tokenize(text) });
  }
  for (const e of data.errata) out.push({ id: e.id, sectionId: e.sectionId, where: `Domain ${e.domain} · exam trap`, kind: "trap", title: e.title, blocks: e.blocks, text: e.text, tokens: tokenize(e.text) });
  return out;
}

let index: { chunks: Chunk[]; df: Map<string, number>; avg: number } | null = null;

function getIndex() {
  if (index) return index;
  const chunks = build();
  const df = new Map<string, number>();
  for (const c of chunks) for (const t of new Set(c.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = chunks.reduce((a, c) => a + c.tokens.length, 0) / chunks.length;
  index = { chunks, df, avg };
  return index;
}

export interface Hit {
  chunk: Chunk;
  score: number;
  /** Share of the query's own words (or their synonyms) found in the chunk. */
  coverage: number;
}

/** BM25 over the notes, with a boost when query words appear in the section title. */
export function retrieve(query: string, k = 6): Hit[] {
  const { chunks, df, avg } = getIndex();
  const base = tokenize(query);
  if (!base.length) return [];
  const terms = expand(base);
  const N = chunks.length;
  const hits: Hit[] = [];
  for (const c of chunks) {
    let score = 0;
    const tf = new Map<string, number>();
    for (const t of c.tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    const titleTok = new Set(tokenize(c.title));
    for (const t of terms) {
      const f = tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      const w = base.includes(t) ? 1 : 0.45;
      score += w * idf * ((f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (c.tokens.length / avg))));
      if (titleTok.has(t)) score += w * idf * 0.6;
    }
    if (score <= 0) continue;
    const coverage = base.filter((t) => tf.has(t) || (SYNONYMS[t] ?? []).some((x) => tf.has(x))).length / base.length;
    score *= 0.35 + coverage;
    hits.push({ chunk: c, score: c.kind === "pattern" ? score * 1.15 : score, coverage });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, k);
}

export function contextFor(hits: Hit[], maxChars = 6000): string {
  let used = 0;
  const parts: string[] = [];
  for (const h of hits) {
    const t = `[${h.chunk.sectionId}] ${h.chunk.where} — ${h.chunk.title}\n${h.chunk.text}`;
    if (used + t.length > maxChars) break;
    parts.push(t);
    used += t.length;
  }
  return parts.join("\n\n---\n\n");
}

import { boldText, cellText, domainByN, tableByHead, type Inline, type TableBlock } from "./study";

export interface MatchTarget {
  label: Inline[];
  answers: string[];
}

export interface MatcherSet {
  id: string;
  title: string;
  domain: number;
  sectionId: string;
  instruction: string;
  /** Number of targets sampled per round (all when undefined). */
  round?: number;
  /** Several chips may belong to one target. */
  multi: boolean;
  targets: MatchTarget[];
  extraChips?: string[];
}

type Spec = Omit<MatcherSet, "sectionId" | "targets" | "domain"> & {
  domain: number;
  head: string[];
  build: (t: TableBlock) => MatchTarget[];
};

const txt = (v: string): Inline[] => [{ t: "text", v }];
const short = (s: string, n = 48) => s.length <= n;

/** Row-wise pairs: label from one column, the chip from another. */
const pairs = (labelCol: number, answerCol: number, chip: (c: Inline[]) => string = cellText) => (t: TableBlock) =>
  t.rows.map((r) => ({ label: r[labelCol], answers: [chip(r[answerCol])] })).filter((x) => x.answers[0] && x.answers[0] !== "–");

/** Comparison table (Feature | A | B …): sort each "feature: value" chip under its column. */
const compare = (t: TableBlock) => {
  const cols = t.head.slice(1).map(cellText);
  const targets: MatchTarget[] = cols.map((c) => ({ label: txt(c), answers: [] }));
  for (const r of t.rows) {
    const feature = cellText(r[0]);
    const vals = r.slice(1).map(cellText);
    if (new Set(vals).size !== vals.length || vals.some((v) => !v || v === "–" || !short(v, 42))) continue;
    vals.forEach((v, i) => targets[i].answers.push(`${feature}: ${v}`));
  }
  return targets;
};

/** Command table (Task | Windows | macOS | Linux): sort each command under its OS. */
const byColumn = (t: TableBlock) => {
  const cols = t.head.slice(1).map(cellText);
  const seen = new Set<string>();
  const targets: MatchTarget[] = cols.map((c) => ({ label: txt(c), answers: [] }));
  for (const r of t.rows)
    r.slice(1).forEach((c, i) => {
      const v = cellText(c);
      if (!v || v === "–" || seen.has(v) || !short(v, 34)) return;
      seen.add(v);
      targets[i].answers.push(v);
    });
  return targets.map((x) => ({ ...x, answers: x.answers.slice(0, 5) }));
};

const specs: Spec[] = [
  { id: "m-ad", title: "Administrative distance", domain: 3, head: ["Route source", "Code", "AD"], build: pairs(0, 2), round: 7, instruction: "Drag each administrative distance onto its route source.", multi: false },
  { id: "m-syslog", title: "Syslog severity levels", domain: 5, head: ["Level", "Keyword", "Meaning"], build: pairs(1, 0), instruction: "Drop each level number onto its keyword.", multi: false },
  { id: "m-iface", title: "Interface and cable faults", domain: 1, head: ["Symptom", "Likely cause", "Fix"], build: pairs(0, 1, boldText), round: 6, instruction: "Match each symptom to its most likely cause.", multi: false },
  { id: "m-ipv6", title: "IPv6 address types", domain: 1, head: ["Type", "Prefix", "Use"], build: pairs(0, 1), round: 7, instruction: "Match each IPv6 address type to its prefix.", multi: false },
  { id: "m-wifi", title: "Wireless security protocols", domain: 1, head: ["Protocol", "Authentication", "Encryption", "Notes"], build: (t) => t.rows.map((r) => ({ label: [...r[1], ...txt(" · "), ...r[2]], answers: [boldText(r[0])] })), instruction: "Match each authentication and encryption pair to its protocol.", multi: false },
  { id: "m-os", title: "Client commands by OS", domain: 1, head: ["Task", "Windows", "macOS", "Linux"], build: byColumn, instruction: "Sort each client command under the operating system it belongs to.", multi: true },
  { id: "m-lacp", title: "EtherChannel modes", domain: 2, head: ["Mode", "Protocol", "Forms a channel with"], build: pairs(0, 2), instruction: "Match each mode to the far-end modes that form a channel with it.", multi: false },
  { id: "m-poe", title: "PoE standards", domain: 2, head: ["Standard", "Name", "Power at the switch port", "Power at the device"], build: (t) => t.rows.map((r) => ({ label: [...r[1], ...txt(" · "), ...r[2], ...txt(" at the port")], answers: [cellText(r[0])] })), instruction: "Match each PoE class and power budget to its IEEE standard.", multi: false },
  { id: "m-cdp", title: "CDP vs LLDP", domain: 2, head: ["Feature", "CDP", "LLDP"], build: compare, instruction: "Sort each characteristic under the protocol it describes.", multi: true },
  { id: "m-stp", title: "STP port roles", domain: 2, head: ["Port role", "What it does"], build: pairs(1, 0, boldText), instruction: "Match each behaviour to its Rapid PVST+ port role.", multi: false },
  { id: "m-stpfeat", title: "STP protection features", domain: 2, head: ["Feature", "Configure on", "What it does"], build: pairs(2, 0, boldText), instruction: "Match each behaviour to the spanning-tree feature.", multi: false },
  { id: "m-fhrp", title: "HSRP vs VRRP", domain: 3, head: ["Feature", "HSRP", "VRRP"], build: compare, instruction: "Sort each fact under HSRP or VRRP.", multi: true },
  { id: "m-aaa", title: "TACACS+ vs RADIUS", domain: 4, head: ["Feature", "TACACS+", "RADIUS"], build: compare, instruction: "Sort each characteristic under the AAA protocol it describes.", multi: true },
  { id: "m-dns", title: "DNS record types", domain: 4, head: ["Record", "Maps", "Example"], build: pairs(1, 0, boldText), instruction: "Match each mapping to its DNS record type.", multi: false },
  { id: "m-nat", title: "NAT address terms", domain: 4, head: ["Term", "Meaning"], build: pairs(1, 0, boldText), instruction: "Match each description to the NAT term.", multi: false },
  { id: "m-l2sec", title: "Layer 2 security features", domain: 4, head: ["Feature", "Stops", "Key commands"], build: pairs(1, 0, boldText), instruction: "Match each attack or problem to the feature that stops it.", multi: false },
  { id: "m-mgmt", title: "Network management approaches", domain: 5, head: ["Approach", "How it works", "Example"], build: pairs(1, 0, boldText), instruction: "Match each description to the management approach.", multi: false },
  { id: "m-prompt", title: "Prompt components", domain: 5, head: ["Component", "Answers", "Example"], build: pairs(2, 0, boldText), instruction: "Match each prompt fragment to the component it supplies.", multi: false },
  { id: "m-snmp", title: "SNMP messages", domain: 5, head: ["Message", "Sent by", "Purpose"], build: pairs(2, 0, boldText), instruction: "Match each purpose to the SNMP message.", multi: false },
];

export const missingMatcherTables: string[] = [];

export const matcherSets: MatcherSet[] = specs.flatMap(({ head, build, ...s }) => {
  const found = tableByHead(domainByN(s.domain), ...head);
  if (!found) {
    missingMatcherTables.push(`D${s.domain}: | ${head.join(" | ")} |`);
    return [];
  }
  const targets = build(found.table).filter((t) => t.answers.length);
  if (targets.length < 2) {
    missingMatcherTables.push(`D${s.domain}: | ${head.join(" | ")} | has too few usable rows`);
    return [];
  }
  return [{ ...s, sectionId: found.section.id, targets }];
});

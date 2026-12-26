import data from "virtual:study-data";
import { inlineText, type Block, type Doc, type DomainDoc, type Inline, type Section } from "../content/parse";
import type { AppState } from "../lib/store";

export { data };
export type { Block, Doc, DomainDoc, Inline, Section };
export { inlineText };

export const EXAM = {
  code: "200-301 CCNA v2.0",
  name: "Implementing and Administering Cisco Solutions",
  cert: "CCNA",
  minutes: 120,
  questions: "~100",
  price: "$300 USD",
  firstDay: "3 Feb 2027",
  formats: [
    { label: "Single / multi-select MCQ", note: "The question states how many to pick." },
    { label: "Drag-and-drop", note: "Matching, ordering and sorting into categories." },
    { label: "Exhibit reading", note: "show output, configs, captures, logs and AI recommendations." },
    { label: "Hands-on labs", note: "Configure and troubleshoot real IOS devices; partial credit, no going back." },
  ],
  labs: "Lab items come first, take 8–10 minutes each and are partially graded. Once you leave a lab you cannot return to it.",
} as const;

export const domains = data.domains;

export const SHORT_NAMES: Record<number, string> = {
  1: "Infrastructure",
  2: "Switching",
  3: "IP Routing",
  4: "Services & Security",
  5: "AI & Operations",
};
export const domainByN = (n: number) => domains.find((d) => d.n === n)!;

export const checkable = (d: Doc) => d.sections.filter((s) => s.kind === "objective" || s.kind === "other");

const allDocs = () => [...domains, data.readme, data.cram, data.bridge];

export function findSection(sectionId: string): { doc: Doc; section: Section } | null {
  for (const doc of allDocs()) {
    const section = doc.sections.find((s) => s.id === sectionId);
    if (section) return { doc, section };
  }
  return null;
}

export function sectionByTitle(doc: Doc, re: RegExp) {
  return doc.sections.find((s) => re.test(s.title) || (s.num !== null && re.test(s.num)));
}

export type TableBlock = Extract<Block, { t: "table" }>;

export function tablesIn(section: Section | undefined) {
  return (section?.blocks ?? []).filter((b): b is TableBlock => b.t === "table");
}

export const cellText = (c: Inline[]) => inlineText(c).trim();

/** The first table in a doc whose header row starts with these cells (case-insensitive). */
export function tableByHead(doc: Doc, ...head: string[]): { table: TableBlock; section: Section } | null {
  for (const section of doc.sections) {
    for (const table of tablesIn(section)) {
      const h = table.head.map((c) => cellText(c).toLowerCase());
      if (head.every((x, i) => h[i] === x.toLowerCase())) return { table, section };
    }
  }
  return null;
}

/** Text of the bold spans in a cell, or the whole cell when nothing is bold. */
export function boldText(c: Inline[]) {
  const bold = c.filter((n) => n.t === "strong").map((n) => inlineText([n]).trim());
  return bold.length ? bold.join(" / ") : cellText(c);
}

// ---------- readiness ----------

export function domainMastery(d: Doc, s: AppState["sections"]) {
  const secs = checkable(d);
  const done = secs.filter((x) => s[x.id]).length;
  return { done, total: secs.length, ratio: secs.length ? done / secs.length : 0 };
}

export function readiness(s: AppState["sections"]) {
  return domains.reduce((acc, d) => acc + (d.weight / 100) * domainMastery(d, s).ratio, 0);
}

export function domainAccuracy(results: AppState["results"], n: number) {
  let c = 0;
  let w = 0;
  let seen = 0;
  for (const r of Object.values(results)) {
    if (r.d !== n) continue;
    seen++;
    c += r.last;
    w += 1 - r.last;
  }
  return { seen, ratio: seen ? c / (c + w) : null };
}

// ---------- quick reference + search ----------

export interface RefRow {
  key: Inline[];
  val: Inline[];
  extra?: Inline[];
  sectionId: string;
}

const txt = (v: string): Inline[] => [{ t: "text", v }];

function rowsOf(doc: Doc, head: string[], map: (r: Inline[][]) => Omit<RefRow, "sectionId">): RefRow[] {
  const found = tableByHead(doc, ...head);
  if (!found) throw new Error(`Quick reference table missing in ${doc.file}: | ${head.join(" | ")} |`);
  return found.table.rows.map((r) => ({ ...map(r), sectionId: found.section.id }));
}

function subnetRows(): RefRow[] {
  return rowsOf(domainByN(1), ["Prefix", "Mask", "Block size", "Usable hosts"], (r) => ({
    key: r[0],
    val: r[1],
    extra: [...txt("block "), ...r[2], ...txt(" · hosts "), ...r[3]],
  }));
}

function adRows(): RefRow[] {
  return rowsOf(domainByN(3), ["Route source", "Code", "AD"], (r) => ({ key: r[2], val: r[0], extra: [...txt("code "), ...r[1]] }));
}

function portRows(): RefRow[] {
  const found = tableByHead(data.cram, "Port", "Protocol", "Port", "Protocol");
  if (!found) throw new Error("Cram sheet is missing the | Port | Protocol | Port | Protocol | table");
  const rows: RefRow[] = [];
  for (const r of found.table.rows) {
    rows.push({ key: r[0], val: r[1], sectionId: found.section.id });
    if (cellText(r[2])) rows.push({ key: r[2], val: r[3], sectionId: found.section.id });
  }
  return rows.sort((a, b) => parseInt(cellText(a.key)) - parseInt(cellText(b.key)));
}

function syslogRows(): RefRow[] {
  return rowsOf(domainByN(5), ["Level", "Keyword", "Meaning"], (r) => ({ key: r[0], val: r[1], extra: r[2] }));
}

export const quickRef = {
  subnets: subnetRows(),
  ad: adRows(),
  ports: portRows(),
  syslog: syslogRows(),
};

export interface SearchEntry {
  id: string;
  cat: string;
  key: Inline[];
  val: Inline[];
  sectionId: string;
  hay: string;
  keyText: string;
  rank: number;
}

function buildIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  const curated = new Set<string>();
  const add = (cat: string, rank: number, rows: RefRow[]) => {
    rows.forEach((r, i) => {
      curated.add(`${r.sectionId}|${cellText(r.key)}`);
      const val = r.extra && cellText(r.extra) && cellText(r.extra) !== "–" ? [...r.val, { t: "text" as const, v: " · " }, ...r.extra] : r.val;
      const keyText = cellText(r.key);
      out.push({ id: `${cat}-${i}`, cat, key: r.key, val, sectionId: r.sectionId, keyText, hay: `${cat} ${keyText} ${cellText(val)}`.toLowerCase(), rank });
    });
  };
  add("Subnet", 5, quickRef.subnets);
  add("AD", 5, quickRef.ad);
  add("Port", 5, quickRef.ports);
  add("Syslog", 5, quickRef.syslog);

  let n = 0;
  for (const doc of [...domains, data.cram, data.bridge, data.readme]) {
    for (const sec of doc.sections) {
      if (sec.kind === "patterns") continue;
      for (const t of tablesIn(sec)) {
        const headers = t.head.map(cellText);
        for (const r of t.rows) {
          const keyText = cellText(r[0]);
          if (!keyText || curated.has(`${sec.id}|${keyText}`)) continue;
          const val: Inline[] = [];
          r.slice(1).forEach((c, i) => {
            if (!cellText(c) || cellText(c) === "–") return;
            if (val.length) val.push({ t: "text", v: " · " });
            if (headers[i + 1] && r.length > 2) val.push({ t: "text", v: `${headers[i + 1]}: ` });
            val.push(...c);
          });
          const cat = "n" in doc ? `D${(doc as DomainDoc).n} ${sec.num ?? ""} ${sec.title}`.replace(/\s+/g, " ") : sec.title;
          out.push({ id: `t-${n++}`, cat, key: r[0], val, sectionId: sec.id, keyText, hay: `${cat} ${keyText} ${cellText(val)}`.toLowerCase(), rank: 1 });
        }
      }
    }
  }
  return out;
}

export const searchIndex = buildIndex();

export function search(q: string, limit = 60): SearchEntry[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return searchIndex.filter((e) => e.rank >= 5).slice(0, limit);
  const scored: [number, SearchEntry][] = [];
  for (const e of searchIndex) {
    if (!terms.every((t) => e.hay.includes(t))) continue;
    const key = e.keyText.toLowerCase();
    let score = e.rank;
    for (const t of terms) {
      if (key === t) score += 8;
      else if (key.startsWith(t)) score += 5;
      else if (key.includes(t)) score += 3;
    }
    scored.push([score, e]);
  }
  return scored
    .sort((a, b) => b[0] - a[0])
    .slice(0, limit)
    .map((x) => x[1]);
}

// ---------- roadmap ----------

export interface Week {
  id: string;
  label: string;
  focus: Inline[];
  tasks: { id: string; text: string }[];
  domains: number[];
}

export const planSection = sectionByTitle(data.readme, /week plan/i)!;

export const roadmap: Week[] = tablesIn(planSection)[0].rows.map((r, i) => {
  const text = cellText(r[1]);
  const nums = [...(text.match(/Domains?\s+([\d\s,and]+)/i)?.[1] ?? "").matchAll(/\d/g)].map((m) => Number(m[0]));
  const tasks = text
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s, j) => ({ id: `w${i + 1}-t${j + 1}`, text: s }));
  return { id: `w${i + 1}`, label: `Week ${cellText(r[0])}`, focus: r[1], tasks, domains: [...new Set(nums)].filter((x) => x >= 1 && x <= domains.length) };
});

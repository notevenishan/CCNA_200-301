import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildStudyData, inlineText, type Doc } from "../src/content/parse.ts";
import { fillBlanks } from "../src/data/fillBlanks.ts";
import { exhibits } from "../src/data/exhibits.ts";
import { bank } from "../src/data/papers/index.ts";
import { labs } from "../src/data/labs.ts";
import { testLabs } from "./test-labs.ts";

const notesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = buildStudyData((f) => fs.readFileSync(path.join(notesDir, f), "utf8"));

let failed = false;
const fail = (msg: string) => {
  failed = true;
  console.error(`  ✗ ${msg}`);
};

const keys = ["headings", "codeBlocks", "tables", "tableRows", "listItems"] as const;
console.log("file".padEnd(48) + keys.map((k) => k.padStart(12)).join(""));
for (const s of data.stats) {
  const cells = keys.map((k) => {
    const ok = s.source[k] === s.parsed[k];
    if (!ok) failed = true;
    return `${s.parsed[k]}/${s.source[k]}${ok ? "" : "!"}`.padStart(12);
  });
  console.log(s.file.padEnd(48) + cells.join(""));
}

console.table(
  data.domains.map((d) => ({
    domain: d.n,
    weight: `${d.weight}%`,
    objectives: d.sections.filter((s) => s.kind === "objective").length,
    patterns: data.patterns.filter((p) => p.domain === d.n).length,
    traps: data.errata.filter((e) => e.domain === d.n).length,
    questions: bank.filter((q) => q.domain === d.n).length,
    exhibits: exhibits.filter((e) => e.domain === d.n).length,
    fill: fillBlanks.filter((f) => f.domain === d.n).length,
    labs: labs.filter((l) => l.domain === d.n).length,
  })),
);

// every official objective present, in order
const OBJECTIVES: Record<number, number> = { 1: 7, 2: 5, 3: 4, 4: 7, 5: 6 };
for (const d of data.domains) {
  const nums = d.sections.filter((s) => s.kind === "objective").map((s) => s.num);
  const want = Array.from({ length: OBJECTIVES[d.n] }, (_, i) => `${d.n}.${i + 1}`);
  if (nums.join() !== want.join()) fail(`Domain ${d.n} objectives are [${nums.join(", ")}], expected [${want.join(", ")}]`);
  if (!d.sections.some((s) => s.kind === "patterns")) fail(`Domain ${d.n} has no "## Exam patterns" section`);
}

// tables the drag-and-drop sets and quick reference read by header
const REQUIRED: [number | "cram", string[]][] = [
  [1, ["Symptom", "Likely cause", "Fix"]],
  [1, ["Prefix", "Mask", "Block size", "Usable hosts"]],
  [1, ["Type", "Prefix", "Use"]],
  [1, ["Protocol", "Authentication", "Encryption", "Notes"]],
  [1, ["Task", "Windows", "macOS", "Linux"]],
  [2, ["Mode", "Protocol", "Forms a channel with"]],
  [2, ["Standard", "Name", "Power at the switch port", "Power at the device"]],
  [2, ["Feature", "CDP", "LLDP"]],
  [2, ["Port role", "What it does"]],
  [2, ["Feature", "Configure on", "What it does"]],
  [3, ["Route source", "Code", "AD"]],
  [3, ["Feature", "HSRP", "VRRP"]],
  [4, ["Feature", "TACACS+", "RADIUS"]],
  [4, ["Term", "Meaning"]],
  [4, ["Record", "Maps", "Example"]],
  [4, ["Feature", "Stops", "Key commands"]],
  [5, ["Level", "Keyword", "Meaning"]],
  [5, ["Approach", "How it works", "Example"]],
  [5, ["Component", "Answers", "Example"]],
  [5, ["Message", "Sent by", "Purpose"]],
  ["cram", ["Port", "Protocol", "Port", "Protocol"]],
];
const hasTable = (doc: Doc, head: string[]) =>
  doc.sections.some((s) => s.blocks.some((b) => b.t === "table" && head.every((h, i) => inlineText(b.head[i] ?? []).trim().toLowerCase() === h.toLowerCase())));
for (const [where, head] of REQUIRED) {
  const doc = where === "cram" ? data.cram : data.domains.find((d) => d.n === where)!;
  if (!hasTable(doc, head)) fail(`${doc.file} is missing the table | ${head.join(" | ")} |`);
}

// drills and questions point at real sections
const sectionIds = new Set([...data.domains, data.readme, data.cram, data.bridge].flatMap((d) => d.sections.map((s) => s.id)));
const refs: [string, string][] = [
  ...fillBlanks.map((f) => [f.id, f.sectionId] as [string, string]),
  ...exhibits.map((e) => [e.id, e.sectionId] as [string, string]),
  ...labs.map((l) => [l.id, l.sectionId] as [string, string]),
  ...bank.map((q) => [`Q${q.id}`, q.sectionId] as [string, string]),
];
for (const [id, sec] of refs) if (!sectionIds.has(sec)) fail(`${id} points at unknown section ${sec}`);
for (const [id, sec] of refs) {
  const n = Number(id.startsWith("Q") ? bank.find((q) => `Q${q.id}` === id)?.domain : [...fillBlanks, ...exhibits, ...labs].find((x) => x.id === id)?.domain);
  if (n && !sec.startsWith(`d${n}-`)) fail(`${id} is in domain ${n} but links to ${sec}`);
}

for (const f of fillBlanks) {
  const slots = [...f.template.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
  if (new Set(slots).size !== f.answers.length || Math.max(...slots) !== f.answers.length - 1) fail(`${f.id}: ${new Set(slots).size} blanks but ${f.answers.length} answers`);
  const clash = f.distractors.filter((d) => f.answers.includes(d));
  if (clash.length) fail(`${f.id}: distractor(s) equal to an answer: ${clash.join(", ")}`);
}
for (const e of exhibits) if (!e.correct.length || e.correct.some((i) => i < 0 || i >= e.options.length)) fail(`${e.id}: correct index out of range`);
const ids = new Set<string>();
for (const x of [...fillBlanks, ...exhibits, ...labs]) {
  if (ids.has(x.id)) fail(`duplicate id ${x.id}`);
  ids.add(x.id);
}

for (const q of bank) {
  const n = (q.options ?? []).filter((o) => o.correct).length;
  const prompt = q.prompt.map((p) => p.spans.map((s) => s.text).join("")).join(" ");
  if (q.type === "single" && n !== 1) fail(`Q${q.id}: single-answer question has ${n} correct options`);
  if (q.type === "multi") {
    const want = { two: 2, three: 3, four: 4 }[prompt.match(/\(Choose (two|three|four)\.\)/i)?.[1]?.toLowerCase() as "two"] ?? 0;
    if (n < 2) fail(`Q${q.id}: multi-select question has ${n} correct options`);
    if (want && want !== n) fail(`Q${q.id}: prompt says choose ${want} but ${n} options are correct`);
  }
  if (q.type === "dnd") {
    if (!q.targets?.length || q.targets.some((t) => !t.answer.length)) fail(`Q${q.id}: drag-and-drop question has an empty target`);
    const used = q.targets?.flatMap((t) => t.answer) ?? [];
    if (new Set(used).size !== used.length && q.targets?.every((t) => t.answer.length === 1)) fail(`Q${q.id}: two boxes need the same chip`);
  }
  if (!q.explain?.trim()) fail(`Q${q.id}: missing explanation`);
  const texts = (q.options ?? []).map((o) => o.text.trim().toLowerCase());
  if (new Set(texts).size !== texts.length) fail(`Q${q.id}: duplicate options`);
}
console.log(`Drill data: ${fillBlanks.length} fill-in-the-blank, ${exhibits.length} exhibits, ${labs.length} labs, ${bank.length} practice questions.`);

const weightSum = data.domains.reduce((a, d) => a + d.weight, 0);
if (weightSum !== 100) fail(`Domain weights add up to ${weightSum}%, expected 100%`);

if (!testLabs((m) => console.log(m))) failed = true;

if (failed) {
  console.error("Content audit FAILED (parsed counts marked with ! differ from the Markdown source).");
  process.exit(1);
}
console.log(`Content audit passed: ${data.patterns.length} exam patterns, ${data.errata.length} traps, nothing dropped.`);

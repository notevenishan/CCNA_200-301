import type { PaperOption, PaperQ, PaperSpan } from "../practicePapers.ts";

/** A question before the domain and numeric id are assigned in index.ts. */
export type Draft = Omit<PaperQ, "id" | "domain">;

interface Common {
  /** Question text. `backticks` mark inline code; a blank line starts a new paragraph. */
  prompt: string;
  /** Optional exhibit shown under the prompt (show output, config, topology). */
  exhibit?: string;
  /** Highlight language for the exhibit: "ios", "text", "json", "yaml", "python", "bash". Default "ios". */
  lang?: string;
  /** Why the answer is right (and the trap in the wrong ones). `backticks` allowed. Required. */
  explain: string;
  /** Notes section the question tests, for example "d1-1-3". */
  section: string;
}

function spans(text: string): PaperSpan[] {
  return text
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((p) => (p.startsWith("`") && p.endsWith("`") && p.length > 1 ? { code: true, text: p.slice(1, -1) } : { code: false, text: p }));
}

function prompt(text: string): PaperQ["prompt"] {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((para) => ({ kind: "p" as const, spans: spans(para.replace(/\s*\n\s*/g, " ")) }));
}

function base(c: Common) {
  return {
    prompt: prompt(c.prompt),
    ...(c.exhibit ? { exhibit: c.exhibit.replace(/^\n+|\s+$/g, ""), exhibitLang: c.lang ?? "ios" } : {}),
    explain: c.explain,
    sectionId: c.section,
  };
}

const opts = (options: string[], correct: (i: number) => boolean): PaperOption[] =>
  options.map((o, i) => {
    const code = o.startsWith("`") && o.endsWith("`") && o.indexOf("`", 1) === o.length - 1;
    return { text: code ? o.slice(1, -1) : o, correct: correct(i), ...(code ? { code: true } : {}) };
  });

/** One correct answer. An option wrapped entirely in backticks renders as code. */
export function single(c: Common & { options: string[]; answer: number }): Draft {
  return { type: "single", ...base(c), options: opts(c.options, (i) => i === c.answer) };
}

/** Several correct answers. The prompt should say "(Choose two.)" or "(Choose three.)". */
export function multi(c: Common & { options: string[]; answer: number[] }): Draft {
  return { type: "multi", ...base(c), options: opts(c.options, (i) => c.answer.includes(i)) };
}

/**
 * Drag and drop.
 * - `pairs`: one chip per box, [box label, chip text].
 * - `groups`: several chips per box, { "box label": ["chip", ...] }.
 * `extra` adds distractor chips that belong nowhere. `code` renders chips in monospace.
 */
export function dnd(c: Common & { pairs?: [string, string][]; groups?: Record<string, string[]>; extra?: string[]; code?: boolean }): Draft {
  const rows: [string, string[]][] = c.pairs ? c.pairs.map(([l, a]) => [l, [a]]) : Object.entries(c.groups ?? {});
  const chipTexts = [...new Set([...rows.flatMap(([, a]) => a), ...(c.extra ?? [])])];
  const chips = chipTexts.map((text, i) => ({ id: `c${i}`, text }));
  const idOf = (t: string) => chips.find((x) => x.text === t)!.id;
  return {
    type: "dnd",
    ...base(c),
    chips,
    targets: rows.map(([label, a], i) => ({ id: `t${i}`, label, answer: a.map(idOf) })),
    codeChips: !!c.code,
  };
}

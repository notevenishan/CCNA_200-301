import meta from "virtual:papers-meta";

export interface PaperSpan {
  code: boolean;
  text: string;
}

export interface PaperOption {
  text: string;
  correct: boolean;
  code?: boolean;
}

export interface PaperQ {
  id: number;
  domain: number;
  type: "single" | "multi" | "dnd";
  prompt: { kind: "p" | "pre"; spans: PaperSpan[] }[];
  exhibit?: string;
  exhibitLang?: string;
  options?: PaperOption[];
  /** Explanation shown after answering. */
  explain: string;
  /** Notes section the question tests. */
  sectionId: string;
  chips?: { id: string; text: string }[];
  targets?: { id: string; label: string; answer: string[] }[];
  codeChips?: boolean;
}

export type PaperAnswer = { choice: number[] } | { placed: Record<string, string> };

export const papersMeta = meta;

/** Questions per domain in a 60-question mock, following the published v2.0 weights (25/25/20/20/10). */
export const MOCK_PLAN: Record<number, number> = { 1: 15, 2: 15, 3: 12, 4: 12, 5: 6 };
export const MOCK_SIZE = Object.values(MOCK_PLAN).reduce((a, b) => a + b, 0);
/** About 100 items in 120 minutes on the real exam, with labs taking a share; 75 seconds per item here. */
export const MOCK_MINUTES = Math.round((MOCK_SIZE * 75) / 60);

export const resultId = (q: PaperQ) => `q-${q.id}`;

export function isAnswered(q: PaperQ, a: PaperAnswer | undefined) {
  if (!a) return false;
  if (q.type === "dnd") {
    const placed = "placed" in a ? a.placed : {};
    return (q.targets ?? []).every((t) => Object.values(placed).includes(t.id));
  }
  const choice = "choice" in a ? a.choice : [];
  return choice.length === (q.options ?? []).filter((o) => o.correct).length;
}

export function isCorrect(q: PaperQ, a: PaperAnswer | undefined) {
  if (!a) return false;
  if (q.type === "dnd") {
    const placed = "placed" in a ? a.placed : {};
    const text = (id: string) => q.chips?.find((c) => c.id === id)?.text ?? id;
    return (q.targets ?? []).every((t) => {
      const got = Object.entries(placed)
        .filter(([, tid]) => tid === t.id)
        .map(([cid]) => text(cid))
        .sort();
      const want = t.answer.map(text).sort();
      return got.length === want.length && got.every((g, i) => g === want[i]);
    });
  }
  const choice = "choice" in a ? a.choice : [];
  const want = (q.options ?? []).map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
  return choice.length === want.length && want.every((i) => choice.includes(i));
}

export function typeLabel(q: PaperQ) {
  if (q.type === "dnd") return "Drag and drop";
  const n = (q.options ?? []).filter((o) => o.correct).length;
  return n > 1 ? `Choose ${n}` : "Choose one";
}

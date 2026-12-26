import type { PaperQ } from "../practicePapers.ts";
import type { Draft } from "./build.ts";
import d1 from "./d1.ts";
import d2 from "./d2.ts";
import d3 from "./d3.ts";
import d4 from "./d4.ts";
import d5 from "./d5.ts";

const byDomain: Draft[][] = [d1, d2, d3, d4, d5];

export const bank: PaperQ[] = byDomain.flatMap((list, i) => list.map((q) => ({ ...q, domain: i + 1 }) as PaperQ)).map((q, i) => ({ ...q, id: i + 1 }));

export function bankMeta() {
  const perDomain: Record<string, number> = {};
  bank.forEach((q) => (perDomain[q.domain] = (perDomain[q.domain] ?? 0) + 1));
  return { total: bank.length, perDomain };
}

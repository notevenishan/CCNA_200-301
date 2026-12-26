import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { blocksText } from "../content/parse";
import { data } from "../data/study";
import { Blocks } from "../components/Markdown";
import { PageHeader } from "../components/ui";

export function Cram({ focus }: { focus?: string }) {
  const [q, setQ] = useState("");
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const t = q.toLowerCase().trim();
  const sections = useMemo(() => data.cram.sections.filter((s) => !t || `${s.title} ${blocksText(s.blocks)}`.toLowerCase().includes(t)), [t]);
  const hasTable = (s: (typeof sections)[number]) => s.blocks.some((b) => b.t === "table" || b.t === "code");
  const wide = sections.filter(hasTable);
  const narrow = sections.filter((s) => !hasTable(s));

  useEffect(() => {
    if (focus) requestAnimationFrame(() => refs.current[focus]?.scrollIntoView({ block: "start" }));
  }, [focus]);

  const card = (s: (typeof sections)[number], span = false) => (
    <section
      key={s.id}
      id={s.id}
      ref={(el) => {
        refs.current[s.id] = el;
      }}
      className={`card mb-4 break-inside-avoid overflow-hidden ${span ? "xl:col-span-2" : ""}`}
    >
      <h2 className="border-b border-hair bg-sunk/50 px-5 py-2.5 font-display text-[15px] font-semibold">{s.title}</h2>
      <div className="ui px-5 pb-3 text-[14px] leading-relaxed text-ink">
        <Blocks blocks={s.blocks} compact />
      </div>
    </section>
  );

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker="Review · the day before"
        title="Last-day cram sheet"
        description="Everything that wins cheap marks, condensed: the numbers, the defaults and the show command that answers each kind of question."
        actions={
          <label className="flex h-9 items-center gap-2 rounded-[6px] border border-hair bg-panel px-3">
            <Search size={15} className="text-ink-3" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter the sheet…" className="w-52 bg-transparent text-[14px] outline-none placeholder:text-ink-3" />
          </label>
        }
      />

      <div className="grid gap-x-4 xl:grid-cols-2">{wide.map((s) => card(s, s.blocks.some((b) => b.t === "table" && b.head.length >= 4)))}</div>
      <div className="columns-1 gap-4 lg:columns-2 2xl:columns-3">{narrow.map((s) => card(s))}</div>
      {sections.length === 0 && <p className="mt-6 text-[14px] text-ink-3">Nothing on the sheet matches “{q}”.</p>}
    </div>
  );
}

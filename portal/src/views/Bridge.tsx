import { useEffect, useRef } from "react";
import { data, EXAM, sectionByTitle } from "../data/study";
import { Blocks } from "../components/Markdown";
import { PageHeader } from "../components/ui";

export function Bridge({ focus }: { focus?: string }) {
  const doc = data.bridge;
  const changes = sectionByTitle(data.readme, /^What changed/i);
  const refs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (focus) requestAnimationFrame(() => refs.current[focus]?.scrollIntoView({ block: "start" }));
  }, [focus]);

  const scrollTo = (id: string) => refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker={`v1.1 bridge · only for exams before ${EXAM.firstDay}`}
        title="Topics only on v1.1"
        description="The five chapters follow the v2.0 blueprint. If your test date is on or before 2 February 2027 you sit v1.1, which also tests the topics on this page."
      />

      <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_250px]">
        <article className="min-w-0 max-w-[760px]">
          {doc.intro.length > 0 && (
            <div className="prose-manual">
              <Blocks blocks={doc.intro} />
            </div>
          )}
          {changes && (
            <section
              id={changes.id}
              ref={(el) => {
                refs.current[changes.id] = el;
              }}
              className="scroll-mt-24 border-b border-hair pb-10"
            >
              <h2 className="text-[28px] leading-snug font-light tracking-[-0.02em] text-ink">{changes.title}</h2>
              <div className="prose-manual mt-4">
                <Blocks blocks={changes.blocks} />
              </div>
            </section>
          )}
          {doc.sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              ref={(el) => {
                refs.current[s.id] = el;
              }}
              className="scroll-mt-24 border-b border-hair pt-8 pb-10 last:border-b-0"
            >
              <h2 className="flex items-baseline gap-3 text-[28px] leading-snug font-light tracking-[-0.02em] text-ink">
                {s.num && <span className="font-mono text-[15px] text-amber-ink">{s.num}</span>}
                <span>{s.title}</span>
              </h2>
              <div className="prose-manual mt-4">
                <Blocks blocks={s.blocks} />
              </div>
            </section>
          ))}
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <div className="text-[13px] font-semibold text-ink">On this page</div>
            <ol className="mt-2 space-y-px border-l border-hair">
              {[...(changes ? [changes] : []), ...doc.sections].map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => scrollTo(s.id)} className="-ml-px block w-full border-l-2 border-transparent py-1.5 pr-2 pl-3 text-left text-[13px] leading-snug text-ink-3 transition-colors hover:text-ink">
                    {s.num && <span className="mr-1 font-mono text-[11.5px]">{s.num}</span>}
                    {s.title}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}

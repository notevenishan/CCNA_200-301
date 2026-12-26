import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, Eye, Lightbulb, RotateCcw, SquareTerminal, Trophy } from "lucide-react";
import { labs, sectionMatches, type Check as LabCheck, type Lab } from "../data/labs";
import { canonical, Device } from "../lib/ios";
import { recordResult, useApp } from "../lib/store";
import { go, sectionHref } from "../lib/route";
import { DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag, Meter } from "../components/ui";

interface Line {
  kind: "in" | "out";
  text: string;
}

function passes(dev: Device, c: LabCheck): boolean {
  if ("any" in c) return c.any.some((x) => passes(dev, x));
  if ("ran" in c) return dev.history.some((h) => c.ran.test(h.cmd));
  for (const [key, lines] of dev.sections) if (sectionMatches(key, c.in) && lines.some((l) => c.line.test(l))) return true;
  return false;
}

const BANNER = (lab: Lab) => [
  `${lab.device.kind === "switch" ? "Cisco Catalyst 9300" : "Cisco ISR 4331"} · IOS XE 17.12 (simulated)`,
  "",
  "Abbreviations, Tab, ↑/↓ history, ? for help and 'do' in config mode all work.",
  "",
  "Press RETURN to get started.",
  "",
];

function Terminal({ lab, onChange }: { lab: Lab; onChange: (dev: Device) => void }) {
  const dev = useMemo(() => new Device(lab.device, lab.shows), [lab]);
  const [lines, setLines] = useState<Line[]>(() => BANNER(lab).map((text) => ({ kind: "out" as const, text })));
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [, force] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [lines]);

  const submit = () => {
    const prompt = dev.prompt();
    const out = dev.run(input);
    const promptLines = prompt.split("\n");
    const echo: Line[] = [...promptLines.slice(0, -1).map((text) => ({ kind: "out" as const, text })), { kind: "in", text: `${promptLines[promptLines.length - 1]}${input}` }];
    setLines((ls) => [...ls, ...echo, ...(out ? out.split("\n").map((text) => ({ kind: "out" as const, text })) : [])]);
    if (input.trim()) setHist((h) => [...h, input]);
    setHIdx(-1);
    setInput("");
    force((n) => n + 1);
    onChange(dev);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!hist.length) return;
      const i = hIdx < 0 ? hist.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(i);
      setInput(hist[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < 0) return;
      const i = hIdx + 1;
      if (i >= hist.length) {
        setHIdx(-1);
        setInput("");
      } else {
        setHIdx(i);
        setInput(hist[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const { cmd, error } = canonical(input, dev.ctx.mode);
      if (!error && input.trim()) setInput(cmd + (input.endsWith(" ") ? " " : ""));
    } else if (e.key === "z" && e.ctrlKey) {
      e.preventDefault();
      setInput("end");
    }
  };

  const prompt = dev.prompt().split("\n").pop()!;
  return (
    <div className="overflow-hidden rounded-[10px] border border-plate-hair bg-plate shadow-[var(--lift)]" onClick={() => field.current?.focus()}>
      <div className="flex items-center justify-between border-b border-plate-hair px-4 py-2 font-mono text-[12px] text-[#8b96a2]">
        <span className="flex items-center gap-2">
          <span className="inline-flex gap-1">
            <span className="h-2 w-2 rounded-full bg-[#3a4552]" />
            <span className="h-2 w-2 rounded-full bg-[#3a4552]" />
            <span className="h-2 w-2 rounded-full bg-teal" />
          </span>
          console · {dev.hostname}
        </span>
        <span>{dev.ctx.mode === "user" ? "user EXEC" : dev.ctx.mode === "priv" ? "privileged EXEC" : dev.ctx.key === "global" ? "global config" : dev.ctx.key}</span>
      </div>
      <div ref={box} className="h-[440px] overflow-y-auto px-4 py-3 font-mono text-[13px] leading-[1.55] text-plate-ink">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap ${l.kind === "in" ? "text-white" : l.text.startsWith("%") ? (/%(LINK|LINEPROTO|SYS|SSH)-/.test(l.text) ? "text-[#8fb8ff]" : "text-[#ffb4aa]") : "text-[#b7c6d6]"}`}>
            {l.text || "\u00a0"}
          </div>
        ))}
        <div className="flex">
          <span className="whitespace-pre text-white">{prompt}</span>
          <input
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoFocus
            aria-label="IOS command"
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-white caret-teal outline-none"
          />
        </div>
      </div>
    </div>
  );
}

function LabRun({ lab }: { lab: Lab }) {
  const [dev, setDev] = useState<Device | null>(null);
  const [tick, setTick] = useState(0);
  const [hints, setHints] = useState<Record<number, boolean>>({});
  const [run, setRun] = useState(0);
  const [started] = useState(() => Date.now());
  const recorded = useRef(false);

  const done = lab.tasks.map((t) => !!dev && t.checks.every((c) => passes(dev, c)));
  const count = done.filter(Boolean).length;
  const complete = count === lab.tasks.length;

  useEffect(() => {
    if (complete && !recorded.current) {
      recorded.current = true;
      recordResult(lab.id, lab.domain, true);
    }
  }, [complete, lab]);

  const reset = () => {
    setRun((r) => r + 1);
    setDev(null);
    setHints({});
    recorded.current = false;
  };
  const mins = Math.max(1, Math.round((Date.now() - started) / 60000));

  return (
    <section className="min-w-0" style={domainStyle(lab.domain)}>
      <div className="card overflow-hidden">
        <div className="dc-bg h-1" />
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-3">
            <DomainTag n={lab.domain} />
            <span>{lab.device.kind === "switch" ? "Catalyst switch" : "ISR router"}</span>
            <a href={sectionHref(lab.sectionId)} className="ml-auto font-mono text-[12px] hover:text-teal-ink">
              Review topic →
            </a>
          </div>
          <h2 className="mt-3 font-display text-[22px] font-semibold">{lab.title}</h2>
          <p className="ui mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{lab.scenario}</p>
          {lab.topology && <pre className="drafting mt-4 overflow-x-auto rounded-[8px] border border-hair px-4 py-3 font-mono text-[12.5px] leading-[1.5] text-ink">{lab.topology}</pre>}
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Terminal key={`${lab.id}-${run}`} lab={lab} onChange={(d) => (setDev(d), setTick(tick + 1))} />

        <div className="card flex flex-col overflow-hidden">
          <div className="border-b border-hair px-4 py-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-ink">Tasks</span>
              <span className="font-mono text-ink-3">
                {count}/{lab.tasks.length}
              </span>
            </div>
            <Meter value={count / lab.tasks.length} n={lab.domain} className="mt-2 h-1" />
          </div>
          <ol className="flex-1 space-y-1 overflow-y-auto px-3 py-3 xl:max-h-[392px]">
            {lab.tasks.map((t, i) => (
              <li key={i} className={`rounded-[8px] px-2 py-2 text-[13.5px] leading-snug transition-colors ${done[i] ? "bg-emerald-wash" : ""}`}>
                <div className="flex items-start gap-2.5">
                  <span className={`mt-[1px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${done[i] ? "border-emerald bg-emerald text-on" : "border-hair-strong font-mono text-[10px] text-ink-3"}`}>
                    {done[i] ? <Check size={11} strokeWidth={3} /> : i + 1}
                  </span>
                  <span className={`flex-1 ${done[i] ? "text-ink-2" : "text-ink"}`}>{t.text}</span>
                  {!done[i] && (
                    <button type="button" onClick={() => setHints((h) => ({ ...h, [i]: !h[i] }))} className="shrink-0 text-ink-3 hover:text-amber-ink" title="Show the commands" aria-label="Hint">
                      <Lightbulb size={14} />
                    </button>
                  )}
                </div>
                {hints[i] && !done[i] && <pre className="mt-2 ml-7 overflow-x-auto rounded-[6px] bg-plate px-3 py-2 font-mono text-[12px] leading-[1.5] text-plate-ink">{t.hint}</pre>}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2 border-t border-hair bg-sunk/40 px-3 py-2.5">
            <Button variant="ghost" onClick={reset}>
              <RotateCcw size={13} /> Reset
            </Button>
            <Button variant="ghost" onClick={() => setHints(Object.fromEntries(lab.tasks.map((_, i) => [i, true])))}>
              <Eye size={13} /> Show all hints
            </Button>
          </div>
        </div>
      </div>

      {complete && (
        <div className="page-in mt-4 flex flex-wrap items-center gap-4 rounded-[10px] border border-emerald/50 bg-emerald-wash px-5 py-4">
          <Trophy size={22} className="text-emerald" />
          <div className="flex-1 text-[14.5px] text-ink">
            <span className="font-semibold text-emerald">Lab complete.</span> All {lab.tasks.length} tasks done in about {mins} minute{mins === 1 ? "" : "s"}. On the exam, check your work with show commands before you leave a lab: you cannot come back.
          </div>
          {labs.indexOf(lab) < labs.length - 1 && (
            <Button variant="primary" onClick={() => go("drill/lab", { lab: labs[labs.indexOf(lab) + 1].id })}>
              Next lab →
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

export function ConfigLab({ labId }: { labId?: string }) {
  const results = useApp((s) => s.results);
  const lab = labs.find((l) => l.id === labId) ?? labs[0];
  const byDomain = [...new Set(labs.map((l) => l.domain))].sort();

  return (
    <DrillFrame mode="lab">
      <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav className="card self-start overflow-hidden" aria-label="Labs">
          <div className="flex items-center gap-2 border-b border-hair px-4 py-2.5 text-[13px] font-semibold">
            <SquareTerminal size={14} className="text-teal-ink" /> Labs
          </div>
          {byDomain.map((d) => (
            <div key={d} className="py-1">
              <div className="px-4 pt-1.5 pb-1 font-mono text-[11px] text-ink-3">Domain {d}</div>
              <ul>
                {labs
                  .filter((l) => l.domain === d)
                  .map((l) => {
                    const r = results[l.id];
                    return (
                      <li key={l.id} style={domainStyle(l.domain)}>
                        <button
                          type="button"
                          onClick={() => go("drill/lab", { lab: l.id })}
                          className={`flex w-full items-start gap-2.5 border-l-2 px-3.5 py-1.5 text-left text-[13px] leading-snug transition-colors ${l.id === lab.id ? "dc-border dc-wash text-ink" : "border-transparent text-ink-2 hover:bg-sunk/60"}`}
                        >
                          <span className={`mt-[5px] h-2 w-2 shrink-0 rounded-full ${r ? "bg-emerald" : "bg-hair-strong"}`} title={r ? "Completed" : "Not completed"} />
                          <span>{l.title}</span>
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>
        <LabRun key={lab.id} lab={lab} />
      </div>
      <KeyLegend
        keys={[
          [<K>Tab</K>, "expand abbreviations"],
          [<><K>↑</K><K>↓</K></>, "command history"],
          [<K>?</K>, "commands in this mode"],
          [<><K>Ctrl</K><K>Z</K></>, "end"],
        ]}
      />
    </DrillFrame>
  );
}

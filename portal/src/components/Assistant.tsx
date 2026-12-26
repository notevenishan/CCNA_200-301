import { useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, Calculator, Check, KeyRound, Settings2, Sparkles, Square, Trash2, X } from "lucide-react";
import { parseMarkdown } from "../content/parse";
import { contextFor, retrieve, tokenize, type Hit } from "../lib/assistant/retrieve";
import { runTools, type ToolResult } from "../lib/assistant/tools";
import { DEFAULTS, loadSettings, saveSettings, streamChat, SYSTEM_PROMPT, type ChatTurn, type LlmSettings, type Provider } from "../lib/assistant/llm";
import { isCorrect, resultId, type PaperQ } from "../data/practicePapers";
import { recordResult } from "../lib/store";
import { sectionHref } from "../lib/route";
import { shuffle } from "../lib/util";
import { Blocks, CodeBlock, Ticked } from "./Markdown";
import { DomainTag, Kbd } from "./ui";

type Msg =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; query: string; hits: Hit[]; tool: ToolResult | null; text?: string; streaming?: boolean; error?: string; quiz?: PaperQ | null };

const SUGGESTIONS = [
  "What is the AD of OSPF vs a static route?",
  "10.20.37.200/21",
  "BPDU guard vs root guard",
  "Quiz me on OSPF",
  "Why would an SVI stay down?",
  "EUI-64 for 0050.56ab.cdef with 2001:db8:1:2::/64",
  "Open the NAT lab",
  "Which prompt component stops secrets leaking?",
];

let nextId = 1;

function sectionLabel(id: string) {
  const m = id.match(/^d(\d)-(\d)-(\d+)$/);
  if (m) return `§${m[2]}.${m[3]}`;
  if (id.startsWith("cram-")) return "cram sheet";
  if (id.startsWith("bridge-")) return "v1.1 bridge";
  return id.replace(/^d\d-/, "§");
}

function linkCitations(md: string) {
  return md.replace(/\[((?:d\d|cram|bridge)-[a-z0-9-]+)\]/gi, (_, id: string) => `[${sectionLabel(id)}](${sectionHref(id)})`);
}

async function pickQuestion(topic: string, avoid: Set<number>): Promise<PaperQ | null> {
  const { bank } = await import("../data/papers");
  const pool = bank.filter((q) => q.type !== "dnd" && !avoid.has(q.id));
  if (!topic) return shuffle(pool)[0] ?? null;
  const want = new Set(tokenize(topic));
  const sections = new Map(retrieve(topic, 8).map((h, i) => [h.chunk.sectionId, 8 - i]));
  const scored = pool
    .map((q) => {
      const text = `${q.prompt.map((p) => p.spans.map((s) => s.text).join("")).join(" ")} ${q.exhibit ?? ""} ${(q.options ?? []).map((o) => o.text).join(" ")}`;
      const toks = tokenize(text);
      const overlap = toks.filter((t) => want.has(t)).length;
      return { q, s: overlap * 2 + (sections.get(q.sectionId) ?? 0) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  return shuffle(scored.slice(0, 6))[0]?.q ?? null;
}

function QuizCard({ q, onAnother }: { q: PaperQ; onAnother: () => void }) {
  const need = (q.options ?? []).filter((o) => o.correct).length;
  const [choice, setChoice] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const ok = isCorrect(q, { choice });
  const toggle = (k: number) => {
    if (done) return;
    if (need === 1) {
      setChoice([k]);
      setDone(true);
      recordResult(resultId(q), q.domain, isCorrect(q, { choice: [k] }));
    } else setChoice((c) => (c.includes(k) ? c.filter((x) => x !== k) : c.length < need ? [...c, k] : c));
  };
  return (
    <div className="mt-2 overflow-hidden rounded-[10px] border border-hair bg-panel">
      <div className="flex items-center gap-2 border-b border-hair px-3 py-2 text-[12px] text-ink-3">
        <DomainTag n={q.domain} />
        <span className="font-mono">{need > 1 ? `Choose ${need}` : "Choose one"}</span>
        <span className="ml-auto font-mono">Q{q.id}</span>
      </div>
      <div className="px-3 py-3">
        <div className="ui space-y-2 text-[14px] leading-relaxed text-ink">
          {q.prompt.map((p, i) => (
            <p key={i}>
              {p.spans.map((s, j) =>
                s.code ? (
                  <code key={j} className="inl">
                    {s.text}
                  </code>
                ) : (
                  <span key={j}>{s.text}</span>
                ),
              )}
            </p>
          ))}
        </div>
        {q.exhibit && <CodeBlock code={q.exhibit} lang={q.exhibitLang ?? "ios"} caption="Exhibit" />}
        <ol className="mt-3 space-y-1.5">
          {(q.options ?? []).map((o, k) => {
            const sel = choice.includes(k);
            const state = done ? (o.correct ? "right" : sel ? "wrong" : "dim") : sel ? "sel" : "idle";
            return (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => toggle(k)}
                  disabled={done}
                  className={`flex w-full items-start gap-2.5 rounded-[7px] border px-3 py-2 text-left text-[13.5px] leading-snug transition-colors ${
                    state === "right" ? "border-emerald bg-emerald-wash" : state === "wrong" ? "border-danger bg-danger-wash" : state === "sel" ? "border-teal bg-teal-wash" : state === "dim" ? "border-hair opacity-55" : "border-hair hover:border-teal"
                  }`}
                >
                  <span className="mt-[1px] font-mono text-[11.5px] text-ink-3">{state === "right" ? "✓" : state === "wrong" ? "✗" : String.fromCharCode(65 + k)}</span>
                  {o.code ? <code className="font-mono text-[12.5px] whitespace-pre-wrap">{o.text}</code> : <span>{o.text}</span>}
                </button>
              </li>
            );
          })}
        </ol>
        {!done && need > 1 && (
          <button type="button" disabled={choice.length !== need} onClick={() => (setDone(true), recordResult(resultId(q), q.domain, ok))} className="btn btn-primary mt-3">
            Check
          </button>
        )}
        {done && (
          <div className={`ui page-in mt-3 rounded-[7px] px-3 py-2 text-[13.5px] leading-relaxed ${ok ? "bg-emerald-wash" : "bg-danger-wash"}`}>
            <div className={`font-medium ${ok ? "text-emerald" : "text-danger"}`}>{ok ? "Correct" : "Not quite"}</div>
            <p className="mt-0.5 text-ink-2">
              <Ticked text={q.explain} />
            </p>
            <div className="mt-2 flex gap-3 font-mono text-[12px]">
              <a href={sectionHref(q.sectionId)} className="text-teal-ink hover:underline">
                Review topic →
              </a>
              <button type="button" onClick={onAnother} className="text-teal-ink hover:underline">
                Another question →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolResult }) {
  if (tool.kind === "navigate")
    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {tool.actions.map((a) => (
          <a key={a.to} href={a.to} className="btn btn-secondary">
            {a.label} →
          </a>
        ))}
      </div>
    );
  if (tool.kind === "quiz") return null;
  return (
    <div className="mt-2 overflow-hidden rounded-[10px] border border-hair bg-panel">
      <div className="flex items-center gap-2 border-b border-hair px-3 py-2 text-[12px] text-ink-3">
        <Calculator size={13} className="text-teal-ink" /> {tool.kind === "subnet" ? "Subnet calculator" : "EUI-64 calculator"}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-3 py-2.5 text-[13px]">
        {tool.rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-3">{k}</dt>
            <dd className="font-mono text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t border-hair px-3 py-2 text-[12.5px] leading-relaxed text-ink-2">{tool.note}</p>
    </div>
  );
}

function Sources({ hits }: { hits: Hit[] }) {
  const seen = new Set<string>();
  const list = hits.filter((h) => !seen.has(h.chunk.sectionId) && seen.add(h.chunk.sectionId)).slice(0, 4);
  if (!list.length) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11.5px]">
      <span className="text-ink-3">Sources</span>
      {list.map((h) => (
        <a key={h.chunk.sectionId} href={sectionHref(h.chunk.sectionId)} className="rounded-full border border-hair px-2 py-0.5 font-mono text-ink-2 hover:border-teal hover:text-ink">
          {h.chunk.where.length > 44 ? h.chunk.where.slice(0, 42) + "…" : h.chunk.where}
        </a>
      ))}
    </div>
  );
}

function OfflineAnswer({ m }: { m: Extract<Msg, { role: "assistant" }> }) {
  const pattern = m.hits.find((h) => h.chunk.kind === "pattern");
  const top = m.hits[0];
  const words = tokenize(m.query).length;
  const showPattern = pattern && top && pattern.score >= top.score * 0.75 && (pattern.coverage === 1 || (words >= 3 && pattern.coverage >= 0.66));
  const compare = /\b(vs\.?|versus|difference|differences|compare|comparison|differ)\b/i.test(m.query);
  const notes = m.hits
    .filter((h) => h.chunk.kind !== "pattern")
    .slice(0, 2)
    .map((h) => (compare && h.chunk.table ? { ...h, chunk: { ...h.chunk, blocks: [h.chunk.table] } } : h))
    .filter((h, i, all) => !(compare && i > 0 && h.chunk.table && h.chunk.table === all[0].chunk.table));
  if (!m.hits.length)
    return (
      <p className="text-[13.5px] leading-relaxed text-ink-2">
        I couldn't find that in the notes. Try different keywords (for example a protocol name or a command), or connect an AI model in settings for open-ended questions.
      </p>
    );
  return (
    <div className="space-y-2">
      {showPattern && (
        <div className="rounded-[10px] border border-teal/40 bg-teal-wash px-3 py-2.5">
          <div className="font-mono text-[11.5px] text-teal-ink">Quick answer · exam pattern</div>
          <div className="mt-1 text-[13px] text-ink-2">{pattern.chunk.title}</div>
          <div className="mt-0.5 text-[14px] font-medium text-ink">
            <Ticked text={pattern.chunk.text.split(" → ").slice(1).join(" → ")} />
          </div>
        </div>
      )}
      {notes.map((h) => (
        <div key={h.chunk.id} className="overflow-hidden rounded-[10px] border border-hair bg-panel">
          <a href={sectionHref(h.chunk.sectionId)} className="flex items-center gap-2 border-b border-hair px-3 py-1.5 text-[12px] text-ink-3 hover:text-teal-ink">
            <BookOpen size={12} />
            <span className="truncate">{h.chunk.where}</span>
            <span className="ml-auto shrink-0">open →</span>
          </a>
          <div className="ui max-h-[300px] overflow-y-auto px-3 pb-2 text-[13px] leading-relaxed text-ink-2 [&_figure]:my-2 [&_table]:text-[12px]">
            {h.chunk.blocks.length ? <Blocks blocks={h.chunk.blocks} compact /> : <p className="my-1.5">{h.chunk.text}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

function Settings({ value, onSave, onClose }: { value: LlmSettings; onSave: (s: LlmSettings) => void; onClose: () => void }) {
  const [s, setS] = useState(value);
  const setProvider = (p: Provider) => setS((x) => ({ ...x, provider: p, ...(p !== "offline" && x.provider !== p ? DEFAULTS[p] : {}) }));
  const field = "h-9 w-full rounded-[6px] border border-hair bg-sunk px-2.5 font-mono text-[12.5px] text-ink outline-none focus:border-teal";
  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-[13px]">
      <div>
        <div className="font-semibold text-ink">Answer engine</div>
        <div className="mt-2 grid gap-1.5">
          {(
            [
              ["offline", "Notes only (offline)", "Answers come straight from the study notes, plus the built-in calculators and quizzes. Nothing leaves your browser."],
              ["openai", "OpenAI-compatible API", "OpenAI, Azure OpenAI, an internal gateway, or a local model (Ollama at http://localhost:11434/v1)."],
              ["anthropic", "Anthropic API", "Claude models, called directly from your browser."],
            ] as [Provider, string, string][]
          ).map(([p, label, note]) => (
            <label key={p} className={`flex cursor-pointer gap-2.5 rounded-[8px] border px-3 py-2 ${s.provider === p ? "border-teal bg-teal-wash" : "border-hair"}`}>
              <input type="radio" name="provider" checked={s.provider === p} onChange={() => setProvider(p)} className="mt-1 accent-[var(--teal)]" />
              <span>
                <span className="block font-medium text-ink">{label}</span>
                <span className="block text-[12px] leading-snug text-ink-3">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
      {s.provider !== "offline" && (
        <>
          <label className="block">
            <span className="text-ink-2">Base URL</span>
            <input className={field} value={s.baseUrl} onChange={(e) => setS({ ...s, baseUrl: e.target.value })} spellCheck={false} />
          </label>
          <label className="block">
            <span className="text-ink-2">Model</span>
            <input className={field} value={s.model} onChange={(e) => setS({ ...s, model: e.target.value })} spellCheck={false} />
          </label>
          <label className="block">
            <span className="text-ink-2">API key</span>
            <input className={field} type="password" value={s.apiKey} onChange={(e) => setS({ ...s, apiKey: e.target.value })} placeholder={s.provider === "openai" ? "sk-… (blank for local models)" : "sk-ant-…"} autoComplete="off" />
          </label>
          <label className="flex items-center gap-2 text-ink-2">
            <input type="checkbox" checked={s.remember} onChange={(e) => setS({ ...s, remember: e.target.checked })} className="accent-[var(--teal)]" />
            Remember the key on this device
          </label>
          <p className="flex gap-2 rounded-[8px] border border-amber/40 bg-amber-wash px-3 py-2 text-[12px] leading-snug text-ink-2">
            <KeyRound size={14} className="mt-0.5 shrink-0 text-amber-ink" />
            The key is stored only in this browser ({s.remember ? "localStorage" : "this tab's sessionStorage"}) and sent only to the URL above. Use a key with a spending limit, and never paste device secrets into questions.
          </p>
        </>
      )}
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => onSave(s)}>
          Save
        </button>
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export function Assistant({ open, onOpen, onClose }: { open: boolean; onOpen: () => void; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [settings, setSettings] = useState<LlmSettings>(() => loadSettings());
  const [showSettings, setShowSettings] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const asked = useRef(new Set<number>());
  const busy = msgs.some((m) => m.role === "assistant" && m.streaming);
  const llm = settings.provider !== "offline" && (settings.apiKey || settings.provider === "openai");

  useEffect(() => {
    const o = () => onOpen();
    window.addEventListener("assistant:open", o);
    return () => window.removeEventListener("assistant:open", o);
  }, [onOpen]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => box.current?.focus());
  }, [open, showSettings]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);

  const patch = (id: number, p: Partial<Extract<Msg, { role: "assistant" }>>) => setMsgs((ms) => ms.map((m) => (m.id === id && m.role === "assistant" ? { ...m, ...p } : m)));

  const quiz = async (id: number, topic: string) => {
    const q = await pickQuestion(topic, asked.current);
    if (q) asked.current.add(q.id);
    patch(id, { quiz: q });
  };

  const ask = async (raw: string) => {
    const q = raw.trim();
    if (!q || busy) return;
    setInput("");
    const tool = runTools(q);
    const hits = tool?.kind === "quiz" ? retrieve(tool.topic || q, 6) : tool?.kind === "navigate" ? [] : retrieve(q, 6);
    const id = nextId++;
    const history = msgs;
    setMsgs((ms) => [...ms, { id: nextId++, role: "user", text: q }, { id, role: "assistant", query: q, hits, tool }]);

    if (tool?.kind === "quiz") return quiz(id, tool.topic);
    if (!llm || tool?.kind === "navigate") return;

    const turns: ChatTurn[] = history
      .slice(-8)
      .map((m): ChatTurn => (m.role === "user" ? { role: "user", content: m.text } : { role: "assistant", content: m.text ?? (m.tool && "summary" in m.tool ? m.tool.summary : m.hits.map((h) => h.chunk.text).join("\n").slice(0, 600)) }))
      .filter((t) => t.content);
    const content = `QUESTION:\n${q}\n\n${tool && "summary" in tool ? `TOOL RESULT:\n${tool.summary}\n${tool.note}\n\n` : ""}NOTES (excerpts from the study portal, cite by [id]):\n${contextFor(hits) || "(no matching notes)"}`;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    patch(id, { text: "", streaming: true });
    let acc = "";
    try {
      for await (const d of streamChat(settings, SYSTEM_PROMPT, [...turns, { role: "user", content }], ctl.signal)) {
        acc += d;
        patch(id, { text: acc });
      }
      patch(id, { streaming: false });
    } catch (e) {
      const msg = (e as Error).name === "AbortError" ? "Stopped." : `The AI request failed (${(e as Error).message}). Showing the answer from the notes instead.`;
      patch(id, { streaming: false, error: msg, text: acc || undefined });
    }
  };

  const mode = settings.provider === "offline" ? "notes only" : `${settings.provider === "anthropic" ? "Anthropic" : "OpenAI-compatible"} · ${settings.model}`;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={onOpen}
          className="fixed right-5 bottom-5 z-30 flex items-center gap-2 rounded-full border border-teal/50 bg-panel/95 px-4 py-2.5 font-mono text-[13px] text-ink shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)] backdrop-blur transition-colors hover:border-teal"
          aria-label="Open the assistant"
        >
          <Sparkles size={15} className="text-teal-ink" /> Ask Compass <Kbd>⌘J</Kbd>
        </button>
      )}
      {open && (
        <aside className="page-in fixed inset-0 z-40 flex flex-col border-hair-strong bg-paper sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(720px,calc(100vh-6rem))] sm:w-[460px] sm:rounded-[14px] sm:border sm:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]" aria-label="Assistant">
          <header className="flex items-center gap-2 border-b border-hair px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-[8px] border border-teal/40 text-teal-ink">
              <Sparkles size={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-medium text-ink">Compass assistant</span>
              <span className="block truncate font-mono text-[11px] text-ink-3">{mode}</span>
            </span>
            <button type="button" onClick={() => setShowSettings((v) => !v)} className={`grid h-8 w-8 place-items-center rounded-[6px] hover:bg-teal-wash ${showSettings ? "text-teal-ink" : "text-ink-3"}`} title="Settings" aria-label="Settings">
              <Settings2 size={16} />
            </button>
            <button type="button" onClick={() => (abort.current?.abort(), setMsgs([]))} className="grid h-8 w-8 place-items-center rounded-[6px] text-ink-3 hover:bg-teal-wash hover:text-ink" title="Clear the conversation" aria-label="Clear">
              <Trash2 size={15} />
            </button>
            <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-[6px] text-ink-3 hover:bg-teal-wash hover:text-ink" aria-label="Close">
              <X size={17} />
            </button>
          </header>

          {showSettings ? (
            <Settings
              value={settings}
              onClose={() => setShowSettings(false)}
              onSave={(s) => {
                saveSettings(s);
                setSettings(s);
                setShowSettings(false);
              }}
            />
          ) : (
            <>
              <div ref={list} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
                {!msgs.length && (
                  <div className="page-in">
                    <p className="text-[14px] leading-relaxed text-ink-2">
                      Ask anything about the CCNA v2.0 syllabus. I answer from the notes and cite the section, do subnet and EUI-64 maths, quiz you from the practice bank, and open any chapter, drill or lab.
                    </p>
                    {!llm && (
                      <button type="button" onClick={() => setShowSettings(true)} className="mt-2 font-mono text-[12px] text-teal-ink hover:underline">
                        Connect an AI model for open-ended explanations →
                      </button>
                    )}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {SUGGESTIONS.map((s) => (
                        <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border border-hair px-3 py-1 text-left text-[12.5px] text-ink-2 hover:border-teal hover:text-ink">
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {msgs.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-[12px] rounded-br-[4px] bg-teal-wash px-3 py-2 text-[14px] whitespace-pre-wrap text-ink ring-1 ring-teal/30">{m.text}</div>
                    </div>
                  ) : (
                    <div key={m.id} className="page-in">
                      {m.tool && <ToolCard tool={m.tool} />}
                      {m.tool?.kind === "quiz" &&
                        (m.quiz === undefined ? (
                          <p className="font-mono text-[12px] text-ink-3">Finding a question…</p>
                        ) : m.quiz ? (
                          <QuizCard key={m.quiz.id} q={m.quiz} onAnother={() => quiz(m.id, m.tool!.kind === "quiz" ? m.tool!.topic : "")} />
                        ) : (
                          <p className="text-[13.5px] text-ink-2">No practice question matches “{m.tool.topic}”. Try a protocol name, for example “quiz me on DHCP”.</p>
                        ))}
                      {m.tool?.kind !== "quiz" && m.tool?.kind !== "navigate" && (
                        <div className="mt-2">
                          {m.text !== undefined ? (
                            <div className="prose-manual text-[14px] leading-relaxed [&_figure]:my-3 [&_p]:my-2">
                              <Blocks blocks={parseMarkdown(linkCitations(m.text))} compact />
                              {m.streaming && <span className="inline-block h-4 w-1.5 animate-pulse bg-teal align-middle" />}
                            </div>
                          ) : (
                            !m.tool && <OfflineAnswer m={m} />
                          )}
                          {m.error && (
                            <>
                              <p className="mt-2 text-[12.5px] text-amber-ink">{m.error}</p>
                              {!m.text && <OfflineAnswer m={m} />}
                            </>
                          )}
                          {m.text !== undefined && !m.streaming && <Sources hits={m.hits} />}
                        </div>
                      )}
                      {m.tool?.kind === "navigate" && <p className="mt-1 text-[12px] text-ink-3">Tap to go there.</p>}
                    </div>
                  ),
                )}
              </div>
              <form
                className="border-t border-hair px-3 py-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(input);
                }}
              >
                <div className="flex items-end gap-2 rounded-[10px] border border-hair-strong bg-panel px-3 py-2 focus-within:border-teal">
                  <textarea
                    ref={box}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        ask(input);
                      }
                    }}
                    rows={1}
                    placeholder="Ask about OSPF, subnet 10.1.4.77/27, quiz me on ACLs…"
                    className="max-h-32 min-h-[24px] flex-1 resize-none bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3"
                    aria-label="Message"
                  />
                  {busy ? (
                    <button type="button" onClick={() => abort.current?.abort()} className="grid h-8 w-8 place-items-center rounded-[7px] bg-cta text-cta-ink" aria-label="Stop">
                      <Square size={12} />
                    </button>
                  ) : (
                    <button type="submit" disabled={!input.trim()} className="grid h-8 w-8 place-items-center rounded-[7px] bg-cta text-cta-ink disabled:opacity-40" aria-label="Send">
                      <ArrowUp size={15} />
                    </button>
                  )}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 px-1 text-[11px] text-ink-3">
                  {llm ? <Sparkles size={11} /> : <Check size={11} />}
                  {llm ? "AI answers are grounded in the notes; check them against the cited sections." : "Offline: answers come straight from the notes."}
                </div>
              </form>
            </>
          )}
        </aside>
      )}
    </>
  );
}

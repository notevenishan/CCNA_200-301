import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Flame, Timer } from "lucide-react";
import { recordResult, recordSubnet, useApp } from "../lib/store";
import { sectionHref } from "../lib/route";
import { pct } from "../lib/util";
import { compressIPv6, eui64, expandIPv6, intToIp, ipToInt, maskOf, parseIPv4, parsePrefix, prefixForHosts, subnetInfo, usableHosts, working } from "../lib/subnet";
import { DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, Meter } from "../components/ui";

type Kind = "network" | "broadcast" | "range" | "hosts" | "mask" | "valid" | "same" | "eui64";

const KINDS: { id: Kind; label: string }[] = [
  { id: "network", label: "Network" },
  { id: "broadcast", label: "Broadcast" },
  { id: "range", label: "Last host" },
  { id: "hosts", label: "Host count" },
  { id: "mask", label: "Mask for N hosts" },
  { id: "valid", label: "Valid host?" },
  { id: "same", label: "Same subnet?" },
  { id: "eui64", label: "IPv6 EUI-64" },
];

interface Question {
  kind: Kind;
  text: string;
  /** Free-text answer checker, or multiple-choice options. */
  check?: (s: string) => boolean;
  placeholder?: string;
  options?: string[];
  correct?: number;
  answer: string;
  why: string;
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function randomIp() {
  const base = pick([
    () => `10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`,
    () => `172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(1, 254)}`,
    () => `192.168.${rnd(0, 255)}.${rnd(1, 254)}`,
  ]);
  return base();
}
const randomPrefix = () => pick([16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 26, 27, 27, 28, 28, 29, 29, 30]);
const sameIp = (want: string) => (s: string) => {
  const n = parseIPv4(s);
  return n !== null && n === ipToInt(want);
};

function make(kind: Kind): Question {
  const ip = randomIp();
  const prefix = randomPrefix();
  const info = subnetInfo(ip, prefix);
  const cidr = `${ip}/${prefix}`;
  switch (kind) {
    case "network":
      return { kind, text: `What is the network (subnet) address of ${cidr}?`, check: sameIp(info.network), placeholder: "a.b.c.d", answer: info.network, why: working(info) };
    case "broadcast":
      return { kind, text: `What is the broadcast address of the subnet that ${ip} ${maskOf(prefix)} belongs to?`, check: sameIp(info.broadcast), placeholder: "a.b.c.d", answer: info.broadcast, why: working(info) };
    case "range":
      return { kind, text: `What is the last usable host address in the subnet of ${cidr}?`, check: sameIp(info.last), placeholder: "a.b.c.d", answer: info.last, why: working(info) };
    case "hosts": {
      const p = rnd(19, 30);
      return { kind, text: `How many usable host addresses does a /${p} (${maskOf(p)}) subnet provide?`, check: (s) => Number(s.replace(/[, ]/g, "")) === usableHosts(p), placeholder: "number", answer: usableHosts(p).toLocaleString(), why: `${32 - p} host bits: 2^${32 - p} = ${(2 ** (32 - p)).toLocaleString()} addresses, minus the network and broadcast addresses = ${usableHosts(p).toLocaleString()}.` };
    }
    case "mask": {
      const n = pick([rnd(3, 14), rnd(15, 62), rnd(63, 254), rnd(255, 2000)]);
      const p = prefixForHosts(n);
      return {
        kind,
        text: `A VLAN needs ${n} host addresses. Which mask provides enough hosts while wasting the fewest addresses?`,
        check: (s) => parsePrefix(s) === p,
        placeholder: "/26 or 255.255.255.192",
        answer: `/${p} (${maskOf(p)})`,
        why: `/${p + 1} gives only ${usableHosts(p + 1)} usable hosts, which is too few. /${p} gives ${usableHosts(p)} (2^${32 - p} − 2), the smallest subnet that fits ${n}.`,
      };
    }
    case "valid": {
      const p = rnd(25, 29);
      const s = subnetInfo(ip, p);
      const net = ipToInt(s.network);
      const block = 2 ** (32 - p);
      const candidates = [
        { a: s.network, ok: false },
        { a: s.broadcast, ok: false },
        { a: intToIp(net + block), ok: false },
        { a: intToIp(net + rnd(1, block - 2)), ok: true },
      ];
      const opts = [...candidates].sort(() => Math.random() - 0.5);
      return {
        kind,
        text: `Which address is a valid host address in ${s.network}/${p}?`,
        options: opts.map((c) => c.a),
        correct: opts.findIndex((c) => c.ok),
        answer: candidates[3].a,
        why: `${s.network}/${p} runs from ${s.network} (network) to ${s.broadcast} (broadcast); usable hosts are ${s.first} – ${s.last}. ${intToIp(net + block)} is the next subnet's network address.`,
      };
    }
    case "same": {
      const p = rnd(22, 29);
      const s = subnetInfo(ip, p);
      const block = 2 ** (32 - p);
      const sameSubnet = Math.random() < 0.5;
      const other = sameSubnet ? intToIp(ipToInt(s.network) + rnd(1, block - 2)) : intToIp(ipToInt(s.broadcast) + rnd(2, Math.min(block, 60)));
      const o = subnetInfo(other, p);
      return {
        kind,
        text: `PC1 is ${ip}/${p} and PC2 is ${other}/${p}. Can they reach each other without a router?`,
        options: ["Yes, same subnet", "No, different subnets"],
        correct: sameSubnet ? 0 : 1,
        answer: sameSubnet ? "Yes, same subnet" : "No, different subnets",
        why: `PC1 is in ${s.network}/${p} (${s.first} – ${s.last}); PC2 is in ${o.network}/${p}.`,
      };
    }
    case "eui64": {
      const mac = Array.from({ length: 6 }, (_, i) => (i === 0 ? (rnd(0, 63) * 4).toString(16) : rnd(0, 255).toString(16)).padStart(2, "0"));
      const prefix64 = `2001:db8:${rnd(1, 0xfff).toString(16)}:${rnd(1, 0xff).toString(16)}::/64`;
      const r = eui64(mac, prefix64);
      const dotted = `${mac[0]}${mac[1]}.${mac[2]}${mac[3]}.${mac[4]}${mac[5]}`;
      return {
        kind,
        text: `Interface Gi0/0 has MAC ${dotted} and is configured with "ipv6 address ${prefix64} eui-64". What is its full IPv6 address?`,
        check: (s) => {
          const g = expandIPv6(s);
          return !!g && compressIPv6(g) === r.address;
        },
        placeholder: "2001:db8:…",
        answer: r.address,
        why: r.steps,
      };
    }
  }
}

export function SubnetTrainer() {
  const stats = useApp((s) => s.subnet);
  const best = useApp((s) => s.subnetBest);
  const [kinds, setKinds] = useState<Kind[]>(KINDS.map((k) => k.id));
  const [q, setQ] = useState<Question>(() => make(pick(KINDS).id));
  const [input, setInput] = useState("");
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<null | boolean>(null);
  const [streak, setStreak] = useState(0);
  const [started, setStarted] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (result !== null) return;
    const t = setInterval(() => setElapsed(Date.now() - started), 200);
    return () => clearInterval(t);
  }, [started, result]);

  useEffect(() => {
    field.current?.focus();
  }, [q]);

  const next = () => {
    setQ(make(pick(kinds.length ? kinds : KINDS.map((k) => k.id))));
    setInput("");
    setChoice(null);
    setResult(null);
    setStarted(Date.now());
    setElapsed(0);
  };

  const submit = (opt?: number) => {
    if (result !== null) return;
    const ok = q.options ? opt === q.correct : !!q.check?.(input);
    if (!q.options && !input.trim()) return;
    if (q.options) setChoice(opt ?? null);
    setResult(ok);
    setElapsed(Date.now() - started);
    const s = ok ? streak + 1 : 0;
    setStreak(s);
    recordSubnet(q.kind, ok, s);
    recordResult(`sn-${q.kind}`, 1, ok);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("[data-modal-open]")) return;
      if (e.key === "Enter" && result !== null) {
        e.preventDefault();
        next();
      } else if (q.options && result === null && /^[1-4]$/.test(e.key) && Number(e.key) <= q.options.length) {
        e.preventDefault();
        submit(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const totals = useMemo(() => {
    const all = Object.values(stats);
    const c = all.reduce((a, x) => a + x.c, 0);
    const w = all.reduce((a, x) => a + x.w, 0);
    return { c, n: c + w };
  }, [stats]);

  const toggle = (k: Kind) => setKinds((ks) => (ks.includes(k) ? (ks.length > 1 ? ks.filter((x) => x !== k) : ks) : [...ks, k]));
  const secs = (elapsed / 1000).toFixed(1);

  return (
    <DrillFrame
      mode="subnet"
      controls={
        <div className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => {
            const on = kinds.includes(k.id);
            const st = stats[k.id];
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => toggle(k.id)}
                aria-pressed={on}
                className={`rounded-full border px-3 py-1 font-mono text-[12px] transition-colors ${on ? "border-teal/60 bg-teal-wash text-ink" : "border-hair text-ink-3 hover:text-ink"}`}
              >
                {k.label}
                {st && <span className="ml-1.5 text-ink-3">{pct(st.c / (st.c + st.w))}</span>}
              </button>
            );
          })}
        </div>
      }
    >
      <div style={domainStyle(1)}>
        <div className="mb-3 grid grid-cols-3 gap-3 text-[13px]">
          {[
            [<Flame size={14} key="f" />, "Streak", `${streak}`, `best ${best}`],
            [<Timer size={14} key="t" />, "This question", `${secs}s`, Number(secs) <= 30 ? "on pace" : "aim for under 30 s"],
            [<span key="a" className="font-mono text-[12px]">%</span>, "Accuracy", totals.n ? pct(totals.c / totals.n) : "–", `${totals.n} answered`],
          ].map(([icon, label, value, sub], i) => (
            <div key={i} className="card px-4 py-3">
              <div className="flex items-center gap-1.5 text-ink-3">
                {icon} {label}
              </div>
              <div className="display mt-1 text-[28px] text-ink">{value}</div>
              <div className="font-mono text-[11.5px] text-ink-3">{sub}</div>
            </div>
          ))}
        </div>

        <article className="card overflow-hidden">
          <div className="dc-bg h-1" />
          <div className="px-7 pt-6 pb-7">
            <div className="font-mono text-[12.5px] text-ink-3">{KINDS.find((k) => k.id === q.kind)?.label}</div>
            <p className="mt-3 font-display text-[24px] leading-snug font-medium text-ink">{q.text}</p>

            {q.options ? (
              <ol className="mt-6 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, i) => {
                  const state = result === null ? "idle" : i === q.correct ? "right" : i === choice ? "wrong" : "dim";
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => submit(i)}
                        disabled={result !== null}
                        className={`flex w-full items-center gap-3 rounded-[8px] border px-4 py-3 text-left font-mono text-[15px] transition-colors ${
                          state === "right" ? "border-emerald bg-emerald-wash" : state === "wrong" ? "border-danger bg-danger-wash" : state === "dim" ? "border-hair opacity-55" : "border-hair hover:border-teal hover:bg-teal-wash/40"
                        }`}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sunk text-[12px] text-ink-2">{i + 1}</span>
                        {o}
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <form
                className="mt-6 flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (result === null) submit();
                }}
              >
                <input
                  ref={field}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={result !== null}
                  placeholder={q.placeholder}
                  spellCheck={false}
                  autoComplete="off"
                  className={`h-12 min-w-0 flex-1 rounded-[8px] border bg-sunk px-4 font-mono text-[17px] text-ink outline-none placeholder:text-ink-3 focus:border-teal ${
                    result === null ? "border-hair-strong" : result ? "border-emerald" : "border-danger"
                  }`}
                  aria-label="Your answer"
                />
                {result === null && (
                  <Button variant="primary" onClick={() => submit()} disabled={!input.trim()}>
                    Check <K>↵</K>
                  </Button>
                )}
              </form>
            )}

            {result !== null && (
              <div className={`ui page-in mt-5 rounded-[8px] px-4 py-3 text-[14.5px] leading-relaxed ${result ? "bg-emerald-wash" : "bg-danger-wash"}`}>
                <div className={`font-medium ${result ? "text-emerald" : "text-danger"}`}>
                  {result ? `Correct in ${secs}s` : "Not quite"} · answer: <span className="font-mono">{q.answer}</span>
                </div>
                <p className="mt-1 text-ink-2">{q.why}</p>
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-hair bg-sunk/40 px-5 py-3">
            <a href={sectionHref(q.kind === "eui64" ? "d1-1-4" : "d1-1-3")} className="font-mono text-[12px] text-ink-3 hover:text-teal-ink">
              Review the method →
            </a>
            <Button variant={result !== null ? "primary" : "ghost"} onClick={next}>
              {result !== null ? "Next question" : "Skip"} <ArrowRight size={14} />
            </Button>
          </div>
        </article>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          {KINDS.map((k) => {
            const st = stats[k.id];
            const n = st ? st.c + st.w : 0;
            return (
              <div key={k.id} className="text-[12.5px]">
                <div className="flex justify-between text-ink-2">
                  <span>{k.label}</span>
                  <span className="font-mono text-ink-3">{n ? `${st!.c}/${n}` : "–"}</span>
                </div>
                <Meter value={n ? st!.c / n : 0} className="mt-1 h-1" />
              </div>
            );
          })}
        </div>

        <KeyLegend
          keys={[
            [<K>↵</K>, "check / next"],
            [<><K>1</K>–<K>4</K></>, "choose an option"],
          ]}
        />
      </div>
    </DrillFrame>
  );
}

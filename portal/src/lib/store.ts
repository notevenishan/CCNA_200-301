import { useSyncExternalStore } from "react";

export interface DrillResult {
  d: number;
  c: number;
  w: number;
  last: 0 | 1;
  at: number;
}

export interface SubnetStat {
  c: number;
  w: number;
}

export interface AppState {
  v?: number;
  theme: "light" | "dark";
  drawer: boolean;
  sections: Record<string, boolean>;
  results: Record<string, DrillResult>;
  roadmap: Record<string, boolean>;
  exhibitTimer: "auto" | "manual";
  /** Subnetting trainer: right/wrong per question kind, plus the best streak. */
  subnet: Record<string, SubnetStat>;
  subnetBest: number;
}

/** Distinct from the 200-901 portal's key: both sites are served from the same Pages origin. */
export const STORAGE_KEY = "ccna301.compass.v1";

const defaults: AppState = {
  v: 1,
  theme: "dark",
  drawer: true,
  sections: {},
  results: {},
  roadmap: {},
  exhibitTimer: "auto",
  subnet: {},
  subnetBest: 0,
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function update(fn: (s: AppState) => Partial<AppState>) {
  state = { ...state, ...fn(state) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: keep the in-memory state
  }
  listeners.forEach((l) => l());
}

export function useApp<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
  );
}

export function toggleSection(id: string) {
  update((s) => ({ sections: { ...s.sections, [id]: !s.sections[id] } }));
}

export function setSections(ids: string[], value: boolean) {
  update((s) => {
    const next = { ...s.sections };
    ids.forEach((id) => (next[id] = value));
    return { sections: next };
  });
}

export function recordResult(id: string, domain: number, ok: boolean) {
  update((s) => {
    const prev = s.results[id] ?? { d: domain, c: 0, w: 0, last: 0, at: 0 };
    return {
      results: {
        ...s.results,
        [id]: { d: domain, c: prev.c + (ok ? 1 : 0), w: prev.w + (ok ? 0 : 1), last: ok ? 1 : 0, at: Date.now() },
      },
    };
  });
}

export function recordSubnet(kind: string, ok: boolean, streak: number) {
  update((s) => {
    const prev = s.subnet[kind] ?? { c: 0, w: 0 };
    return {
      subnet: { ...s.subnet, [kind]: { c: prev.c + (ok ? 1 : 0), w: prev.w + (ok ? 0 : 1) } },
      subnetBest: Math.max(s.subnetBest, streak),
    };
  });
}

export function resetResults(prefix?: string) {
  update((s) => {
    if (!prefix) return { results: {} };
    const next: Record<string, DrillResult> = {};
    for (const [k, v] of Object.entries(s.results)) if (!k.startsWith(prefix)) next[k] = v;
    return { results: next };
  });
}

export function setTheme(theme: AppState["theme"]) {
  document.documentElement.dataset.theme = theme;
  update(() => ({ theme }));
}

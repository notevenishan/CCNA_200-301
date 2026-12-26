export type Provider = "offline" | "openai" | "anthropic";

export interface LlmSettings {
  provider: Provider;
  baseUrl: string;
  model: string;
  apiKey: string;
  /** Keep the key in localStorage; otherwise it lives in sessionStorage and is gone when the tab closes. */
  remember: boolean;
}

const KEY = "ccna301.assistant.v1";
const SECRET = "ccna301.assistant.key";

export const DEFAULTS: Record<Exclude<Provider, "offline">, { baseUrl: string; model: string }> = {
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  anthropic: { baseUrl: "https://api.anthropic.com/v1", model: "claude-sonnet-4-5" },
};

export function loadSettings(): LlmSettings {
  let s: Partial<LlmSettings> = {};
  try {
    s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    // ignore a corrupt entry
  }
  const apiKey = localStorage.getItem(SECRET) ?? sessionStorage.getItem(SECRET) ?? "";
  return { provider: s.provider ?? "offline", baseUrl: s.baseUrl ?? DEFAULTS.openai.baseUrl, model: s.model ?? DEFAULTS.openai.model, apiKey, remember: s.remember ?? false };
}

export function saveSettings(s: LlmSettings) {
  localStorage.setItem(KEY, JSON.stringify({ provider: s.provider, baseUrl: s.baseUrl, model: s.model, remember: s.remember }));
  localStorage.removeItem(SECRET);
  sessionStorage.removeItem(SECRET);
  if (s.apiKey) (s.remember ? localStorage : sessionStorage).setItem(SECRET, s.apiKey);
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export const SYSTEM_PROMPT = `You are Compass, a friendly, precise tutor for the Cisco CCNA 200-301 v2.0 exam (first test date 3 February 2027; v1.1 is testable until 2 February 2027).

Rules:
- Ground every answer in the NOTES excerpts provided with each question. Cite the section ids you used in square brackets, for example [d2-2-5]. Only cite ids that appear in the excerpts.
- If the notes do not cover the question, say so briefly, then answer from general Cisco IOS / IOS XE knowledge and label that part "Beyond the notes".
- Be concise: lead with the direct answer, then the why. Use short bullet lists, tables for comparisons, and \`\`\`ios code blocks for commands and show output.
- When showing configuration, use current IOS XE syntax and include the verification show command.
- When a TOOL RESULT is provided (subnet maths, EUI-64), trust it and explain the working.
- Never ask the user for passwords, keys or real configurations; if they paste secrets, remind them to mask them (data classification).
- Stay on networking and CCNA study. Politely decline unrelated requests.`;

async function* sse(res: Response): AsyncGenerator<string> {
  const reader = res.body!.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      const t = line.trim();
      if (t.startsWith("data:")) yield t.slice(5).trim();
    }
  }
}

/** Streams the model's reply as text deltas. Throws with a readable message on HTTP errors. */
export async function* streamChat(s: LlmSettings, system: string, turns: ChatTurn[], signal: AbortSignal): AsyncGenerator<string> {
  if (s.provider === "anthropic") {
    const res = await fetch(`${s.baseUrl.replace(/\/$/, "")}/messages`, {
      method: "POST",
      signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": s.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({ model: s.model, max_tokens: 1400, system, messages: turns, stream: true, temperature: 0.2 }),
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${(await res.text()).slice(0, 300)}`);
    for await (const d of sse(res)) {
      try {
        const j = JSON.parse(d);
        if (j.type === "content_block_delta" && j.delta?.text) yield j.delta.text;
      } catch {
        // keep-alive or partial line
      }
    }
    return;
  }
  const res = await fetch(`${s.baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json", ...(s.apiKey ? { authorization: `Bearer ${s.apiKey}` } : {}) },
    body: JSON.stringify({ model: s.model, stream: true, temperature: 0.2, messages: [{ role: "system", content: system }, ...turns] }),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${(await res.text()).slice(0, 300)}`);
  for await (const d of sse(res)) {
    if (d === "[DONE]") return;
    try {
      const delta = JSON.parse(d).choices?.[0]?.delta?.content;
      if (delta) yield delta;
    } catch {
      // keep-alive or partial line
    }
  }
}

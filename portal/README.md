# Compass: CCNA (200-301 v2.0) study portal

Made by Ishan Kataria.

An interactive study portal for CCNA 200-301, written to the v2.0 blueprint (first test date 3 February 2027) with a bridge page for v1.1 sitters. The chapters are built at compile time from the Markdown notes in the parent folder. Edit a `.md` file and the dev server reloads with the new content. It is the sister site of the [CCNA Automation (200-901) portal](https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-901/) and shares its design.

## Run it

Node.js is not installed system-wide on this machine. A portable copy lives in `../.tools/node` (git-ignored).

```bash
cd portal
export PATH="$PWD/../.tools/node/bin:$PATH"   # skip if you have Node 22+ installed
npm install                                    # first time only
npm run dev                                    # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with live reload when the notes change |
| `npm run build` | Content audit, then typecheck, then a static build in `dist/` (open over any static server) |
| `npm run deploy` | Builds, then publishes `dist/` to the `gh-pages` branch of `origin` |
| `npm run audit:content` | Re-parses the notes and fails if any heading, code block, table row or list item is missing, if an official objective or a required table is missing, if any drill, lab or question links to a section that does not exist, or if any answer key is malformed. Also runs the lab self-test |
| `npm run test:labs` | Replays every config-lab hint through the IOS simulator and fails if a task is left unticked |

## What is in it

- **Chapters**: five domains, one section per official v2.0 objective, with readiness tracking weighted by exam percentage, plus a v1.1 bridge page and a last-day cram sheet.
- **Config lab** (`src/lib/ios.ts`, `src/data/labs.ts`): a simulated IOS XE CLI with user/privileged/config modes and sub-modes, IOS-style abbreviations and Tab expansion, interface ranges, `do`, `?`, invalid-input carets, a live running-config, and generated `show running-config`, `show ip interface brief`, `show vlan brief`, `show interfaces trunk` and `show etherchannel summary`. Sixteen labs tick tasks off as the config takes shape.
- **Subnetting trainer** (`src/lib/subnet.ts`): unlimited generated questions (network, broadcast, last host, host count, mask for N hosts, valid host, same subnet, EUI-64) with block-size working, streaks and per-kind accuracy.
- **Drills**: flash cards from every *Exam patterns* row, fill-in-the-blank IOS snippets, drag-and-drop sets built from the tables in the notes, and exhibit-first troubleshooting questions.
- **Practice papers** (`src/data/papers/`): original questions authored with the helpers in `build.ts`, each with an explanation and a link to its notes section. Practice by domain, a 60-question mock weighted 25/25/20/20/10 against a 75-minute clock, and a retry list.
- **Assistant** (`src/components/Assistant.tsx`, `src/lib/assistant/`): press `⌘J`. Offline it retrieves answers from the notes (BM25 over sections, table rows, exam patterns and traps), runs a subnet and EUI-64 calculator, quizzes you from the practice bank and navigates to chapters, drills and labs. Optionally connect an OpenAI-compatible or Anthropic model in its settings: the retrieved notes are sent as context and the reply cites sections. The API key stays in the browser.

## How content flows

- `src/content/parse.ts` lexes each Markdown file with `marked` into a typed block and inline tree. Any token type it doesn't recognise fails the build, so nothing is silently dropped.
- `vite.config.ts` exposes that tree as `virtual:study-data`, and the practice-bank counts as `virtual:papers-meta`.
- Derived from the notes automatically: reader sections and checkboxes, flash cards, the quick-reference drawer (subnets, AD, ports, syslog), the `Cmd+K` index (every table row), the drag-and-drop sets (tables found by their header row), the assistant's index and the study plan.
- Written by hand, each item pointing at the notes section it tests: `src/data/fillBlanks.ts`, `src/data/exhibits.ts`, `src/data/labs.ts`, `src/data/papers/d1.ts` … `d5.ts`.

## Keyboard

| Keys | Where | Action |
| --- | --- | --- |
| `Cmd/Ctrl+K` or `/` | anywhere | Instant lookup: masks, AD, ports, syslog levels, any table row |
| `Cmd/Ctrl+J` | anywhere | Open the assistant |
| `\` | anywhere | Toggle the quick reference drawer |
| `J` / `K` | reader, drills | Next / previous section, card, exercise or set |
| `X` | reader | Toggle the current section as mastered |
| `Space` | drills | Reveal, check, submit or next |
| `1`–`9` | drills | Choose an option, place a token, or drop the selected chip |
| `Enter` | subnetting trainer | Check / next |
| `Tab`, `↑` / `↓`, `?` | config lab | Expand abbreviations, command history, help |

Progress (sections, drill, lab and practice-paper history, subnetting stats, roadmap ticks, theme) is stored in `localStorage` under `ccna301.compass.v1`, separate from the 200-901 portal. Assistant settings use `ccna301.assistant.v1`.

# AgentForge — Trust-Aware Multi-Agent System for Automated Web App Generation

[![OpenVerse '26](https://img.shields.io/badge/OpenVerse_'26-Round_2_Finalist-6366f1)](https://github.com/Rajsurya-r/AgentForge-OpenVerse-Round2)
[![Round 1 Score](https://img.shields.io/badge/Round_1_Score-82%2F100-10b981)](#about-team)
[![Offline Prototype](https://img.shields.io/badge/Runtime-Offline_%C2%B7_Zero_API_Key-22d3ee)](#live-demo)
[![Tests](https://img.shields.io/badge/Tests-56%2F56_Pass_(100%25)-10b981)](#evaluation--test-results)

> **Team:** AgentForge SASTRA · **Leader:** Rajsurya Rajavijayan (R. Raj Surya) · SASTRA University, Thanjavur  
> **One-line pitch:** Type one plain-English prompt, watch **6 specialized agents** plan, retrieve components via **GraphRAG**, generate a working web app, verify **syntax, security, and UX** with **bounded auto-repair**, score trust (`0–100`), and gate unsafe output behind a **Human Review Queue** below `0.85` confidence.

---

## Live Demo & Deliverables

- **Live Prototype (GitHub Pages):** https://rajsurya-r.github.io/AgentForge-OpenVerse-Round2/
- **GitHub Repository:** https://github.com/Rajsurya-r/AgentForge-OpenVerse-Round2
- **3-Minute Demo Video (2:56 MP4, Google Drive):** https://drive.google.com/file/d/150plHzH1A5gfZTWatkqzs3OsYbx0u0kn/view?usp=drivesdk
- **Presentation Deck (10 Slides):** [PPTX](presentation/AgentForge-OpenVerse-Round2.pptx) ([Drive](https://docs.google.com/presentation/d/1i3gUwizp2fe9_oXm5D2AMZptkSSg1TM9/edit?usp=drivesdk&ouid=102233809591026602873&rtpof=true&sd=true)) · [PDF](presentation/AgentForge-OpenVerse-Round2.pdf) ([Drive](https://drive.google.com/file/d/19DItXzJKn7Q4U56gXYsg908HPcJ6kL1f/view?usp=drivesdk))
- **Deliverables Folder (Google Drive):** https://drive.google.com/drive/folders/1co0MMv93I56BC2-ql1ekHClithSz2wdY

Runs **100% client-side** in plain HTML, CSS, and JavaScript — no backend, no API key, no external CDN calls, works both online and offline (even opened directly via `index.html`).

---

## Key Features

1. **Prompt Composer + Custom Keyword Parser** — 4 one-click flagship prompts (**Bakery**, **Clinic Booking**, **Developer Portfolio**, **Expense Tracker**) plus custom prompt parsing that detects app domain (13 domains), color palette (8 WCAG AA themes), brand name, and features in real time.
2. **Live 6-Agent Pipeline Animation** — `Planner → GraphRAG Retriever → Generator → Verifier 1 (Syntax) → Verifier 2 (Security) → Verifier 3 (UX) → Trust Gate → Ship`. Every agent card reports status, latency (ms), output summary, and tool calls.
3. **Interactive GraphRAG Knowledge Graph (SVG)** — **26 typed nodes** (Domains, Core Components, Interaction Modules, Patterns, Guardrails) and **53 directed edges**. 2-hop BFS traversal lights up retrieved nodes and dependency edges with an interactive node inspector.
4. **Real Working Generated Apps** — Single-file offline HTML5/CSS/JS apps rendered in a sandboxed `<iframe>` (`sandbox="allow-scripts allow-forms allow-modals"`):
   - Forms validate, buttons work, carts adjust quantity & compute totals, appointments prevent double-booking, portfolio filters & opens modal case studies, expense tracker updates inline SVG charts & exports safe CSV.
   - View modes (`Live Preview`, `Generated Code`, `Split View`), viewport switcher (`Desktop`, `Tablet`, `Mobile`), syntax highlighting, `Copy Code`, `Open Preview`, and `Download HTML`.
5. **Three-Pass Verification & Bounded Auto-Repair (max 3 retries)**
   - **Pass 1 — Syntax (30%):** Doctype, required landmarks, stack-based balanced HTML tag checker, duplicate IDs, and real inline JS parsing via `new Function()`.
   - **Pass 2 — Security (35%):** Inline DOM `on*` handlers, external `<script src>` / `<iframe>`, `document.write`, `eval` / `new Function`, `javascript:` URIs, `innerHTML` escaping check, raw HTML sinks, network requests, meta refresh, timer strings, remote resources, strict CSP.
   - **Pass 3 — UX & Accessibility (25%):** Mobile viewport, `<html lang>`, explicit `<label>` / `aria-label` on form controls, `alt` text on images, **WCAG 2.1 relative-luminance contrast check (`>= 4.5:1`)**, `<h1>`, responsive `@media` queries.
   - Controlled **defect injection toggle** (`inline XSS`, `missing label`, `unbalanced tag`, `low contrast`, `multi-defect`) lets judges watch auto-repair fix issues in bounded retries inside the trace log.
6. **Trust Score (`0–100`) & Human Review Queue** — Animated radial gauge, weighted breakdown bars, confidence score (`0.00–1.00`). Scores `< 85` (or any unresolved critical issue) block auto-shipping and open the **Human Review Queue** with **Approve & Ship** and **Reject & Return to Generator**.
7. **Timestamped Agent Trace Log** — Filter by agent/stage and click **Export Trace JSON**.
8. **12-Prompt Evaluation Dashboard** — Runs 12 diverse real-world prompts end-to-end with progress bar, KPI cards, inline SVG Trust Score & Agent Latency charts, sortable table, and live **Security & Trust Gate Self-Test**.
9. **Architecture, Tech Stack, Roadmap & Accessibility** — Full system SVG diagram, 4-phase roadmap, keyboard shortcuts (`Ctrl+Enter` to run, `Esc` to close), ARIA labels, skip link, and responsive desktop + mobile layout.

---

## Architecture

```
User Prompt
    │
    ▼
[1. Planner] ──► [2. GraphRAG Retriever (26 nodes · 53 edges, 2-hop BFS)]
                         │
                         ▼
                  [3. Generator] ◄───────────────┐
                         │                       │
         ┌───────────────┼───────────────┐       │
         ▼               ▼               ▼       │ Auto-Repair
  [4. Verifier 1] [5. Verifier 2] [6. Verifier 3]│ Loop (max 3)
   Syntax (30%)   Security (35%)   UX/A11y (25%) │
         └───────────────┼───────────────┘───────┘
                         ▼
                [Trust Gate ≥ 85?]
                 ├── Yes ──► AUTO-SHIP (Iframe + Code + Download)
                 └── No  ──► HUMAN REVIEW QUEUE (Approve / Reject)
```

---

## Evaluation & Test Results

Run the zero-dependency automated suite locally:

```bash
node tests/run-tests.js
```

Latest verified run, 29 Dec 2026 (saved in [`tests/eval-results.json`](tests/eval-results.json)):

| Metric | Measured Result |
|---|---|
| Automated Unit & Integration Tests | **56 / 56 passed (100%)** |
| 12-Prompt Evaluation Pass Rate | **12 / 12 passed (100%)** |
| Average Trust Score (12 Prompts) | **100 / 100** |
| Average End-to-End Pipeline Latency | **1.3 ms** (in-process deterministic JS) |
| Seeded Multi-Defect Test (XSS + Ext Script + Missing Label) | **62 → 100** in **1 / 3 retry** (**3 fixes applied**) |
| Simulated Low-Confidence Trigger | **74 / 100 (`0.74`) → `HUMAN_REVIEW`** |
| Desktop & Mobile Horizontal Overflow Check | `overflow: false` (1440px & mobile) |

Coverage includes: prompt parsing (4 flagship + custom + vague), GraphRAG retrieval & edge integrity, generation & offline purity + JS syntax parsing for all 4 examples, seeded XSS/external-script/dangerous-sink/label/tag/contrast/JS-syntax detection, bounded auto-repair, exact threshold boundary (`84` vs `85`), unresolved critical policy cap, Human Review Queue trigger, syntax highlighter escaping, and full 12-prompt suite.

---

## Trust Gate Evidence

- The trust panel lists all 31 rules, what failed, the matching text where available, what auto-repair fixed, and what is not checked.
- Copy, download and open-preview stay locked until the gate or a reviewer releases the build. Approval needs a written reason and is blocked while critical issues remain. The preview and code stay visible for review.
- Nine unsafe samples in `tests/run-tests.js` must be held for review.

## Known Limits

- The agents are rule-based JavaScript. No AI model is called.
- Apps are built from templates. GraphRAG retrieval is shown and counts toward the grounding score, but it does not yet choose what the templates contain.
- Verification uses pattern checks, so obfuscated code can get past it. A 100 score means the listed rules passed, not that the app is proven safe.
- The 12 evaluation prompts were written for these templates.

---

## Production Roadmap

- **Phase 1 (Done — Round 2):** Offline browser prototype with 6-agent pipeline, SVG GraphRAG, 3-pass verifier, auto-repair, trust gate, and 12-prompt evals.
- **Phase 2 (Q1 2027):** Migrate orchestration to **LangGraph** + persistent **Neo4j** GraphRAG component index with AST embeddings.
- **Phase 3 (Q2 2027):** Full-stack generation (**FastAPI** + **Next.js / TypeScript**), TypeScript compile pass, **Docker Compose** sandboxes, and **WebSocket** live traces.
- **Phase 4 (Q3 2027):** Tamil & English voice prompts for local shop owners, payment integration templates, one-click deployment, and verified template marketplace.

---

## About Team & Honest AI-Assisted Development Note

- **Team:** AgentForge SASTRA (Solo Team)
- **Lead:** Rajsurya Rajavijayan (R. Raj Surya) — Final-year B.Tech Artificial Intelligence & Data Science, SASTRA University, Thanjavur
- **Round 1 Score:** 82 / 100 (Selected / Finalist)

**Honest AI-Assisted Development Note:** This Round 2 prototype was built using AI-assisted development (Antigravity / Gemini). Rajsurya Rajavijayan designed the trust-first architecture, 6-agent specifications, verification rules, trust-gate thresholds, evaluation scenarios, and testing workflow, and iterated on the prototype. We do not claim the code was hand-written from scratch without AI tooling; every technical claim is backed by runnable automated tests and transparent artifacts.

## Benchmark Before / After (Round 3 prep)

| Check | Before | After |
|---|---|---|
| Unit tests | 35/35 | 56/56 |
| Evaluation | 12/12 | 12/12 |
| Security rules | SEC01-SEC09 | SEC01-SEC17 |
| UX rules | UX01-UX07 | UX01-UX08 |
| Evidence rules | not listed | 31/31 listed |
| Vague prompt | guessed template | clarification card |
| Held export | could export | locked until approve |
| Approve | one click | reason 10+ chars, no criticals |

Deck note: if deck numbers differ (tests/rules), this README and live Evidence panel are the source of truth: 56 tests, 31 rules, 12/12 eval.

## Demo / Q&A Notes

1. Bakery example -> AUTO-SHIPPED, Evidence 31/31, Mobile preview, Download HTML.
2. Type asdfgh -> clarification card, pick Bakery.
3. Low-confidence on -> HELD 74/100, exports locked, short reason blocked, valid reason approves.
4. Q: Is an LLM called? A: No, deterministic templates; GraphRAG shown/grounding, does not choose contents.
5. Q: Can patterns be bypassed? A: Yes, obfuscation is a known limit; 100 means listed rules passed.

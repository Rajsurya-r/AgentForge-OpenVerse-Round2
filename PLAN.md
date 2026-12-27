# AgentForge — OpenVerse '26 Round 2 Prototype Plan
Team: AgentForge SASTRA | Leader: Rajsurya Rajavijayan | Round 1 score: 82, SELECTED/FINALIST
Deadline safe target: 28 Dec 2026, 9:00 p.m. IST (Rounds tab shows 29 Dec 11:59 p.m.; finish early)

## Winning idea in one line
Trust-Aware Multi-Agent System for Automated Web App Generation: type one prompt, watch 6 agents plan, retrieve, generate, verify 3 times, score trust, and ship a live working web app preview — with human review when confidence is low.

## Why judges will score it high
- Working prototype, not slides only: live generated app preview in browser
- Visible agent trace: every agent step, tool call, retry, decision shown
- Trust layer: 3-pass verification (syntax, security, UX), trust score 0-100, policy gate blocks unsafe code
- GraphRAG-style retrieval: local knowledge graph of components/patterns, retrieved nodes highlighted
- Bounded retries with error feedback: failed check -> repair loop, max 3, then human review queue
- Evaluation dashboard: pass rate, latency per agent, trust score distribution, test results
- No API key, no backend, runs offline: plain HTML/CSS/JS, GitHub Pages live link

## Prototype screens
1. Hero + prompt box + 4 example prompts (bakery site, clinic booking, portfolio, expense tracker)
2. Live agent pipeline: Planner -> Retriever (GraphRAG) -> Generator -> Verifier x3 -> Trust Gate -> Ship
3. Generated app live preview (iframe) + generated code viewer with copy/download
4. Trust report: scores per pass, issues found/fixed, confidence, human-review decision
5. Knowledge graph visualisation (canvas/SVG nodes lighting up during retrieval)
6. Evaluation panel: run 12 test prompts, show pass/fail, avg trust, avg time
7. Architecture section + tech stack + roadmap

## Deliverables for CampusCode Round 2 form
- Project title, description, problem statement, tech stack, track/category, notes for judges (in SUBMISSION-TEXT.md)
- GitHub repo public + GitHub Pages live link
- Presentation: 10 slides PPTX + PDF
- Demo video 3 minutes (script in pack; generated narration video + user can re-record)
- Final ZIP in folder

## Honest framing
Built with AI-assisted development (Antigravity/Gemini). User designed architecture, specified agents, tested and iterated. Do not claim hand-coded from scratch.

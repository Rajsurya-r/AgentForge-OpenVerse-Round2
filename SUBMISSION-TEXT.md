# CampusCode Round 2 submission text — copy paste

Project title: AgentForge: Trust-Aware Multi-Agent System for Automated Web App Generation

Description: AgentForge turns one plain-English prompt into a working web app using six specialised agents — Planner, GraphRAG Retriever, Generator, and three independent Verifiers — supervised by a Trust Gate. Every generated app passes syntax, security and UX verification with bounded repair retries; low-confidence output goes to human review instead of shipping silently. The live prototype shows the full agent trace, retrieved knowledge-graph nodes, generated code, a trust score out of 100, and an evaluation dashboard over 12 test prompts. It runs fully in the browser with no API key.

Problem statement: Small businesses, students and startups need web apps but cannot afford developers or long timelines. AI app generators are fast but error-prone and insecure, with no way to know if output is trustworthy. AgentForge solves the trust problem: multi-agent generation plus three-pass verification, transparent traces, and human review below 0.85 confidence.

Tech stack: HTML, CSS, JavaScript, LangGraph-style agent pipeline design, GraphRAG knowledge graph, deterministic verification engine, GitHub Pages. Production roadmap: LangGraph, Neo4j, FastAPI, Next.js, Docker, WebSockets.

Track / Category: AI Agents / Agentic AI / Automation (choose closest option in form)

Notes for judges: Round 1 score 82. Prototype is fully working offline, no API key needed — open live link, click any example prompt, watch agents build and verify the app, then run the evaluation panel. Built with AI-assisted development; architecture, agent design, verification rules and testing by Rajsurya Rajavijayan, solo team AgentForge SASTRA.

---

## Final Links

- **Live Prototype (GitHub Pages — pending push):** https://rajsurya-r.github.io/AgentForge-OpenVerse-Round2/
- **GitHub Repository (pending creation/push):** https://github.com/Rajsurya-r/AgentForge-OpenVerse-Round2
- **Demo Video (2:56 MP4, Google Drive — Anyone with link Viewer):** https://drive.google.com/file/d/150plHzH1A5gfZTWatkqzs3OsYbx0u0kn/view?usp=drivesdk
- **Presentation PPTX (10 Slides, Google Drive):** https://docs.google.com/presentation/d/1i3gUwizp2fe9_oXm5D2AMZptkSSg1TM9/edit?usp=drivesdk&ouid=102233809591026602873&rtpof=true&sd=true
- **Presentation PDF (10 Slides, Google Drive):** https://drive.google.com/file/d/19DItXzJKn7Q4U56gXYsg908HPcJ6kL1f/view?usp=drivesdk
- **Google Drive Deliverables Folder:** https://drive.google.com/drive/folders/1co0MMv93I56BC2-ql1ekHClithSz2wdY
- **Final Package ZIP:** `FINAL-AgentForge-OpenVerse-Round2.zip`
- **Verified Test Results:** 35/35 unit tests passed (100%) | 12/12 evaluation prompts passed (100%) | Avg Trust: 100/100 | Avg Latency: 1.3 ms | Seeded multi-defect repair: 62 → 100 in 1/3 retry (3 fixes) | Low-confidence gate: 74/100 → `HUMAN_REVIEW`


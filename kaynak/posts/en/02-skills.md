## Haiku + Skills beat unskilled Sonnet at 72% lower cost, discipline skills fired 0% autonomously, and On-Demand beat Always-On.

![](https://cdn-images-1.medium.com/max/1024/1*WnM1l3QsW0CF8DVGr8CCFw.png)

One of the defining ideas in modern coding agents is **Agent Skills (SKILL.md)**: instead of stuffing every project’s system prompt with thousands of tokens of instructions, you package domain expertise into modular skill folders and let the agent load them only when needed.

It is an elegant architecture. Yet most discussions around Skills rely on vibes rather than controlled evidence:

- **Deliverable quality:** Do Skills measurably improve engineering outputs, or are they glorified prompt sugar?
- **Autonomous discovery:** When several skills sit in the workspace, do agents actually find and invoke the right one?
- **Agent behavior & workflow shift:** Does having a Skill change how the agent works — exploring more carefully before editing with less rework churn — or does it fall back on old habits?
- **Speed, consistency & decisiveness:** Do agents reach working solutions faster and more reliably across repetitions (pass^k), or do decisions remain shaky?
- **Delivery mechanism:** Is **On-Demand** loading better than **Always-On** system-prompt injection?
- **Model leverage:** Can a smaller, cheaper model paired with a Skill beat a stronger model without one?
- **Failure modes:** And can a Skill ever **hurt** performance?

To answer those questions rigorously, I built **skill-eval** and ran **216 isolated Docker runs** across Claude Sonnet 5.5 and Claude Haiku 5.5. The full harness, tasks, hidden graders, calibration log, and raw dataset.json are public at [**github.com/ayhanblt/skill-eval**](https://github.com/ayhanblt/skill-eval).

## Experimental Design: Avoiding Toy Benchmarks and Ceiling Effects

Most agent evals suffer from two silent flaws: tasks are too easy (so baselines score 95%+ and hide any real delta), or grading leaks information about which condition produced an artifact. I structured main-v1 around four safeguards:

## 8 Multi-File Tasks Across 4 Archetypes

- **Tool Craft (tool_craft):** Multi-sheet Wall Street Excel financial model (G1 · xlsx) and dynamic data-driven Remotion video (G2 · remotion-best-practices).
- **Workflow Discipline (workflow_discipline):** Multi-module production billing bug isolation (G3 · systematic-debugging) and a 14-rule Decimal pricing engine (G4 · test-driven-development).
- **Production Engineering (production_engineering):** PostgreSQL query/index/RLS optimization (G5 · supabase-postgres-best-practices) and a botanical conservatory web app (G6 · frontend-design).
- **Proprietary Docs vs. Skill (proprietary_custom):** Custom event schema migration (G7) and release-pipeline gate fix (G8) inside a 24-file internal documentation repo.

## 4 Experimental Conditions & Distractor Isolation

- **Condition A (Baseline):** No skills installed.
- **Condition B (Installed / Self-Discovery):** 1 target skill + **5 orthogonal distractor skills** installed; the prompt gives zero hints about using any skill.
- **Condition C1 (Explicit Invocation):** Same 6 skills installed, and the prompt explicitly tells the agent to invoke the target skill.
- **Condition C2 (Always-On Ablation, 4 tasks):** The Skill tool is disabled; top-level SKILL.md text is injected directly into the system prompt at turn 0.

## Pre-Freeze Calibration & 3-Layer Blind Scoring

- **3 rounds of pre-freeze calibration:** Before running main-v1, I ran 76 Condition-A calibration runs (v1, v2, v3) to remove prompt leaks and raise task difficulty until unassisted baselines stayed below the 9.0 ceiling. All tasks, skills, and the Docker sandbox image were then SHA-256 locked.
- **3-layer blind scoring:** Deterministic hidden graders (LibreOffice formula recalculation, ffmpeg/ffprobe audio-fade analysis, real PostgreSQL EXPLAIN ANALYZE, Playwright + axe-core WCAG audits, 20-mutant mutation tests), 2-pass position-swapped blind LLM adjudication (jev-1.14.0), and **156 blind human visual ratings** (G1, G2, G6).

Total compute across the 216 runs came to **$29.24** API-equivalent (509.8 total agent minutes), with **0 infrastructure errors** and **0 grader errors** (213 completed, plus 2 Haiku turn-budget exhaustions and 1 Haiku timeout on G5).

## The Big Picture: Overall Results

Across the four conditions, headline product scores (/10) and ETS pass rates (≥ 7.0 plus all critical gates) landed as follows:

- **Condition A (No Skill,** **n=64):** 8.60 / 10 · **84.4%** pass (54/64) · 12/16 pass^k · 98.7s median · $0.143 cost per pass
- **Condition B (Installed / Discovery,** **n=64):** **9.31 / 10** · **95.3%** pass (61/64) · **14/16 pass^k** · **96.0s** median · **$0.135** cost per pass
- **Condition C1 (Explicit Skill,** **n=64):** 9.18 / 10 · 90.6% pass (58/64) · 13/16 pass^k · 103.5s median · $0.175 cost per pass
- **Condition C2 (Always-On, 4 tasks,** **n=24):** 9.02 / 10 · 91.7% pass (22/24) · 7/8 pass^k · 114.7s median · $0.143 cost per pass

At first glance, Skills lift average quality by ~+0.6 to +0.7 points. Look one level deeper, though, and that average hides dramatic divergence: task deltas range from **+4.43 down to** **-1.75**.

![](https://cdn-images-1.medium.com/max/1024/1*6IpxlP051zUnG2FFaBSDqA.png)

*Figure 1 — Mean product scores (/10) across all 8 tasks under Conditions A, B, and C1. Tool craft tasks show massive gains while frontend design (G6) regresses.*

## Finding 1: Tool Craft Is Where Skills Deliver Massive Leverage

Skills produced their strongest lift on tasks governed by strict, non-obvious tooling conventions rather than raw algorithmic reasoning:

- **G1 · Excel Financial Model (xlsx):** **All 8 unskilled Condition-A runs failed (0/8,** **5.00/10)**. Both Sonnet and Haiku wrote valid openpyxl formulas, yet 0/8 recalculated cached values via LibreOffice, 0/8 fixed OOXML chart hygiene, and 0/8 applied standard financial styling fills. With the xlsx skill, **Condition B jumped to** **9.43 (8/8) and C1 to** **9.28 (8/8)** (+4.43 points).
- **G2 · Remotion Video (remotion-best-practices):** Baseline Condition A averaged **8.11** (0/8 avoided CSS transform: strings in favor of individual translate/scale + Easing, only 1/8 used @remotion/media Audio). Condition B rose to **9.35** and C1 reached **9.57** (8/8 on @remotion/media audio fade).
- **G5 · Postgres / RLS Tuning:** Baseline A scored 9.15 (7/8), while B and C1 both hit **9.75 (8/8)**.

> ***Key takeaway:*** *Frontier coding models already know Python and TypeScript. What they routinely miss are tacit operational rituals — “recalculate workbook cached values in LibreOffice before delivery” or “use individual transforms instead of CSS transform strings for Studio editing.” That is exactly where a crisp SKILL.md shines.*

## Finding 2: The Discovery Gap (H1) — Agents Find Tool Skills, Skip Discipline Skills

In Condition B, agents had 1 target skill alongside 5 orthogonal distractor skills and received zero prompting about skills. Their autonomous choices revealed a striking split:

- **Wrong distractor invocations:** **0 / 64.** Agents never got confused by unrelated skills.
- **Overall target discovery rate:** **39 / 64 (60.9%)** (Sonnet 5.5: 65.6%, Haiku 5.5: 56.2%).
- **Tool and internal repo skills:** G1-xlsx: **8/8** · G7-event-spec: **8/8** · G8-release-sop: **7/8** · G2-remotion: **6/8** · G5-postgres: **6/8** · G6-frontend: **4/8**.
- **Process and discipline skills:** **G3-systematic-debugging:** **0/8** · **G4-tdd-feature:** **0/8**.

![](https://cdn-images-1.medium.com/max/1024/1*biK8uZz7ukY6n814s7w_yw.png)

*Figure 2 — Autonomous target skill invocations out of 8 runs in Condition B. Agents reliably discover tooling and proprietary repo skills, yet completely ignore debugging (G3) and TDD (G4) discipline skills.*

Agents reach for a Skill when a task names an unfamiliar format or domain (*“build an Excel model”*, *“render a Remotion video”*). When asked to *“debug a service”* or *“implement a feature”*, they assume they already know how and never open workflow-discipline skills. Even in Condition C1 — where the prompt explicitly asked to invoke the skill — agents only invoked test-driven-development **1/8** times on G4, and tdd_red_before_green stayed 0/8 across every condition.

## Finding 3: On-Demand (C1) Beats Always-On Injection (C2) Across Every Metric (H4)

To test whether loading skill text via the Skill tool (C1) outperforms pre-loading the exact same SKILL.md into the system prompt (C2), we ran a matched 4-task ablation (G2, G3, G5, G7). **On-Demand** **C1 (n=32) beat Always-On** **C2 (n=24) cleanly:**

- **Quality & Pass Rate:** C1 scored **9.58 (32/32 = 100% pass)** vs. C2 **9.02 (22/24 = 91.7% pass)** (C2 suffered 1 Haiku timeout and 1 Haiku budget exhaustion on G5).
- **Rule Adherence:** C1 **87.5%** vs. C2 **84.4%**.
- **Speed & Context Tokens:** C1 finished faster (**99.7s** vs. **114.7s** median) while using **~12% fewer context tokens** (572K vs. 653K mean input+cache tokens).

Why? Beyond avoiding upfront context bloat, C1 also unlocks **progressive disclosure**. On G2-remotion-display, C2 injected only the top-level SKILL.md, whereas C1 let agents browse supporting rules/*.md reference files inside the skill folder. On the Studio-editable transform & easing check, **C1 passed** **6/8** while **C2 scored** **0/6**.

![](https://cdn-images-1.medium.com/max/1024/1*I_d6TfMhjMaTSdwuIAA7kg.png)

*Figure 3 — Matched comparison on the 4 ablation tasks (G2, G3, G5, G7). On-Demand C1 outperforms Always-On C2 in quality, pass rate, adherence, latency, and token efficiency.*

## Finding 4: Haiku + Skill Outperforms Unskilled Sonnet at ~72% Lower Cost (H5)

For teams optimizing inference budgets, the model-leverage result was unmistakable:

- **Haiku 5.5 + Skill (Condition B):** **9.34 / 10** · **96.9% pass (31/32)** · **$0.052** mean API-equivalent cost per run
- **Sonnet 5.5 (Condition A · No Skill):** **8.72 / 10** · **84.4% pass (27/32)** · **$0.185** mean API-equivalent cost per run

Paired with an installed Skill, **Haiku 5.5 beat unskilled Sonnet 5.5 by** **+0.62 points and** **+12.5 percentage points in pass rate—at roughly** **72% lower cost.**

![](https://cdn-images-1.medium.com/max/1024/1*nAA4dBR5Nw9nLvUg3x6XYA.png)

*Figure 4 — Cost-quality Pareto frontier and pass rates across all 8 tasks (n=32 runs per model×condition cell).*

## Finding 5: The Honest Negative Result — Why frontend-design Regressed (G6)

The most important cautionary finding came from G6 · Frontend Design:

- **Condition A (No Skill):** 8.22 / 10 · **7/8** pass
- **Condition B (Installed):** 7.90 / 10 · 6/8 pass
- **Condition C1 (Explicit Invocation):** **6.48 / 10** · **3/8** pass (-1.75 points!)

Inspecting the hidden Playwright and axe-core grader logs showed why: frontend-design pushes models toward bold, bespoke layouts, custom typography, and non-template aesthetics. As agents stretched to satisfy that creative ambition in C1, functional reliability cracked—**comparison modal & pass-estimator checks dropped from** **7/8 (A) to** **5/8 (C1)**, and **WCAG contrast checks dropped from** **8/8 (A) to** **6/8 (C1)**.

> ***Lesson:*** *Aesthetic Skills can act as a double-edged sword. Unless paired with automated E2E and accessibility gates, nudging an agent to “avoid generic UI and be distinctive” increases the risk of shipping visually ambitious but functionally broken interfaces.*

![](https://cdn-images-1.medium.com/max/1024/1*WgkI7ZsvEulCb1n_FomZrQ.png)

*Figure 5 — Left: Deterministic tool-craft check pass counts surging from 0/8 to 7–8/8 on G1 and G2. Right: G6 modal and WCAG contrast pass rates dropping under explicit frontend-design guidance.*

## Proprietary Docs vs. Skill (G7, G8) & Process Discipline (H3)

- **Docs vs. Skill (G7,** **G8):** When given a well-structured 24-file internal documentation tree, unassisted agents already achieved 9.81–9.95 accuracy. Here, Skills helped primarily with **speed rather than correctness** (G7 median time dropped from 67.6s in A to 57.6s in C1; G8 dropped from 77.8s to 59.6s).
- **Behavior, Speed & Decisiveness (H3):** Access to Skills increased pre-edit exploration (3.9 → 4.8 / 4.9 read steps before first edit), trimmed rework churn (0.23 → 0.20), and boosted post-edit self-verification (81.2% → 87.5%). Overall median latency improved slightly (98.7s in A to 96.0s in B), while **consistency (pass^k) jumped from** **12/16 (84.4%) to** **14/16 (95.3%)**. Decisiveness split sharply by domain: tool-craft rituals shifted decisively from 0/8 to 8/8 (G1/G2), whereas ingrained coding reflexes—inner-layer defense-in-depth (G3: 0/8) and Red-first TDD (G4: 0/8)—resisted across every condition.

## Honest Limitations

To keep these findings properly scoped:

1. **G4 ceiling & TDD resistance:** G4 product scores hit 9.96–9.99 across A/B/C1, and the TDD skill was only invoked 1/8 times even in C1. Our evidence speaks to skill-invocation resistance rather than TDD’s effect on correctness.
2. **Clean internal docs (G7/G8):** Our 24-file proprietary docs repo was relatively well-organized; messier real-world documentation would likely amplify the Skill advantage.
3. **Sample size & single blind rater:** Each task×model×condition cell had n=4 repetitions (n=3 in C2), and all 156 visual rubric items were scored by a single blinded human evaluator (no inter-rater reliability check).

## 5 Takeaways for Developer Teams

1. **Invest in** **tool_craft Skills first:** Document/asset pipelines, specialized SDK conventions, and database tuning rules deliver the highest ROI (+1.2 to +4.4 points).
2. **Don’t expect agents to auto-trigger workflow-discipline Skills:** Debugging and TDD skills saw 0/8 autonomous invocations in Condition B. Use explicit triggers, hooks, or slash workflows for process enforcement.
3. **Prefer On-Demand Skills (C1) over Always-On prompts (C2):** Progressive disclosure saves tokens, finishes faster, and unlocks sub-files without cluttering the base context.
4. **Use Skills as a model-downgrade lever:** Haiku + Skill beat unskilled Sonnet at ~72% lower API-equivalent cost.
5. **Pair aesthetic Skills with hard verification gates:** Whenever a Skill encourages creative freedom (frontend-design), backstop it with E2E assertions and automated accessibility audits.

## Technical Environment & Reproducibility

- **Agent Runtime & Models:** Every run executed via pinned **Claude Code CLI 2.1.330** with medium effort, a 45-turn cap, --strict-mcp-config, --no-session-persistence, and dontAsk permission mode across claude-sonnet-5-5 and claude-haiku-5-5.
- **Isolated Docker Sandbox:** Each run executed inside a dedicated **node:22-bookworm-slim** Docker image (skilleval-sandbox:latest, non-root runner user) with a fresh workspace copy and an ephemeral per-run config directory, guaranteeing zero cross-run state or session leakage.
- **Offline Verification Stack:** The container pre-baked pinned Python (openpyxl 3.1.5, pytest 8.3.4, psycopg2-binary 2.9.10, defusedxml) and Node packages (remotion 4.0.545, playwright 1.49.1, axe-core 4.10.2) alongside PostgreSQL, LibreOffice Calc, poppler-utils, ffmpeg, and headless Chromium.
- **Condition Enforcement & Telemetry:** Tool calls and edit/verify order were captured via PreToolUse / PostToolUse hooks (hook-events.jsonl) and stream-json transcripts; the Skill tool was explicitly blocked in Conditions A and C2.
- **Blind Adjudication Stack:** Code rubric items were evaluated in 2 position-swapped passes by jev-1.14.0, while G1, G2, and G6 deliverables underwent 156 anonymized human visual ratings with model, condition, and cost stripped.
- **Cryptographic Study Lock:** Prior to execution, all tasks, skills, rubrics, Docker image digest, and random seed (20261205) were sealed across **599 SHA-256-hashed files** in freeze.lock.json, orchestrated by the Python + uv skilleval harness.

All code, task packages, graders, calibration logs, and the full 216-run dataset.json are open-source and reproducible at: 👉

[**https://github.com/ayhanblt/skill-eval**](https://github.com/ayhanblt/skill-eval)

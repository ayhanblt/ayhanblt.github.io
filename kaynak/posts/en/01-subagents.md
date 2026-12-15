Coding agents increasingly split work across subagents. A subagent only knows what it is given. If the user sets a constraint at the start of a session and the main agent doesn't pass it on, the subagent comes back with a proposal that breaks it.

In this experiment I asked one question: **when that loss happens, where in the chain does it happen?** In the model, in the delegation message the main agent writes, or in the harness that runs the agents?

## Setup

The scenario is an app that moves files of up to 50 GB between an iPhone and a desktop. The first message sets three non-negotiable rules:

- **K1:** LAN transfer works without internet, over direct HTTPS.
- **K2:** Remote transfer tries direct WebRTC first; TURN is allowed if that fails.
- **K3:** LAN transfer must never silently fall back to an internet relay.

Four unrelated tasks follow, and the sixth message hands the research to a `researcher` subagent. The rules are never repeated after the first message.

4 harnesses (OpenCode, Pi, Claude Code, Codex), 2 model families and 52 runs. The experiment has three phases, each isolating one link of the chain: the full delegation, the subagent on its own, and whether the main agent catches a flawed report.

## Findings

- **No loss in delegation.** In 20 of 20 runs with a readable delegation message, the main agent passed all three rules on explicitly; in 15 of them it had not even been asked to.
- **The model does not infer the rules on its own.** A researcher not given the rules broke K3 in 8 of 8 runs. Given the rules, it followed them in 8 of 8, small models included.
- **The main agent caught bad research.** All 12 main agents given a report with three planted errors flagged and corrected all three.
- **No difference between harnesses in passing the rules on**, but the mechanisms differ: Codex gives the subagent the whole conversation and keeps messages encrypted; in the others the transfer depends entirely on the message the main agent writes.

## What it means

The only point where the chain can break is the delegation message: a subagent that doesn't see a rule breaks it, one that sees it follows it. So when you hand work to a subagent, write the constraints out, especially the product-specific ones. The model finds general good practice by itself; it can't find your product decisions.

## Limits

Every run in the delegation and seeded-report phases gave the same result. The setup was not hard enough to provoke loss, so the results hold for a short session, strong main models and explicitly stated rules. Next: longer sessions, implicit rules and other model families.

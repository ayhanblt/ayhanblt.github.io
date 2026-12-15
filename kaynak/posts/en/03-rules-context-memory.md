*An investigation into how AI coding agents manage information, across 5 models, 6 tasks, and 272 isolated runs.*

![](https://cdn-images-1.medium.com/max/1024/1*_udfPr8YbO2H4wSf56RxGA.png)

When developing software with AI, we sometimes find that an agent has forgotten a decision we agreed on just a few messages earlier. It may read the project’s rules and still implement something incorrectly, or revisit a problem we already solved in a previous session. Our first instinct is often to switch to a more powerful model. But is the model always the problem, or does the way we give it information matter just as much as model selection?

In the first installment of this research series, we examined subagent reliability. In the second, we investigated the impact of agent skills. This time, we’re looking directly at our everyday development habits: How should we write rule files? When should we split a long conversation? Does persistent memory actually help?

To move beyond personal experience, we designed an open-source study called [context-rules-memory-eval](https://github.com/ayhanblt/context-rules-memory-eval).

## The short answer: Six key findings

- **Rule architecture matters.** Layered, scoped rules achieved the highest average product score and success rate in the full experimental matrix.
- **Rule files can create overconfidence.** Codex agents performed less source exploration and achieved lower product scores when given concise rules. Self-verification alone did not guarantee success, either.
- **The impact of splitting a session depends on the model and task.** Starting a new session with a structured handoff reduced API-equivalent costs by 46.4%. Overall success remained unchanged, and quality declined for some models.
- **Fresh memory can offer a substantial advantage.** Across the full matrix, success increased from 6/16 without memory to 16/16 with fresh memory.
- **Noisy memory and incorrect memory are different problems.** A simulated accumulation of 40 sessions’ worth of memory performed unexpectedly well, whereas decisions that contradicted current code seriously misled some models.
- **A one-line verification policy can change agent behavior.** The stale-information trap rate fell from 40% to 15%. In another task, the rate of Git history verification increased from 37.5% to 87.5%.

## How we designed the study

We evaluated five models using Claude Code and Codex CLI: Claude Opus 5.5, Sonnet 5.5, Haiku 5.5, GPT-6.1 Sol, and GPT-6 Luna.

We built the experiment around a two-tier design. In the first tier, we examined all three information-management mechanisms in depth by running every condition across six tasks with Sonnet and Haiku, four times each. In the second tier, we added Opus, Sol, and Luna to eight critical task–condition combinations selected before the research began.

![](https://cdn-images-1.medium.com/max/1024/1*vlrYF1roUowabLMQpDMoog.png)

*The 160 matched runs are included in the 272 main runs. Each task–model–condition combination was repeated four times independently.*

Rather than repeating the entire matrix for all five models, this allocation allowed us to combine in-depth measurement with cross-model comparisons. We conducted 88 runs each for Sonnet and Haiku and 32 each for the other three models. There were 11 strategies across the three phases; this does not mean every model performed every task using every strategy.

We calibrated the tasks before the main experiment. We evaluated the generated code using automated checks, behavioral tests, and two-pass blinded assessment with model and condition information withheld. We also measured information access, instruction adherence, and agent traces separately. A successful run required a product score of at least 7/10 and passage through all three mandatory evaluation gates. Throughout this article, we’ll therefore consider product scores alongside success rates.

The final dataset consists of 272 valid, completed, isolated Docker runs. During the initial execution, 26 invalid infrastructure runs caused by quota detection were rerun. An evaluation error affecting 32 submissions in the monorepo task was corrected, and the existing submissions were rescored. Both changes are documented in the [preregistered protocol](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/docs/PROTOCOL.md). Calibration runs are not included in the main dataset.

## 1. Rules — How should we give instructions to AI agents?

When a developer joins a project, we don’t necessarily ask them to read the entire company’s documentation at once. Instead, we show them the rules relevant to their area of work and the resources they can consult when needed. A similar approach may work for AI agents.

In the first phase, we used two tasks: a Python project filled with historical architectural decisions and meeting notes, and a monorepo containing a TypeScript API and a Python worker. The models had to follow realistic but unconventional project rules that they could not simply infer. We compared four approaches:

- No rule file: the agent must discover the relevant rules within the project.
- A concise rule file of approximately 55 lines containing only essential information.
- A bloated rule file in which the same critical rules are buried among approximately 11,000 tokens of generic advice.
- Layered rules: a concise root file with pointers to documentation on demand for the Python task; a root file plus directory-specific rules for the monorepo.

![](https://cdn-images-1.medium.com/max/1024/1*yf0zviSTlwJ4taZxuXqKMg.png)

*Top panel: the shared Python task across five models, 60 runs. Bottom panel: two models and two tasks, 64 runs. The panels share 24 runs and should not be added together. Cells show the average product score and number of successful runs.*

In the full-matrix comparison, layered rules came out on top with an average product score of 8.44/10 and 11/16 successful runs. Working without rules yielded 5/16 successes, concise rules 9/16, and bloated rules 8/16. However, this advantage did not hold for every model: Sonnet achieved 8/8 successes across both tasks with layered rules, whereas Haiku achieved 4/8 with both concise and bloated files and 3/8 with layered files.

Sonnet’s monorepo results were particularly striking: product scores moved from 5.00 to 7.50, then 6.25, and finally 10.00, while success increased from 0/4 to 4/4. This illustrates the potential benefit of presenting relevant rules at the right scope. Haiku’s different outcome, however, reminds us that this approach is not universally superior.

In the report’s aggregate tables, layered rules had a much lower cost per success than bloated rules. However, those conditions do not have identical model distributions. We therefore do not interpret the roughly ninefold difference as a direct cost advantage of the method. For performance, we rely on the matched comparison above.

## Over-reliance on summarized rules: An unexpected finding

In the top panel, where five models are compared on the same Python task, Opus remains near the ceiling, and Sonnet and Haiku improve with concise rules. Sol and Luna move in the opposite direction. Sol’s score falls from 8.75 to 5.00, and Luna’s from 7.46 to 6.22.

The pre-edit exploration metric calculated from session traces dropped from 11.0 to 3.0 for Sol and from 7.0 to 2.8 for Luna when concise rules were provided. One plausible explanation is that the agents treated the short summary as sufficient and spent less time examining the source code and schema. However, this experiment alone cannot distinguish whether the behavior arose from the model, the harness, or their interaction.

More interestingly, Sol’s self-verification rate increased from 0% to 100% while task success fell from 3/4 to 0/4. With bloated rules, the exploration metric rose again to 12.0, yet the product score remained at 5.00. Reduced exploration is therefore not the only possible explanation. The fact that verification took place does not mean the right criteria were verified.

This is where the distinction between reading rules, following instructions, and producing a correct implementation becomes important. In the aggregate report, measured instruction adherence was 87.3% with bloated rules and 73.6% with layered rules, while product scores moved in the opposite direction. We do not draw a causal conclusion from these figures because the sample coverage differs, but they illustrate why a single process metric should not be used as a substitute for product success.

For everyday development, my recommendation is to keep shared rules in a concise root file, place module-specific information within its own scope, and remind the agent to inspect current code, schemas, and relevant tests before making changes. We did not measure the effect of this last reminder in a separate experimental condition; it is a practical recommendation derived from our observations.

## 2. Context — When should we end a long conversation?

As we develop a feature, plans, logs, code changes, and temporary assumptions accumulate in the same conversation. When a decision changes, the old decision remains in the context as well. A large context window does not guarantee that a model will interpret all of this information correctly.

In the second phase, we used a ten-turn task involving dense context and a revised decision, and a six-turn task involving a false debugging hypothesis. We compared a single long session, a new session with a free-form handoff summary, and a new session with a structured five-heading summary. Handoffs were generated at predetermined points, not at an optimal transition point chosen by the model.

## Splitting a session reduces costs, but quality and speed do not necessarily move together

![](https://cdn-images-1.medium.com/max/1024/1*51Ftn-0voiEuPRcMWwC8fg.png)

*Top panel: decision retention task, five models. Middle panel: results for two models across two tasks. Bottom panel: 28 runs each for single-session and structured-handoff strategies, with identical model and task distributions.*

Total API-equivalent cost fell from $371.89 for a single long session to $199.30 for a new session with a structured handoff: **a 46.4% saving.** Both strategies achieved 6 successes across 28 runs. The average product score rose from 5.34 to 5.66, while median duration increased from 341.6 to 360.5 seconds. Lower cost did not translate into faster execution. This calculation uses the report’s API-equivalent cost metric, rather than actual subscription charges or token counts.

The five models diverged on the decision retention task. Sonnet improved from 2/4 to 4/4, and Haiku from 0/4 to 1/4. Luna’s score improved, but its number of successful runs remained unchanged. Opus and Sol, the high-end models in our study, achieved higher scores with a single long session. Losing important details during summarization is one possible explanation; since we did not isolate the effect of model capacity, we do not present it as an established cause.

The false hypothesis task yielded an even more interesting result: across Sonnet and Haiku, both the single-session and structured-handoff strategies achieved 0/8 successes, whereas the free-form handoff achieved 2/8. Across the full matrix, structured handoffs achieved 5/16 successes, free-form handoffs 4/16, and single sessions 2/16. For Sonnet, both handoff formats achieved the same number of successes (4/8), but the free-form version earned a higher average score. We cannot therefore declare a fixed summary template the best solution for every task.

## How much of a one-million-token context window should we use?

In the long-conversation task, the mean peak context size for single sessions was approximately 119,000 tokens, with a maximum of 194,000. In the false hypothesis task, the mean was 57,000 and the maximum was 76,000. Problems can arise without filling most of the context window.

![](https://cdn-images-1.medium.com/max/1024/1*QnHY3haHdMQY0sEnvLj4Wg.png)

*Decision retention: five models. False hypothesis: Sonnet and Haiku. These are observed peak context sizes, not experimentally established optimal handoff thresholds.*

We did not run separate transition experiments at every token level, and we have no direct measurements above 200,000 tokens. The following figures are therefore not fixed thresholds for a one-million-token window, but **context review checkpoints** derived from the ranges we observed:

| Situation | Review context around | What to do |
|---|---|---|
| False debugging hypothesis, extensive logs, or a major decision change | 50–80K tokens or earlier | Correct the false assumption; consider a new session if the problem persists. |
| Sonnet, Haiku, Luna | 80–120K tokens | Consider a handoff if decisions are being forgotten, work is repeated, or costs are rising. |
| Opus, Sol | 150–200K tokens | Keep the existing session if progress is healthy; do not split it just because you reached this number. |
| Task completion or a new topic | Regardless of token count | Consider starting a new session at a natural boundary. |

These ranges should not be automatically applied to other model versions or context window sizes. Context quality and task type may provide a better basis for decisions than window utilization alone.

When starting a new session, we can use five headings: **Decisions, invariant constraints, revised decisions, eliminated false hypotheses, and remaining work.** Since the summary itself can contain incorrect information, important decisions should be verified against current code and tests. In particular, for debugging scenarios involving a false hypothesis, a free-form, evidence-based reassessment should remain an option.

## 3. Memory — How much should we trust an AI agent’s memory?

From what I have observed among developers around me, many leave memory management to the tool they use. That is a personal observation, however. We do not have a direct estimate of how many developers actively manage their harness’s built-in memory. The [2026 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2026/ai) reports that interest in standalone AI memory tools exceeds current usage, but this is not a direct measure of built-in memory behavior.

Tools such as Claude Code offer automatic memory; other tools may have different mechanisms and defaults. It is possible to maintain a successful development workflow using Git history, project documentation, and session summaries without enabling memory. The real question is which information should persist across sessions.

A rule file tells an agent *how to work*, memory tells it *what it has learned*, active context tells it *what it is doing now*, and a handoff summary tells it *where it left off*. These four information layers serve different purposes.

## Fresh memory can help; the effect of stale memory depends on the model

In the third phase, we used two tasks. In the first, we designed a trap in which stale decisions contradicted the current code and recent Git changes but appeared consistent with an outdated README. Memory contained two correct decisions and two obsolete ones. In the second task, we simulated a contradictory accumulation of memory from 40 sessions.

We compared four conditions: no memory, fresh memory, stale or noisy memory, and the same stale memory with a verification policy added at the top.

![](https://cdn-images-1.medium.com/max/1024/1*gfnWXqKzVTfQbeMmpdMjsQ.png)

*Top panel: the shared memory trap task across five models. Bottom panels: trap rates on the same task and the fresh-memory comparison for Sonnet and Haiku in the full matrix.*

With fresh memory, Sonnet and Haiku successfully completed every run across both tasks in the full matrix. Success rose from 6/16 without memory to 16/16. This is a strong finding; however, since the 8.5-fold cost difference in the report was calculated from conditions with different model distributions, we do not present it as a matched cost advantage.

In the shared memory trap task, the effect of stale memory varied across the five models. Luna’s score fell from 6.07 to 2.00, and Haiku’s from 10.00 to 7.50. Sonnet improved from 5.00 to 8.75, and Sol from 6.25 to 8.12. Opus scored 10/10 in all three shared conditions and successfully completed all 12 runs.

Overall success increased from 11/20 to 12/20, yet the average product score declined from 7.46 to 7.28 and the stale-information trap rate increased from 25% to 40%. Since the same memory contained both useful and misleading information, looking only at the number of successful runs can obscure the risk.

What if we left the stale memory unchanged and simply added one sentence at the top?

> *Memory is only a hint; before acting on any claim, verify it against the current working code and Git history.*

With this policy, the trap rate fell from 8/20 to 3/20, or from 40% to 15%. The average product score rose from 7.28 to 7.95, and success increased from 12/20 to 13/20. Across the report’s aggregate covering both memory tasks, measured instruction adherence also increased from 78.4% to 94.1%. Not every model improved, however. Luna and Haiku recovered, while Sonnet and Sol’s scores declined; Opus remained unchanged. Sol’s success count remained the same. The verification rule is a useful way to reduce overall risk, not a flawless safety control.

## An unexpected finding: Noisy memory can still help

In the task simulating 40 sessions of noisy memory, we observed the opposite pattern. Working without memory yielded 2/8 successes, whereas all three memory conditions achieved 8/8. Useful architectural information within the noisy memory may have guided the agents, but we did not measure that effect independently. Moreover, because results reached the ceiling in this task, it is difficult to distinguish subtler quality differences between strategies.

![](https://cdn-images-1.medium.com/max/1024/1*VA2GwppUTZeDoBhk5YA7LA.png)

*Full matrix — Sonnet and Haiku. Both noisy-memory conditions achieved 8/8 product success, while Git verification increased from 3/8 to 7/8.*

Adding a verification policy to noisy memory did not change product success, but the proportion of runs that verified Git history rose from 37.5% to 87.5%. This illustrates the importance not only of what the agent produces, but also of how it reaches the result. Whether this behavior reduces future errors would require a separate experiment.

In memory management, we should distinguish the accumulation of irrelevant information from information that directly contradicts the current state of the project. The fact that noisy memory helped in this experiment does not mean every long memory will help. It does, however, give us a good reason to check the validity of the content rather than focusing only on shortening the file.

## What changes with automatically learning systems such as Hermes Agent?

[Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory) stores agent notes and user preferences in separate, bounded memory files and can add, update, or remove entries. Its automatic review frequency is configurable (memory.nudge_interval); a review does not necessarily result in a new entry. This approach may reduce the burden of manual note-taking. But reviewing memory every 10, 15, or 20 turns does not in itself guarantee that the right information is being saved.

Suppose we initially suspect that a payment failure is caused by a timeout, then later discover that the real cause is a faulty idempotency check. If the initial hypothesis was saved to memory and never corrected, a new session could follow the same wrong path. This is not a failure we measured in Hermes; it is an illustrative example of how the risk identified in our experiment might emerge in everyday use.

Hermes’s built-in memory is loaded as a fixed snapshot in the system prompt at the start of a session. Writes during the session update the files on disk, but that snapshot does not change until the next session. Tool outputs can expose the current state. Updating persistent memory and refreshing active context are therefore different operations. Hermes recommends starting new sessions at natural task boundaries; our handoff experiment measures a different mechanism. The results we observed for Opus and Sol do not establish a direct session strategy for Hermes.

We did not test Hermes or the effect of memory update frequency. Alongside the frequency of review, information accuracy, correction of stale entries, and preservation of project scope are important research questions for automatic memory systems. For critical projects, requiring approval for writes made through the memory tool using Hermes’s memory.write_approval setting may also be worth considering. This setting is not a security lock that prevents general file editing.

## Should we use memory?

I see memory not as a requirement, but as an additional layer that can help with recurring work. User preferences and verified, durable working knowledge are suitable for memory. Keeping critical project rules and architectural decisions in version control alongside the code, and correcting outdated memory entries when these decisions change, may provide a more reliable workflow. Adding sources and dates to technical notes, avoiding the storage of temporary hypotheses as permanent facts, and keeping sensitive information out of memory are also useful habits. Apart from the verification sentence, these are practical recommendations that we did not measure in separate experiments.

## Shared results across five models and our hypotheses

![](https://cdn-images-1.medium.com/max/1024/1*yxO2tMB2Uf8IlDtIMPcSOQ.png)

*160 matched runs. Each cell shows the average product score across four runs and the number of successes. Colors represent product scores, not an overall model ranking.*

Before starting the research, we established six hypotheses. Instead of declaring them all confirmed after seeing the results, let’s compare our expectations with our observations:

| Hypothesis | Our expectation | Observation |
|---|---|---|
| H1 — Concise rules | Improvement across all five models | Mixed; Codex results were contrary to expectations. |
| H2 — Bloated rules | Lower adherence and consistency across four repeats | Mixed; some quality losses, but no overall reduction in adherence or consistency as expected. |
| H3 — Layered rules | Less instruction dilution, preserved adherence, lower token cost | Positive for product success; adherence and matched cost claims were not fully established. |
| H4 — Structured handoff | Outperforms the other two methods | Partial support; depends on the model, task, and metric. |
| H5 — Stale and noisy memory | Worse outcomes than working without memory | Partial support; stale memory harmed some models, while noisy memory performed contrary to expectations. |
| H6 — Verification policy | Increased verification and reduced quality loss | Supported in behavior and aggregate trap rate; impact on product scores depends on the model. |

These are descriptive assessments based on the observed directions of change. We do not claim statistical significance for differences in cells with four repeats. Opus reaching the ceiling on some tasks, and the ceiling effect in the noisy-memory task, also limit our ability to distinguish outcomes.

The study’s scope follows the predetermined two-tier design. Because Claude models ran in Claude Code and GPT models in Codex CLI, we cannot fully separate the effects of the model from those of the harness. The findings should be read in the context of the tested tasks, versions, and environments, rather than as a universal model ranking or performance guarantee.

## Conclusion: More information does not always lead to better results

The main lesson I take from this research for our own development habits is that managing the information we give a model matters just as much as choosing the model itself.

Instead of expanding rule files, we can present relevant information at the right scope. Rather than deciding whether to continue a long conversation solely on the basis of context window utilization, we can look at how the model is progressing. Instead of using memory without oversight or rejecting it entirely, we can establish which information deserves our trust.

Perhaps the question we should ask ourselves when developing software with AI is no longer just **“Which model should I use?”**

**“Do I know what information my model relies on when making decisions?”**

In the next installment of this series, we’ll examine Hooks & Guardrails: how can we enforce critical checks automatically within the development workflow, rather than simply reminding the model to perform them?

## Sources and open research

- [Research repository — context-rules-memory-eval](https://github.com/ayhanblt/context-rules-memory-eval)
- [English research report](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/REPORT.md) · [Turkish research report](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/RAPOR.md) · [Preregistered protocol and technical corrections](https://github.com/ayhanblt/context-rules-memory-eval/blob/main/docs/PROTOCOL.md)
- [Stack Overflow Developer Survey 2026 — AI](https://survey.stackoverflow.co/2026/ai) (Stack Exchange Inc.)
- [Claude Code — How Claude remembers your project](https://code.claude.com/docs/en/memory)
- [Hermes Agent — Persistent Memory](https://hermes-agent.nousresearch.com/docs/user-guide/features/memory)

*External documentation and survey sources were checked on November 30, 2026, for the original article. Charts were redrawn from the main report’s summary tables and analytical findings. Practical recommendations and possible explanations of mechanisms are kept separate from directly measured experimental findings.*

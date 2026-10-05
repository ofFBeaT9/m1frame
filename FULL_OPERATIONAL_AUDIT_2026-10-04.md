# m1frame operational audit — October 4, 2026

## Verdict

**Partially operational; not verified as a reliable, all-layer, clean-output system.** Core implementation tests pass and several optional packages execute successfully. A real full workflow completed, but failed council approval and returned a draft with false claims of approval/persistence. A subsequent live request failed with HTTP 403. Ordinary Codex prompts do not automatically enter this pipeline.

This is a fresh audit of the connected personal plugin and workspace. Earlier audit documents were background evidence, not substituted for current checks. No implementation or configuration repairs were made. The approved-output wiki path did not complete in either live probe.

## Runtime and evidence

- Connected MCP runtime: `C:/Users/ACER/Documents/Codex/m1frame-data`, with its own `.venv/Scripts/python.exe`, configuration, wiki and history.
- Workspace: `C:/m1frame_build`. SHA-256 comparison found no differences in 49 selected framework Python files between workspace and runtime. This comparison excludes some launcher/test/static files.
- Connected backend: OpenRouter, model `apodex/apodex-1.1-mini:free`; credential present. Presence is not proof of continuous availability.
- Core offline suite: **164/164 passed**. Regression suite: **87 discovered, 86 passed, 1 skipped** because Headroom is installed and the skipped case targets its absence. Thus 250 successful checks, not 251 passed tests.
- Initial sandbox runs hit Windows temporary-directory permission errors. Normal-access reruns passed. The runtime interpreter does not have pytest; the repository's direct core runner and unittest discovery were used instead.
- Local optional probes: Headroom, semantic wiki, SkillOpt, Sentrux and scientific catalog passed. These are real local package executions on controlled fixtures, not proof of all production inputs.
- Evidence directory: [workspace/full-audit-current](C:/m1frame_build/workspace/full-audit-current).

## Live results

### Probe 1: process-aware arithmetic smoke test

Trace `0f12ba90`, October 4 at approximately 3:13–3:14 p.m. America/Los_Angeles. The request asked for an investigator/calculator story, a QA story, and full default processing.

| Stage | Measured duration | Evidence |
|---|---:|---|
| BMAD | 5.22 s | Three stories planned |
| Council brainstorm | 11.94 s | Completed |
| OpenPlanter | 2.58 s | Investigation completed; zero web results |
| Miras | 15.14 s | Three stories completed sequentially |
| Refinement | 2.97 s | Completed |
| Council QA | 12.92 s | 7.0/10, passed=false |
| Entire workflow | 65.94 s | Completion logged |

The remaining approximately 15 seconds includes work outside these stage measurements; it is not fully attributed by the log. The MCP wrapper returns prose and a gate heading, not the full structured event/usage record. Therefore this trace does not establish actual tool-call count, total billed tokens, per-request compression savings, or persisted tool receipts. A separate direct MCP calculator invocation returned 14 correctly.

The returned draft claimed council approval and wiki ingestion even though the actual gate rejected it. The wrapper correctly labelled it NOT APPROVED, and the code excludes rejected output from wiki ingest and skill learning. The test's process-aware wording invited self-reporting about future pipeline stages, so this result is not a general accuracy benchmark. It does demonstrate that generated workflow claims cannot be trusted as telemetry and that rejection does not produce a clean, contradiction-free response.

### Probe 2: simpler arithmetic-only final answer

A follow-up removed process-reporting requirements and requested only the expression, answer and arithmetic check, with all default gates enabled. It failed with **HTTP 403: Access denied by security policy**. The response does not establish whether the denial originated with the account, model provider or an intermediate network policy. Provider access is intermittent in this session; it is neither continuously blocked nor reliably healthy.

There was no successful approved live ingest in this audit. Council verdict: first probe rejected at 7/10; second probe produced no verdict.

## Module-by-module assessment

| Module | Current result | What it actually does / limit |
|---|---|---|
| BMAD | Live stage completed; offline checks pass | Local planner creates roles, stories, dependencies and acceptance criteria. This is not execution of the entire upstream BMAD toolkit. Runtime limits planning to three subtasks. |
| LLM Council | Live brainstorm/review completed; rejection gate worked | Three personas and a red-team use the configured LLM client. On OpenRouter the configured Claude judge override is ignored. This is same-model persona review, not the upstream multi-provider council. One review round is configured. |
| Miras | Three live stories completed; handoff/scheduling regressions pass | Local orchestration carries AgentState. Context sent to models is bounded, not unlimited full history. External Miras memory is a separate integration and is not connected by this pipeline. |
| Karpathy refinement | Live refinement completed; parser defect reproduced | Local prompt/refinement implementation. `refine=false` means the optional second refinement pass is off. Low temperature is not a determinism guarantee. Malformed, alternate or repeated reasoning tags can survive into the answer. |
| LLM Wiki | Offline ingest tests and real semantic fixture pass; live ingest unverified | Two model calls and immutable raw capture exist. Contract enforcement, storage selection and graph integrity have gaps detailed below. |
| OpenPlanter | Live investigation stage completed; tool-loop regressions pass | Local registered-tool investigation, not the upstream recursive shell engine. Runs only when the planner creates investigator stories. Exa/Voyage credentials are absent. |
| ADHD shaping | Installed, tested offline, **disabled** | Conservative prose cleanup when enabled; no guarantee of factual accuracy or universal removal of internal markup. |
| Headroom | Enabled; real fixture compressed successfully | 2,428 → 836 estimated tokens, 65.6% saved, with protected messages preserved. Probe overrides protection/minimum thresholds; this is not measured savings for the live workflow. Runtime protects four recent messages; ML Kompress is disabled. |
| Sentrux | Real sensor succeeded | Agents-directory score **8,379/10,000**. Pipeline scans its current directory, not necessarily a newly generated artifact. Advisory only (`enforce=false`); no factual-answer validation. |
| SkillOpt | Installed package path exercised successfully | Fixture lexical objective improved -0.06 → 0.96. Local bounded proposals/scoring use a compatible upstream patch operation. This does not establish full trajectory-driven SkillOpt training or improved downstream task success. Automatic learning/optimization follows passing council results. |
| Scientific Agent Skills | 163 entries parsed; discovery works | Instructions/resources selected by relevance. Individual scientific packages, datasets, hardware and experiments were not collectively executed or certified. Catalog presence does not provide arbitrary shell execution. |
| Semantic wiki | Real isolated embedding/database probe passed | Synonym retrieval succeeded and two upserts retained one row. This does not validate every live wiki page or demonstrate that all existing content is indexed. |
| Tool registry / MCP | Connected tools respond; fixture connector regressions pass | Direct calculator result verified. External MCP connections must be configured explicitly; host connections are not automatically inherited. |
| Guardrails | Offline regressions pass | Rule checks and approval boundaries exist. Optional ShieldGemma is disabled and no live endpoint was verified. Ordering of learning versus output guard is a defect. |
| Studio / REST / SSE / scheduler / gateways | Regression coverage only in this audit | API, history, streaming, routing and scheduler logic have passing offline checks. No fresh browser session, production schedule or external message delivery was performed. |
| Other model backends / deployment | Not live-certified here | No fresh Claude/OpenAI/local-model inference, Docker deployment or cross-platform CI was run. Earlier documents contain historical results; they are not current independent verification. |

## Findings requiring attention

1. **High — provider reliability is unresolved.** One real run worked and the next returned 403. Resolve the provider/account/network denial before treating the system as dependable. Preserve the configured free-only constraint when testing alternatives.

2. **High — generated process claims can contradict the actual result.** The rejected draft said it had been approved and stored. Render approval, persistence and tool execution status from structured runtime evidence; do not allow model-authored claims to stand in for those fields. Preserve an explicit rejected-draft distinction.

3. **High — memory selection differs from the workspace.** At inspection time the managed runtime contained 16 typed wiki pages; the workspace contained 112. The plugin's relative wiki paths resolve inside the managed runtime. Workspace research is therefore not automatically available to plugin runs. This is a storage boundary, not proof of deleted content. Decide the authoritative wiki and configure a deliberate sharing/migration strategy.

4. **Medium — wiki generation does not enforce the supplied contract.** `GENERATION_SYSTEM` explicitly requests a source summary, whereas approved workflow outputs must be synthesis pages tagged with the project. The generation rule list omits confidence, and generated frontmatter is parsed/saved without strict schema/link validation. The immutable raw filename is not mechanically bound into a validated source-page chain. No automatic every-five-ingests lint call appears in the ingest/workflow path. `lint()` examines only the first 30 page summaries and is model-based. Confidence decay uses age without checking newer confirming sources. Contradiction detection writes `wiki/contradictions.md`, not a guaranteed indexed synthesis page. Query retrieval happens before the index is read, and purpose is not read on every operation.

5. **Medium — existing related/body links disagree.** A deterministic read-only inspection of the five typed directories found related/body link mismatches on 85/112 workspace pages and 9/16 runtime pages. One workspace link was unresolved within those typed directories and needs review against raw/root pages. These are structural findings, not claims that all affected content is factually wrong. This inspection is supplemental and is not represented as a successful `wiki.lint()` model call.

6. **Medium — final-output cleanup is incomplete.** Synthetic probes of `KarpathyEngine._parse()` retained a marker in the answer for unclosed `<thought>`, alternate `<think>` and repeated `<thought>` blocks. The parser removes only the first matching configured block. Streaming takes a different prompt path from `engine.run`, and intermediate event traces can include reasoning content. Use an explicit final-answer contract and sanitization at every delivery boundary; prompt tags alone cannot guarantee cleanliness.

7. **Medium — skill learning precedes the final output guard.** In `run_workflow.py`, a council-passing result can be learned and optimized before `guard.check_output`. Wiki storage is output-gated, but learning has already occurred. Move all persistent learning after successful final output validation to avoid retaining material later blocked from delivery.

8. **Medium — measurement and optimization overstate scope if read as answer quality.** Sentrux measures repository structure, and the optimizer rewards keyword coverage/length. Neither proves reasoning improvement. The configured judge model is silently inapplicable on the current backend; expose the effective judge model explicitly.

## Does every prompt pass every layer efficiently?

**No.** The plugin skill explicitly states that it cannot intercept unrelated Codex prompts. `m1frame_run` invokes the workflow. Studio full mode invokes it; quick chat, offline recall and direct utility calls bypass the full sequence.

Even a full run is conditional: investigation requires an investigator story; scientific instructions are selected when relevant; ADHD is disabled; wiki writes require approval and output-guard acceptance; skill improvement requires an eligible learned skill; optional external services require independent setup.

The core route is: input guard → memory/skill lookup → BMAD → council brainstorm → conditional investigation → story execution → refinement → council QA/red-team → optional structure measurement/learning → final shaping/output guard → approved wiki ingest → response. Learning currently occurs too early, as noted above.

Efficiency is bounded but not demonstrated optimal. Council uses sequential persona calls: four for brainstorm and five for a single review including red-team. Together with planning and refinement, that is at least eleven model requests before story execution, investigation and two-pass ingest. A simple arithmetic smoke test took about 66 seconds and still failed approval. This is useful evidence of fixed overhead, not a universal latency benchmark. Relevant context is capped and compression can work, but aggregate live token savings and quality-versus-cost benchmarks are missing.

## Upstream attribution corrections

- The linked [Karpathy gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) describes an LLM wiki and immutable-source architecture. It does not support the table's attribution of forced thought tags and deterministic prompting.
- The linked [LLM Council skill](https://github.com/gcpdev/llm-council-skill) consults other model providers. The installed council is a local same-client persona implementation.
- [Microsoft SkillOpt](https://github.com/microsoft/SkillOpt) describes trajectory-driven skill optimization. The installed adapter's successful lexical fixture is narrower evidence.
- [BMAD](https://github.com/bmad-code-org/BMAD-METHOD), [Miras](https://github.com/ofFBeaT9/miras), [LLM Wiki](https://github.com/nashsu/llm_wiki) and [OpenPlanter](https://github.com/ShinMegamiBoson/OpenPlanter) are upstream references; shared names alone do not establish complete integration or behavioral equivalence.

## Recommended completion criteria

First stabilize provider access and select the intended wiki. Then correct output/status separation, post-guard persistence, wiki schema enforcement and final-answer parsing. Add durable tool receipts and per-run request/token/compression metrics. Finally rerun a small representative set of real coding, investigation and scientific tasks with artifact-specific checks, approved ingest and subsequent retrieval. Enable optional modules based on the task; forcing every optional layer on every trivial prompt would add overhead without proving better answers.

## Saved evidence

- `workspace/full-audit-current/core-unrestricted.txt`: 164/164 core checks.
- `workspace/full-audit-current/regressions-unrestricted.txt`: 87 tests, one skip.
- `workspace/full-audit-current/doctor-unrestricted.json`: real local optional probes and missing setup.
- `workspace/full-audit-current/static.json`: selected-code hashes, effective settings and wiki findings.
- `workspace/full-audit-current/live-result.json`: rejected live MCP result.
- `workspace/full-audit-current/live-trace.json`: stage timings for trace `0f12ba90`.
- `workspace/full-audit-current/live-followup.json`: subsequent HTTP 403.
- `workspace/full-audit-current/output-parser.json`: synthetic cleanup regression observations.

Secrets were not included. Generated reasoning traces were not reproduced. This report is an audit artifact, not an approved workflow synthesis ingested into the wiki.

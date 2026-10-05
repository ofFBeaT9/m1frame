# m1frame repair results — October 5, 2026

The audited implementation defects have been repaired and deployed to the managed runtime. End-to-end readiness is still pending: the configured free model has exhausted its daily request allowance, and historical source recovery is incomplete. This report does not certify every optional service or scientific workflow.

## Repairs delivered

- Rejected drafts are withheld rather than returned with contradictory claims of approval or wiki ingestion. Runtime status is reported separately.
- Durable receipts record model requests/attempts, provider token usage when supplied, compression estimates and actual tool observations. They omit model reasoning. Receipts survive both success and error paths.
- Council reviewers distinguish executable stories from fictional narratives. The red-team evaluates the candidate independently instead of attacking another reviewer's opinion. Passing synthesis cannot silently replace the answer that was reviewed. Actual tool receipts are supplied as evidence.
- Final output handles unclosed, alternate, nested and repeated reasoning blocks. Streaming buffers content before delivery. Output guard checks precede learning; stored approaches use checked final text.
- The API stores completion state before ending the event stream, fixing a race that could show a completed reply with no saved output.
- The managed runtime now uses the workspace wiki and purpose file. Seven unique existing runtime pages were migrated, with original runtime content retained. The workspace provider configuration references the existing credential file rather than copying secrets.
- New wiki ingestion still makes exactly two LLM calls. It binds source evidence, enforces page types and project tags, supplies runtime creation dates, normalizes known malformed WikiLink syntax, and requests correctly quoted frontmatter. Unparseable output fails explicitly. Workflow results are synthesis pages. Source pointers and index updates are deterministic bookkeeping.
- Wiki lint checks all pages structurally; every fifth ingest performs confidence maintenance and lint without a third model call. Confirming sources can prevent inappropriate confidence decay. Contradiction detection feeds a second-pass synthesis generation rather than silently declaring malformed responses clean.
- Existing links/frontmatter were normalized with backups. Older unresolved provenance is explicitly low-confidence. Raw-source hashes were unchanged during each metadata migration.
- Effective model routing, sensor target and optional-module limits are explicit. ADHD shaping is enabled; unsupported claims about upstream integration and deterministic prompting were corrected.
- Provider retries are bounded and restricted to transient failures. Daily quota exhaustion and authentication/policy denial are not retried or bypassed. No paid fallback or credits purchase was made.

## Verification

| Check | Result |
|---|---|
| Core suite | 164/164 passed |
| Expanded regression suite | 100 tests: 99 passed, one skipped for installed-Headroom absence scenario |
| Final targeted checks after maintenance/purpose alignment | 32 passed |
| Ruff / type checks | Passed; mypy checked 19 source files |
| Studio browser | Full default, quick opt-in, history, error display, mobile layout and tooltip escaping passed; no page errors |
| Fresh managed MCP | Connection, inventory and offline wiki retrieval passed |
| Deployment comparison | 18 files, zero workspace/runtime mismatches |
| Headroom real local fixture | 2,428 → 836 estimated tokens; 65.6% saved |
| Semantic wiki fixture | Real embedding/database retrieval and deduplicating upsert passed |
| SkillOpt real local fixture | Lexical objective -0.06 → 0.96; not a reasoning-quality benchmark |
| Sentrux | Agents-directory scan: 8,339/10,000; structure only |
| Scientific catalog | 163 entries, no loading errors |
| Scientific calculation | SymPy 1.14.0: polynomial roots verified by substitution and calculus round-trip passed |
| Current wiki structure | 121 pages; zero broken internal links and zero index orphans |

Browser testing used the existing Node Playwright suite because Python Playwright was absent. A Windows-reserved fixed port was replaced with an available loopback port; the test server and browser were closed afterward.

## Live evidence and limits

A repaired live run recorded 17 model calls, two actual calculator/tool calls, approximately 65,978 provider-reported input tokens and 3,954 output tokens in 36.59 seconds. That run was rejected, and its draft was withheld. Measured compression savings were zero for that run; the synthetic Headroom saving must not be represented as live savings.

After the council fixes, a later run reached **9/10 and passed council review**. Its subsequent wiki generation failed on an invalid model-authored date. Creation dates now come from the runtime and the regression covers this failure. The next full verification stopped at OpenRouter HTTP 429 before completing all stages.

OpenRouter reported `free-models-per-day`, limit 50, remaining 0, reset timestamp `1791244800000` milliseconds: **October 5, 2026, 5 p.m. America/Los_Angeles**. No further model calls were attempted after quota exhaustion was identified. Account/network 403 intermittency observed in the original audit cannot be declared permanently solved from these runs.

There is therefore **no claimed successful approved live ingest-and-retrieve roundtrip after the final repairs**. Offline regressions validate that path; actual live revalidation remains on the tracker.

## Historical evidence still needing recovery

One legacy source was rebuilt using Analysis → Generation after the user explicitly approved sending the research documents to OpenRouter. Another encountered malformed generated YAML, and the provider quota then prevented additional recovery. The output contract/parser were tightened; revalidation is pending.

There are 32 remaining distinct legacy references: 20 have locally available files or reports, and 12 remain unlocated after inspecting nested study reports. They affect 107 pages and produce 127 source-reference findings. Internal navigation is repaired, but those pages are not promoted to high confidence merely because their links are formatted correctly. The deterministic structural score is 1/10 when unresolved source provenance is counted; that number is not a factual-accuracy score.

Exa and Voyage still need their own credentials. ShieldGemma still needs an explicitly enabled running model endpoint. Catalog availability does not certify all 163 scientific workloads. These optional dependencies do not block the installed local core but prevent claiming that every external service is operational.

## Deployment and resumption

Runtime backups are recorded in `workspace/repair-current/deployment.json`; original workspace code and wiki metadata backups are also retained under `workspace/repair-current/`. Credential contents were unchanged. The plugin's long-lived connection can retain old imports; reconnect m1frame or restart the app before relying on the updated tools in an existing chat. A fresh connection has been verified.

Continue from [the task tracker](C:/m1frame_build/REPAIR_TASKS_2026-10-04.md) after the quota reset. Source-export authorization persists for the same listed documents. Do not weaken the council or billing constraints to obtain a green result.

Evidence: `final-regressions.txt`, `final-core.txt`, `final-targeted.txt`, `final-types.txt`, `browser.txt`, `final-modules.json`, `scientific-example.json`, `fresh-context.json`, `fresh-retrieval.json`, `deployment-verified.json`, `wiki-final.json`, `pending-sources.json`, and the live-run logs in `workspace/repair-current/`. Runtime receipts are under the managed runtime's `runs/receipts/` directory.

### Continuation: nested source discovery

At 3:21 a.m. Pacific on October 5, the quota reset was still ahead. Five additional reports were located and inspected under the Biohub exec, finalrun, gap, limits and linker study directories. Explicit aliases were added to the recovery script and all five paths validated locally. This prepares recovery; it does not constitute completed two-pass ingestion. No provider requests were made in this continuation.

### Committed branch and new-key verification

Created local commit `a1f14ad` on `codex/audit-repairs`, based on refreshed GitHub main (`4510937`). The 68-file commit includes runtime repairs, new regressions, bundled-plugin synchronization, source manifests at 0.1.3, CI coverage and public-safe validation notes. No push, pull request, merge or plugin release was performed.

Verification was repeated against that branch: 164 core passes, 99 regression passes and one skip, Ruff, mypy on 19 source files, Studio browser suite, fresh plugin protocol/lifecycle checks and upgrade preservation all passed. Bundle comparison reported zero differences. The staged files contained no detected credentials, private state or machine-specific paths.

The verified bundle was deployed with backups to the managed runtime. The user-supplied primary and secondary keys were saved to ignored/private environment files, with the primary selected and no automatic rotation. Both authenticated with OpenRouter, but each reported 67 free requests used against a limit of 50, with zero remaining. This does not change the live-verification or historical-source blockers. Fresh runtime connection and offline wiki retrieval passed after deployment.

## Main-agent controller — October 5, approximately 10:32 a.m. Pacific

Implemented the user's main-agent routing design as a runtime policy plus Codex hook guidance. The managed runtime now requires the full workflow, installed Headroom on every model request and installed SkillOpt evaluation on each admitted goal. Goal and constraints remain unchanged. SkillOpt's current objective is procedural checklist coverage, not proof of answer accuracy; guidance is transient. Headroom inspection may safely leave protected context unchanged.

Core, regression, lint/type, browser, plugin lifecycle and upgrade checks passed. A full offline workflow with simulated model responses exercised the installed packages and recorded 17 Headroom checks for 17 requests, zero compression, one SkillOpt evaluation, scientific selection, actual structural measurement and every module's status. Fresh managed MCP rejects skip bypasses before provider dispatch. Direct hook verification passed without exposing the supplied prompt.

Deployed 12 changed code files with timestamped backup and enabled the managed controller configuration. Prepared C:/m1frame_build/.codex/hooks.json without changing trust. The host still needs hook review/activation and actual prompt routing verification; reconnect to refresh the long-lived MCP process. The portable source configuration remains opt-in. Original dirty main working files are preserved; controller source is on the attached audit branch and in the managed runtime.

Provider quota remains zero (primary account reported 67/50). Live approved completion and historical source recovery remain blocked. No new inference calls, paid fallback, key rotation, GitHub push or release was performed. Evidence: controller-offline.json, controller-deployment.json, controller-deployment-verified.json, controller-key-status.json and controller-types.txt in workspace/repair-current. See the task tracker for all remaining tasks.

Controller follow-up committed locally as a147c9a on codex/audit-repairs (36 files), following a1f14ad. Audit worktree is clean. Staged scan found no credential patterns, private state or machine-specific paths. Neither commit has been pushed; no PR or release was published.

GitHub publication: user authorized push; branch codex/audit-repairs pushed to origin and remote HEAD verified as a147c9a4121f979c7efb1023a6b07965f23fff1a. Both repair commits are published on that branch. No merge or release performed. Remote CI status not verified (GitHub CLI unavailable).

PR #9 conflicts resolved against origin/main 8e69dcd and pushed as merge commit 778b2ca. GitHub API confirms mergeable=true; remote checks still running at verification. Local 164 core checks, 109 regression passes/one skip, Ruff, mypy (19 files), bundle consistency and fresh installed-controller/hook checks passed. No PR merge performed.

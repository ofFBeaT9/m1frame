# m1frame functional repair and verification — October 4, 2026

The old workspace and the configured managed runtime had drifted apart. The
workspace exposed eight MCP tools and selected Claude without credentials; the
managed runtime already had a working OpenRouter free-only configuration and
newer repairs. A successful mock suite alone had concealed that difference.

## Repairs applied

Updated workspace implementation from the installed personal plugin's runtime
bundle (`0.1.2+codex.202610021654`). Existing code was backed up under
`.runtime-backups/20261004T111352245939Z`; the selection is recorded in
`.runtime-upgrade.json`. Existing configuration, credentials, wiki and research
files were not replaced by the update.

The imported repairs cover real MCP subprocess discovery/calls and cleanup,
registered tool execution during investigation, explicit live setup errors instead
of silent demo substitution, final processed response propagation, saved-run SSE
replay, bounded active runs, rejected-output exclusion from wiki/learning, immutable
named raw sources, concurrent skill writes, scheduler behavior, and Studio error
handling. Added the missing context/module discovery and optional integration code.
Dependency and package metadata now accompany that implementation.

Added `scripts/launch_managed.py` and changed this workspace's `.mcp.json` to launch
the existing persistent runtime with its own interpreter and configuration. It
validates the runtime and fails explicitly instead of falling back to an unrelated
checkout. `M1FRAME_HOME` can select another complete runtime. No secrets are copied.
The current chat's already-loaded MCP connection must be reconnected to use the
new launch configuration; its tool list cannot be replaced by editing files alone.

Added four launcher/authentication regressions and an early, actionable error for
missing Claude credentials. CI now runs the integration regression suite in
addition to core QA. Pytest discovery includes the regression files. The offline
suite no longer labels mock success as “release ready.”

## Verification performed in this session

| Check | Result |
| --- | --- |
| Core offline suite | 164/164 passed |
| Integration regressions, including real fixture MCP subprocess | 78/78 passed |
| Ruff on framework source directories | Passed |
| Mypy on agents and LLM adapter | Passed, 18 source files |
| Module CLI help | Passed |
| Studio browser regression with mocked responses | Passed: full/quick modes, history, HTTP errors, mobile layout, graph tooltip escaping; no page errors |
| New managed launcher, real MCP discovery | Nine tools, including `m1frame_context`; context call succeeded |
| Existing free-only provider, real request | Returned the requested `M1FRAME_OK` |
| Full live workflow, all default gates enabled | Completed; trace `7934f97d`, about 84 seconds reported by pipeline logger |

The live smoke test planned two stories and traversed BMAD, council brainstorm,
investigation, Miras, refinement and council review. Its council score was 7/10
with `passed=false`. The rejected result was not ingested. This verifies the
rejection path, not a successful approved live wiki ingest or general answer
quality. The offline suite separately exercises wiki ingest.

Evidence is retained in `workspace/qa-audit/`: `final-core.txt`,
`final-regressions.txt`, `lint.txt`, `types.txt`, `browser.txt`,
`launcher-tests.txt`, `launcher-roundtrip.txt`, `live-workflow.txt`, and
`live-result.json`. Browser screenshot: `.test-tmp/studio-full-chat.png`.

## Remaining limits

- The current chat still has its original MCP connection until reconnect/restart.
- Running the workspace CLI directly still uses its preserved Claude configuration;
  use the managed launcher for the already configured runtime. Missing credentials
  now produce a clear setup error.
- Headroom was enabled in the managed live run but reported a compression timeout
  and unavailable Kompress model, falling back to passthrough. Compression success
  is not certified by the live run.
- External Miras memory, Exa/Voyage services, messaging delivery, and optional
  classifier endpoints are not established by these tests. Scientific catalog
  availability does not validate every scientific dependency or workflow.
- This was local Windows verification, not a completed cross-platform CI run or
  exhaustive certification of every possible input and module combination.

The initial restricted run produced Windows temporary-directory permission
failures; rerunning with normal temporary-file access passed. The browser test's
first port was denied by Windows; an available ephemeral port passed. One command
was temporarily blocked by automatic approval review's usage limit, then ran
successfully after the user's continuation request.

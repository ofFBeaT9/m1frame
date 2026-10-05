---
title: m1frame Sensors and Optimizers Cycle
tags:
- m1frame
- sensors
- optimizers
- integration
- cycle
- complete
related:
- '[[m1frame]]'
- '[[Sentrux]]'
- '[[Microsoft SkillOpt]]'
- '[[Module Shadowing Hazard]]'
- '[[Package Name Ambiguity]]'
- '[[Two-Tier Optional Dependency]]'
- '[[Text-Space Optimization]]'
- '[[Objective-Subjective Gate Fusion]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# [[m1frame]] Sensors and Optimizers Cycle

**2026-08-14 · BMAD Cycle H.** Added two modules to [[m1frame]] integrating
[[Sentrux]] and [[Microsoft SkillOpt]]. QA **111 → 156** tests, all passing.

## The load-bearing observation

The two requested tools are not two features. They are **the two missing halves of
one loop**. [[m1frame]] already had a council that judges and a skill library that
remembers; it lacked *measurement* on one side and *improvement* on the other.

- Its QA gate was 100% subjective — an LLM consensus score, with nothing measuring
  the artefact. → `sensors/`
- Its skill library was **write-once**: a passing run distilled a `Skill` whose
  text was frozen forever and re-injected into later planning, so a
  mediocre-but-passing run compounds. → `optimizers/`

## What shipped

`sensors/` ([[Sentrux]] adapter, structural gate, 5 tools) and `optimizers/`
(dependency-free hill-climber + real-SkillOpt tier, 2 tools). Registry 40 → 47
tools; 4 HTTP endpoints; 2 MCP tools; `config.yaml` sections; wired into
`scripts/run_workflow.py` so both run inside a real pipeline.

## Five findings that changed the design

1. **[[Module Shadowing Hazard]]** — the obvious names (`sentrux/`, `skillopt/`)
   would have shadowed both PyPI packages. Modules are named for their role.
2. **[[Package Name Ambiguity]]** — `pip install sentrux` does **not** install the
   requested Rust project. Discovered only by installing and comparing.
3. **Building from a README produces a broken adapter.** The real tools contradict
   their own docs: the Rust `scan` opens a GUI (calling it headlessly hangs), there
   is no `--json` flag, and the score appears in three different encodings. Both
   bugs were live until an install exposed them.
4. **Probe the primitive, not the pipeline** — SkillOpt publishes no public API,
   but `optimizer.apply_edit`/`apply_patch` are exactly the right binding point.
   See [[Two-Tier Optional Dependency]].
5. **An optimiser whose move set cannot reach its objective is a progress bar.**
   Auto-optimisation fired zero times until candidates were drawn from the run's
   own material. See [[Text-Space Optimization]].

## Contradiction resolved explicitly

The product reviewer recommended **cutting** the SkillOpt tier as dead code that
existed only to justify the name — correct at the time it was written, because the
probe list was a guess and always failed. The architect and red-team reviews
pointed the other way. **Resolution: not averaged — overturned by measurement.**
Binding to the real `apply_patch` made the tier live, which removed the premise of
the cut. The
reviewer's *underlying* rule was adopted in full: never let the vendor's name be
the subject of a sentence describing the local tier.

The comparative claim then had to be corrected **twice**. An interim claim that the
tier *beat* local "2.58 vs 1.72" compared different seeds — invalid evidence. The
re-measurement that replaced it used only 8 seeds on one objective, tied 7/8, and
concluded the tiers were equivalent — an over-correction from too small a sample.
At 2 objectives × 40 matched seeds (n=80) the SkillOpt tier wins **55–13 with 12
ties**, mean margin ≈ +1.2 to +1.5. The mechanism is identifiable rather than
statistical: SkillOpt's `EditOp` vocabulary includes `insert_after`, so it can
splice text at any position, while the local tier only appends, deletes, or
replaces. A small sample defended against one error and introduced another; the
lesson is recorded on [[Text-Space Optimization]].

## The honest standing

- **Real and proven:** the local optimiser; the SkillOpt tier bound to Microsoft's
  actual code (and measurably the better searcher of the two, n=80); the structural
  sensor measuring live; pipeline wiring; 163 tests.
- **Measured with a substitute:** every live structural number came from the
  **PyPI `sentrux`**, which is not the requested Rust project. The adapter handles
  both, but the Rust binary has never run here — no Rust toolchain on the box.
- **Advisory by default:** per [[Objective-Subjective Gate Fusion]] the sensor is
  reported, not applied. That is deliberate, and it means the measurement changes
  no verdict until someone sets `enforce: true`.

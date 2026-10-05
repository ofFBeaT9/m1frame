---
title: How should m1frame integrate Sentrux and SkillOpt
tags:
- query
- m1frame
- integration
- sensors
- optimizers
related:
- '[[m1frame]]'
- '[[Sentrux]]'
- '[[Microsoft SkillOpt]]'
- '[[Module Shadowing Hazard]]'
- '[[Objective-Subjective Gate Fusion]]'
- '[[Package Name Ambiguity]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# How should [[m1frame]] integrate [[Sentrux]] and SkillOpt

**Asked:** 2026-08-14 — *"add 2 new modules to [[m1frame]], sentrux and SkillOpt, then
check they're added and all functions and features work correctly."*

## Answer

As **two role-named modules with optional dependencies**, wired into the pipeline —
not as vendored code and not as hard requirements.

- `sensors/` — adapter + structural gate. Gives [[m1frame]] the objective half of a QA
  verdict it never had. Advisory by default.
- `optimizers/` — dependency-free accept-on-improvement loop, plus a tier bound to
  [[Microsoft SkillOpt]]'s real `apply_patch`. Closes the write-once skill library.

Both degrade to a structured `available: false` when the tool is absent, so the
zero-lock-in property [[m1frame]] is built on survives intact.

## Do not

- Name the modules `sentrux/` or `skillopt/` — both shadow their PyPI packages
  ([[Module Shadowing Hazard]]).
- Build the adapter from the README. The real CLIs contradict it, and the resulting
  sensor returns nothing while looking healthy.
- Let the sensor veto a council verdict by default
  ([[Objective-Subjective Gate Fusion]]).
- Assume `pip install sentrux` gives you the requested project — it does not
  ([[Package Name Ambiguity]]).

## Verification status

156/156 QA tests; both modules exercised live against installed packages; sensor
measured [[m1frame]]'s own modules (7.45–8.46 / 10); the SkillOpt tier improved a
shared objective from −0.12 to 2.58. The Rust [[Sentrux]] binary remains unrun here.

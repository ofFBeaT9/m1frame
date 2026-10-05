---
title: Two-Tier Optional Dependency
tags:
- architecture
- dependencies
- adapters
- honesty
- method
related:
- '[[m1frame]]'
created: '2026-08-14'
sources:
- studies/m1frame-modules-sentrux-skillopt
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Two-Tier Optional Dependency

How to integrate an external tool into a project whose selling point is that it
needs nothing: **ship a real tier that always works, and delegate to the external
tool when it is present.** Always report which tier ran.

```
tier "local"   dependency-free, genuinely functional, never a stub
tier "vendor"  the real library/binary, used when installed
result.tier    always returned, so no caller can be confused about what happened
```

## Why not just require the dependency

`skillopt` pulls seven transitive packages including `azure-identity` and `numpy`.
A hard dependency would have cost more than the feature is worth for the majority
of users who will never install it. Optionality is not timidity here; it is the
product.

## Probe, do not assume

When the vendor publishes **no documented public API** — the common case for
research code — do not bind to a guessed interface. Import, then walk a candidate
list and report exactly what was found and what was looked for:

```
available=false, reason="installed but no compatible entry point found (probed: …)"
```

A wrong guess then degrades to *unavailable* instead of a confident call into a
function that does not exist. Two hard-won refinements:

- **Probe for routines, not callables.** A class is callable; "probing" one means
  *instantiating* third-party code with guessed constructor arguments and running
  whatever `__init__` does. Use `inspect.isroutine`.
- **Guess the primitive, not the pipeline.** The durable binding point is the small
  mechanical operation (`apply_edit`), not the orchestrator. Low-level primitives
  have stable signatures; top-level entry points get reorganised every release.

## The asymmetry nobody notices

A subprocess adapter and an in-process import are **not** the same risk. A
subprocess has an OS boundary, fixed argv and a timeout. An imported package runs
inside your process with your credentials, your network access, and none of your
egress controls. When one tier shells out and the other imports, say so — the
security posture differs even though the interface looks uniform.

## Honesty rule

The local tier must never be described using the vendor's name as the subject of
the sentence. It shares a *mechanic*; it is not the thing. Write "[[m1frame]]'s own
accept-on-improvement loop, the mechanic SkillOpt popularised" — never "SkillOpt
support" for a code path that contains none of their code.

---
title: Stale Artifact Stale Number
tags:
- methodology
- provenance
- retracted
- failure-mode
- cell-tracking
related:
- '[[Record The Denominator]]'
- '[[A Default Is A Silent Parameter]]'
created: '2026-08-30'
sources:
- biohub-exec-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Stale Artifact Stale Number

**RETRACTED the day it was written. Superseded by [[Record The Denominator]].**

This page existed for a few hours and claimed a mechanism that did not happen. It is kept as
a stub rather than deleted so that the log entries written while it was believed still
resolve — a research log whose links rot is a log you stop trusting.

## What it claimed

That an error budget of `TP 15,532 / FN 494 / FP 454`, which reconciled exactly to the
organisers' evaluator, silently expired because the prediction directory it was computed
from was later regenerated. Mechanism: a correct measurement outliving its input.

## What actually happened

The artifact never changed. Every file in it, down to the zarr chunk level, predates the
measurement by a day — one `find -printf '%T+'` settled it. The budget had been measured on
**`c03_d30`, a 20-video chunk**, and recorded as the 159-video pool's. Re-running the same
tool against that chunk reproduces all four counts **exactly**.

## Why the wrong story was attractive

It made the error structural and nobody's fault — a mutable path, a tool that should have
stamped provenance, an infrastructure gap. The real cause was ordinary: a number was written
down without its denominator. A fingerprinting tool was even built on the false premise
before the mtimes were checked; **it would not have caught this**, because nothing drifted.

The lesson that survives is in [[Record The Denominator]], and it is cheaper than the tool:
write `494 of 16,026 scored edges, 20 videos` and any reader who knows the pool holds
~100,000 sees it immediately.

## A real instance did turn up later

On 2026-08-31 the same project hit genuine version skew — a deployed checkpoint and the
module default it depends on had drifted apart, and a dry run died on it with a stack
trace. That is [[A Default Is A Silent Parameter]]. The contrast is the point: the story
this page told was attractive for the same reason and was supported by nothing. The
difference between the two is not plausibility, it is whether anyone checked.

---
title: Measure The Mediator
tags:
- measurement
- experiment-design
- diagnostics
- metrics
- cell-tracking
related:
- '[[Seam Defects]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Measure The Mediator

When a change acts on the objective through a chain of intermediate steps,
measure the **first link in the chain**, not the objective. The objective is the
thing that decides, but it is usually the worst available instrument for reading
whether the change worked.

## The situation

A detector's localisation error was the largest single lever in a tracking
pipeline: replacing both endpoints of every candidate link with exact positions
moved rank-1 accuracy by **+0.0994**, where a 17-feature learned cost function
moved it by **+0.0013**. Two orders of magnitude apart, and unambiguous about
where to spend effort.

But the competition score reads localisation only at the end of a chain:

```
localisation → candidate ranking → link correctness → edge Jaccard → score
```

Three sub-voxel methods were to be compared. Their expected spread was about
**0.5 µm** — which, propagated through that chain, becomes a score difference of
a few thousandths, against run-to-run variation of a similar size. The comparison
would have been suggestive at best, and would have needed several repeats per arm
to become decisive.

Measuring the micrometres directly is one Hungarian assignment per frame against
a handful of annotated cells, off detections the run has already produced. It
turns a noisy three-way score comparison into a direct reading with an order of
magnitude more resolution, at essentially no cost.

## Why this is not obvious

Two arguments push the other way, and both are half-right.

**"Only the objective counts."** True for *deciding* — a change that improves the
mediator and not the objective must still be rejected. But a measurement is not a
decision. The objective decides; the mediator diagnoses, and the two jobs want
different instruments. Optimising a mediator directly is the failure this warns
against, not measuring one. (The same project has a clean example of that failure
elsewhere: loosening a threshold raised `division_jaccard` from 0.0556 to 0.0765
while the composite score fell monotonically.)

**"That is what the end-to-end test is for."** An end-to-end number confirms the
system works. It is a poor instrument for *how much* a component contributes,
because every downstream stage adds variance and every one of them can absorb or
amplify the change.

## The generalisation

Whenever a proposed change has a known causal path to the objective, the useful
questions are: what is the first quantity on that path, can it be measured
directly, and what is the resolution of measuring it there versus at the end?

The answer is very often that the mediator is cheaper to measure, higher in
resolution, and interpretable in units a human can reason about. Micrometres of
localisation error can be checked against a physical floor — the grid spacing —
in a way that a score delta of 0.004 cannot.

There is also a diagnostic dividend. A mediator measurement fails loudly when the
plumbing is broken, where a score measurement fails silently. If a sub-voxel
method never actually runs, the score is merely *unchanged* — which reads as "the
method does nothing". The micrometres are *identical*, which reads as "the two
runs did the same thing", and that is a much louder signal. See [[Seam Defects]]:
that exact failure was live in this pipeline until it was audited.

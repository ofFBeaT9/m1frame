---
title: Gen4 Graph Half Measured
tags:
- cell-tracking
- competition
- synthesis
- m1frame
- measurement
related:
- '[[Calibrated Detector Stand-In]]'
- '[[Gap Repair By Node Insertion]]'
- '[[Saturation Destroys Sub-Voxel Curvature]]'
- '[[Seam Defects]]'
- '[[Measure The Mediator]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Gen4 Graph Half Measured

A cycle that built the whole graph half of a tracking pipeline and — for the first time on this
project — **scored it**, on real ground truth, through the organisers' own evaluator, without a GPU.

## What was unblocked

Every previous cycle was gated on GPU availability: to score a change you needed detections, and
detections needed the card that was training. A [[Calibrated Detector Stand-In]] broke that
dependency by generating detections at the trained detector's own measured statistics over the real
ground-truth geometry. The graph half then became iterable in seconds, and roughly fifty scored
configurations were registered in one afternoon.

## The four results

**Gap repair by node insertion is the largest confirmed lever: +0.088.** Written long ago, never
scored until now. See [[Gap Repair By Node Insertion]] — the key structural fact is that a long
*edge* scores exactly +0.0000 because the scorer drops any edge with `Δt ≠ 1`.

**Divisions are real but small: +0.0046.** The term went from a structural 0.0000 — a one-to-one
Hungarian cannot fork — to 0.0556 on 40 held-out videos. Against the divisions-off control the net
score gain is +0.0046. This **corrects an earlier estimate from this project of +0.0335**, which
assumed 50% fork precision; the measured net is roughly seven times smaller. It still clears the
judge's 0.002 gate, and the direction of the earlier argument survives — the magnitude does not.

**The division term and the score do not move together.** Loosening the fork threshold keeps raising
`division_jaccard` — 0.0556 at 0.25, 0.0633 at 0.60, 0.0765 at 0.80 — while the score *falls*
monotonically from 0.9553 to 0.9289, because each extra fork is also an edge false positive on a term
weighted ten times higher. Optimising a component of a composite metric is not optimising the metric.

**Parameter-free sub-voxel localisation beats the learned head, by 3×.** A 3-point parabolic fit
measures 0.499 µm against the trained offset head's 1.680 µm — but only if it is fed the pre-sigmoid
tensor. See [[Saturation Destroys Sub-Voxel Curvature]].

## Three bugs the cycle found in its own work

Worth recording because each was invisible to the test that should have caught it.

1. **A synthetic data source seeded from `hash()`.** Python randomises string hashing per process, so
   the stand-in was reproducible within a run and irreproducible across runs. A fork threshold had
   already been selected on a noise realisation that no longer existed; re-sweeping under a stable
   seed moved the optimum from 0.35 to 0.25.
2. **Calibrated fusion decided by argument order.** Isotonic calibration saturates, so merged scores
   are full of exact ties, and greedy de-duplication broke ties by array position — which is
   concatenation order. "Calibrated three-way fusion" silently meant "whichever detector was listed
   first". Breaking ties by within-source rank fixed it and made the merge order-invariant.
3. **A drift-quality metric that improved when the model got worse.** Residual motion was measured
   over mutual-nearest pairs, so a translation that explains only half the frame does not produce a
   large residual — the pairs it cannot explain stop matching and vanish from the median. On a
   deliberately bimodal case it reported 0.00 µm at 77% coverage where the true error was 6.50 µm.
   The fix is to report coverage alongside the residual.

## The red team's correction, which is the cycle's most important number

The stand-in's optimism was turned into parameters and the headline re-measured at
equal total recall:

| detector error model | baseline | selected | delta | vs independent |
|---|---|---|---|---|
| independent misses | 0.8396 | 0.9528 | **+0.1132** | — |
| clumped misses | 0.8653 | 0.9430 | +0.0776 | −31% |
| churning distractors | 0.8301 | 0.8866 | +0.0565 | −50% |
| **clumped + churn** | 0.8623 | 0.8794 | **+0.0171** | **−85%** |

Two compounding mechanisms. Clustering breaks a whole neighbourhood at once, so
each loose end has several plausible partners rather than one. Churn ends
distractor tracks, manufacturing loose ends that were never breaks — and
[[Gap Repair By Node Insertion]] fires on loose ends. Clustering also *raises the
baseline*, because concentrating the damage leaves more of the frame perfectly
trackable.

The improvement is real and clears the gate in every world tested. But the tuning
sweep and the robustness sweep ran the same code against the same scorer and
differ by a factor of six, purely in the error model of the component that was not
being tested. **A tuning number obtained under a favourable model of an untested
component is not an expected gain.**

## The pre-run audit, and what it did to the numbers above

Before the training run, every item of the original brief was re-checked for
**behaviour** rather than presence. Six components existed, had accurate
docstrings and passing self-tests, and did something else — all six in the seam
between two modules rather than inside either. See [[Seam Defects]].

Two of them bear on this page.

**The swept parameters were never recorded.** A logging line assigned an empty
dict to a declared field of the experiment record, deleting everything routed
there. **0 of ~60 registered rows carry any `extra`**: no sub-voxel method, link
gate, solver, division parameters, or — most relevant here — the synthetic
error-model settings that were supposed to distinguish the clumped and churning
runs in the robustness table above. The scores stand; the configurations behind
them survive only in free-text run names. Fixed, but the existing rows cannot be
repaired retroactively.

**The parabolic sub-voxel fit had never run on a real checkpoint.** The method
was dropped between the config and the detector and silently executed as plain
voxel-centre. Since both are valid, nothing raised — the planned three-way
comparison would have measured one arm twice and returned a null result on the
single largest lever in the system. This is also the argument for
[[Measure The Mediator]]: localisation is now read directly in microns rather
than inferred from a score four stages downstream, and an identical *micron*
reading is a far louder alarm than an identical score.

The blocker that closed: the training script now accepts every flag the run
requires, and a generated command can no longer name a flag that does not exist —
both the generated commands and every command in the hand-written run sheet are
verified against the receiving scripts' argument declarations.

## What is still not known

The detector. Every number above comes from a stand-in whose misses are independent Bernoulli draws
over perfectly persistent distractors, and real misses cluster in dim and dense regions. The
stand-in scored 0.9528 where the real system scores 0.7089, and that gap is the part of detector
error the stand-in does not model — duplicates, wrong-cell locks, clustered failures. The gap-repair
number in particular is an upper bound: its gate at span 3 admits pairs 36 µm apart against a
within-frame nearest-neighbour median of 24.9 µm.

And the competition standing is unchanged: **zero submissions**, blocked on CLI authentication and
an offline wheelhouse built for the wrong Python version — neither of which is a modelling problem.

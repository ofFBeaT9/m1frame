---
title: What Should Gen4 Change Before The Next Training Run
tags:
- cell-tracking
- competition
- query
- planning
- m1frame
related:
- '[[Saturation Destroys Sub-Voxel Curvature]]'
- '[[Calibrated Detector Stand-In]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# What Should Gen4 Change Before The Next Training Run

**Question.** Given everything measured, what should actually change in the next detector training
run and in the inference pipeline around it?

## Answer

Four changes, in priority order, each forced by a measurement rather than by general practice.

### 1. Emit the pre-sigmoid tensor

The single highest-value change, and it is an output-contract change rather than a modelling one. A
parameter-free parabolic fit localises to 0.499 µm where the trained offset head manages 1.680 µm —
but the fit needs curvature, and a saturated sigmoid has none. The logit cannot be recovered after
the clip, so this must be decided before training. See
[[Saturation Destroys Sub-Voxel Curvature]].

### 2. Delete the flow head; keep the offset head on probation

The flow head converged to predicting approximately zero, disabling it reproduces the score to four
decimals, and per-track velocity is *worse* than assuming no motion at all (1.990 µm residual against
1.724). Global per-frame drift, estimated at inference from the matches themselves, wins at 1.036 µm.
Those channels are free capacity.

The offset head stays and keeps training, but inference defaults to the parabolic fit and validation
reports the error of the same matched peaks *without* the offset applied. One validation pass then
settles whether the head adds or subtracts accuracy — deleting it first would throw away the ability
to make that measurement.

### 3. Change the labels, not the model

Three architectures have plateaued: 0.9315, 0.9348, 0.9472, with the best checkpoint at **epoch 1**
and twenty-four further epochs moving nothing while the loss fell 3.2×. The only intervention that
ever shifted recall was relaxing the classical blob-prior IGNORE threshold from 1.0 to 0.25, worth
+1.4 points. So: lower it further, over-sample the worst decile of videos by *recoverable* score, and
cut the epoch count. A bigger model is the change most likely to reproduce the plateau exactly.

### 4. Select checkpoints on a composite, not on recall

Recall and localisation moved in opposite directions across the last run's epochs with nothing
putting them on a common axis. `recall² · rank1(err)` does, using a measured transfer curve. Applied
retrospectively this is a dead heat (0.8760 against 0.8757), so the previous selection cost nothing —
the value is that the exchange rate is now measured instead of assumed.

## And in the pipeline around it

Gap repair by node insertion is the largest confirmed graph-side lever at +0.088, with an interior
optimum at span 3. Divisions are worth +0.0046 — real, above the judge's gate, and roughly seven
times smaller than this project's earlier estimate of +0.0335.

## What this answer is conditional on

Every number comes from a [[Calibrated Detector Stand-In]] whose misses are independent draws, where
real detector misses cluster. The stand-in scores 0.9528 where the real system scores 0.7089, and
that difference *is* the unmodelled part of detector error. The ordering of these four changes is
robust to that; the magnitudes are not.

The binding constraint is not on this list. There have been **zero submissions**, blocked on CLI
authentication and a wheelhouse built for the wrong Python version. Until one submission completes,
every number here is a local number.

---
title: The Metric Cannot See Position
tags:
- metric
- detection
- localisation
- cell-tracking
- negative-result
related: []
created: '2026-08-30'
sources:
- biohub-exec-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Metric Cannot See Position

A set-matching metric that pairs predictions to ground truth **one-to-one within a fixed
radius** is blind to any localisation error comfortably inside that radius. Improving
positions does not improve the score; it only changes the score when it changes *which*
pairing wins.

Measured, not argued. Adding a constant to every detection's Z, rounding as the submission
writer does, and rescoring through the organisers' own evaluator:

| Z shift (native voxels) | µm | score |
|---|---|---|
| 0.000 | 0.000 | 0.9535 |
| 0.250 | 0.406 | 0.9535 |
| 0.345 | 0.561 | **0.9535** |
| 0.500 | 0.812 | 0.9504 |

A 0.345-voxel shift displaces **~34.5% of every detection in the dataset by a full 1.625 µm**
and the score is **bit-identical**. The matching radius is 7.0 µm. Only at 0.5 voxels does
anything move, and then it goes *down*, because the shift starts breaking assignments that
were previously correct.

## Why this is worth a page

Two full cycles of work priced localisation improvements in **rank-1** — a linking statistic
borrowed from a retired pipeline — and never checked whether rank-1 converts to score. It
does not. Detector localisation error, its per-axis decomposition, its mixture structure, a
genuine batch-specific systematic offset: all real, all measured, all describing a quantity
the metric does not charge for.

## The rule

**Before pricing an improvement, perturb the thing you plan to improve and rescore.** If the
official metric does not move when you make the quantity *worse* by more than you could ever
make it better, that quantity is not a lever. This costs one scoring run and it is the
cheapest experiment in any metric-driven project.

## The corollary, which is the useful half

Under one-to-one radius matching, a detection-side lever can only pay by **changing which
detections exist**. That single sentence rules out sub-voxel refinement, learned offset
heads, and peak-position fitting *together*, and it promotes deletion-shaped interventions —
duplicate suppression, spurious-detection pruning — to the only live category.

On this project the promotion was immediate and large: deleting the detections that
duplicate an already-matched ground-truth cell scored **+0.0170** against a 0.0054 MDE,
where every position-shaped intervention scored **+0.0000**.

---
title: Suppression Radius Below Matching Radius
tags:
- detection
- nms
- metric
- evaluation
- cell-tracking
- negative-result
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Peak Prominence Separates Duplicates]]'
- '[[The Metric Cannot See Position]]'
created: '2026-08-30'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Suppression Radius Below Matching Radius

When a detector's non-maximum suppression acts at a **smaller** physical radius than the
evaluation metric's matching radius, a band opens between the two in which detections are
simultaneously *too far apart to suppress* and *close enough to compete for the same
annotated object*. Every duplicate that survives lives in that band — and it is therefore
**not** the near-duplicate that suppression was designed to catch.

## The measurement that forces this

In the [[Biohub Cell Tracking Competition]] the two radii differ by more than 4×:

| | radius |
|---|---|
| NMS: 3×3×3 max-pool on a 1.625 µm isotropic grid | **±1.625 µm** |
| metric: one-to-one assignment, `DistanceMatching` | **7.0 µm** |

Deleting exactly the detections that duplicate an already-matched ground-truth cell is
worth **+0.0170** on the official scorer. Of those 1,677 duplicates, counted over all 159
videos on the shipped solved graph:

| separation to the nearest other detection | duplicates | share |
|---|---|---|
| within 3.25 µm (2× the pool radius) | **11** | **0.7%** |
| within 7.00 µm (the metric's radius) | 977 | 58.3% |
| within 14.0 µm | 1,677 | 100% |

**The suppressor worked.** Eleven pairs in 2.65 million detections are close enough that a
saddle test between two bumps on one blob could even apply, and they are worth +0.0001.
The rest are *well-separated peaks* — plausibly distinct cells, or one cell whose
annotation the metric hands to whichever detection wins a distance assignment.

## Why this kills the obvious fix

The natural response to a duplicate population is "look at the field between the two peaks:
one cell gives a shallow saddle, two cells give a deep one" — the idea recorded in
[[Peak Prominence Separates Duplicates]]. That idea is sound and it is aimed at a
population that has already been suppressed. Above the pool radius, the two peaks *are*
separate maxima; there is no shallow saddle to find, because a shallow saddle is exactly
what the max-pool removes.

Widening the test to the metric's 7 µm radius caps a perfect classifier at **+0.0099**, and
widening it to 14 µm — the radius needed to see all 1,677 — puts **92.8% of every
detection in the graph** into the candidate population, which returns the problem to
finding 0.063% positives among millions.

A second, independent failure of the premise: the surviving duplicate is often the
**stronger** peak, because one-to-one matching assigns on **distance**, not on confidence.
A rule of the form "delete the weaker peak of a close pair" is therefore wrong about which
one to delete, roughly as often as it is right.

## The general lesson

Before pricing a suppression-shaped intervention, **measure the two radii and the gap
between them**:

1. What radius does the existing suppressor actually act at? (Convert kernels to microns —
   an odd kernel on an anisotropic grid rarely means what the parameter name suggests.)
2. What radius does the metric match at?
3. What fraction of the offending population falls **inside** the suppressor's radius?

If the answer to (3) is near zero, the suppressor is not the leak, the gap between the
radii is — and no better version of the suppressor closes it. The remedy, if any, has to
act on the *assignment*, not on the peak shape.

This is the same shape of error as [[The Metric Cannot See Position]]: a lever priced
against an intuition about the image, when the metric's own geometry had already decided
what the lever could reach.

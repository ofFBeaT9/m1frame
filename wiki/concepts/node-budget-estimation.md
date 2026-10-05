---
title: Node Budget Estimation
tags:
- metrics
- evaluation
- competition-design
- estimation
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Node Budget Estimation

A metric that penalises prediction *count* against a target read from the ground truth creates an
estimation problem that does not exist at training time and cannot be avoided at test time.

## The shape of it

The [[Biohub Cell Tracking Competition]] adjusts its edge Jaccard by

```
adj = max(0, J · (1 − 0.1 · (N_pred − T) / T))       # metrics.py:447
```

where `T = estimated_number_of_nodes` is read from the **ground-truth** geff metadata
(`evaluate.py:93`). Locally it is available and every ablation can use it. On the hidden test set it
is not, so any threshold tuned against it is tuned against something that will not be there.

Three properties make this more than bookkeeping:

**There is no upper clip.** `N_pred < T` yields a multiplier above 1.0 — a genuine bonus, capped at
×1.1 by `N_pred ≥ 0`. This is why the metric's maximum is 1.2 rather than 1.0, and why scoring
ground truth against itself returns 1.1911 rather than 1.0.

**It multiplies the whole edge score.** A change that improves linking while emitting more nodes can
lose score, and the loss is proportional to the edge quality it is scaling.

**The target varies enormously.** Measured across all 199 training videos: T ranges from 3,783 to
78,644, median 17,909 — a 20× spread, or ~179 cells per frame at the median. A flat 300 nodes/frame
is a ×0.31 multiplier on the sparsest video, ×0.93 on the median one, and a ×1.06 *bonus* on the
densest. Because the edge term is a size-weighted per-sample mean, the disastrous videos are scored,
not averaged away.

## Where the optimum actually is

Not at `N_pred = T`. Adding a detection costs `0.1/T` of multiplier and buys `dJ/dN` of Jaccard, so
the break-even condition is

```
(dJ/dN) / J  =  0.1 / T
```

On the median video that is 5.6 × 10⁻⁶ per node — an almost free hurdle. This is the quantitative
reason detecting more has consistently been worth it on this project, and why the under-prediction
bonus has never repaid a lost cell: a missed annotated cell destroys two edges, while a thousand
extra nodes cost about half a percent of the multiplier.

## Estimating the target

The only signal available at test time is the detector's own output. Regress `T` against the
detection count at a reference threshold across the labelled videos, then invert: pick the per-video
threshold whose count lands on the estimate, scaled by an operating ratio that the break-even above
says should exceed 1.

The discipline that matters is **provenance**. An estimate produced by a fitted calibration and one
produced by a constant-rate prior (median cells per frame × frame count) are different objects, and
a pipeline that returns a bare number lets them be confused. Return the estimate with a label
describing how it was obtained, and let the caller decide what a prior is worth.

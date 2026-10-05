---
title: Extending A Pool Forces A Refit
tags:
- evaluation
- cross-validation
- methodology
- cell-tracking
- measurement-cost
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Record The Denominator]]'
created: '2026-08-30'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Extending A Pool Forces A Refit

Adding videos, images or records to an evaluation pool looks like a pure gain in
statistical power. It is not free when any part of the pipeline is fitted with
**cross-validation defined over the pool itself**. A deterministic fold rule such as
`fold(i) = i mod k` over the *sorted* pool re-assigns **every** existing item the moment
the pool grows, so the old models are no longer clean for anything. The choice is not
"extend or don't"; it is **"refit everything, or keep a pool you can no longer defend"**.

## The measurement

In the [[Biohub Cell Tracking Competition]] the evaluation pool went from 159 to 199
videos. A division classifier is fitted with grouped 5-fold CV over the pool, and the fold
rule is `j % 5` over the sorted names — so the 40 new videos changed the fold of all 159
originals. Scoring the new videos with the existing models would have scored them on data
those models trained on. All five were refit.

Scoring **one frozen prediction set** over three pools separates the two effects:

| prediction set | pool | score | adj | edge_J | divJ |
|---|---|---|---|---|---|
| original models | 159 | 0.9519 | 0.9315 | 0.9215 | **0.2043** |
| refit models | 159 | **0.9492** | 0.9315 | 0.9215 | **0.1771** |
| refit models | 199 | 0.9520 | 0.9350 | 0.9244 | 0.1708 |
| refit models | the 40 new only | 0.9616 | 0.9471 | 0.9348 | 0.1458 |

The terms the classifier cannot touch — `adj`, `edge_J` — are **identical to four decimals**
on the shared 159, which is what makes the comparison clean. The whole effect is in the one
term the refit controls, and it splits:

* **−0.0272 (81%) is the refit, on the identical videos**
* **−0.0063 (19%) is the new data**

The new videos were, if anything, *easier*: alone they score `adj` 0.9471 against the
originals' 0.9315. **The data was not the cost. The refit was.**

## Why this is easy to misread

The natural reading of "score fell when we added videos" is "the new videos are harder".
That reading was reached first here, written down, and was wrong by a factor of four. It
survives because the two causes are confounded by construction: you cannot add the data
without triggering the refit, so the pooled number carries both and attributes neither.

The separation costs one extra scoring run — the *same* prediction set on the *old* pool —
and it is the only thing that makes either number attributable.

## The rule

Before extending a pool, ask what is fitted **over the pool** — folds, thresholds,
calibrations, quantile gates, early-stopping points — and price the refit as part of the
extension, not as an afterthought. Then decide with both numbers on the table:

* **the measurement gained**: here, MDE 0.0054 → ~0.0048, and 40 videos that had never been
  scored at all;
* **the score paid**: here, **−0.0027**, purely for the ability to measure.

Both are real. The one you were not looking for is the one that will surprise you. And
report them separately: a single pooled delta is exactly the kind of number that reads as
measured and is, traced back, two effects sharing a denominator — the same failure recorded
in [[Record The Denominator]].

## Corollary

A refit is a **redraw**, not just a re-run: different folds give different models, and a
single refit is one sample from that distribution. Attributing −0.0272 to "the refit" is
correct; claiming it exceeds ordinary model-to-model variation needs a second seed, which
was not run here and is stated as a gap rather than assumed away.

---
title: Minimum Detectable Effect Gate
tags:
- methodology
- evaluation
- statistics
- experiment-design
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Biohub Leaderboard Shock]]'
- '[[Score The Real Metric Every Epoch]]'
created: '2026-08-18'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Minimum Detectable Effect Gate

Before ranking configurations on a benchmark, compute the smallest difference that
benchmark can resolve. An effect below it is not a small result — it is **not a
result**, and a ladder of such effects is a ladder of noise that will rank confidently
and transfer randomly.

## The failure it prevents

On [[Biohub Cell Tracking Competition]], 27 configurations were ranked by their score on
a 159-video split, with accepted deltas of +0.0039, +0.0051, +0.0116, +0.0214. The
winner measured 0.9351 and scored **0.898** on the leaderboard — below the untouched
baseline it was built on. The intervention was not merely mis-tuned; the entire ladder
was below the noise floor of the target sample and none of it had ever been measurable
there.

## Computing the floor two ways

Both were run on the same data and agreed, which is why the number is trusted.

**Analytic — Kish's effective sample size.** When the metric is a *weighted* mean, the
number of samples is not the number of files. For per-video weights `w`:

```
n_eff = (Σw)² / Σ(w²)
```

The four videos of the visible test carried weights 50, 49, 859, 1262, giving
`n_eff = 2.11`. Four videos had the statistical power of two. With a between-video
σ ≈ 0.030, `SE = σ/√n_eff ≈ 0.021` and `MDE(95 %) ≈ 1.96·SE ≈ 0.040`.

**Empirical — exact subset reconstruction plus bootstrap.** When every term of a metric
aggregates in closed form, per-sample statistics are a *sufficient statistic*: score each
unit once, then rebuild any subset's score for free and draw thousands of them. For this
metric that means storing `(adj, w, div_tp, div_fp, div_fn)` per video, then

```
edge = Σ(w·adj)/Σw                     # size-weighted
div  = Σtp / Σ(tp+fp+fn)               # micro-averaged
```

Bootstrapping 3,000 paired draws gave `sd(delta) = 0.0210` at 4 videos, so
`MDE ≈ 2·sd ≈ 0.042`. The whole curve:

| videos | sd(delta) | MDE |
|---|---|---|
| 3 | 0.0240 | 0.048 |
| 4 | 0.0210 | 0.042 |
| 8 | 0.0138 | 0.028 |
| 20 | 0.0078 | 0.016 |
| 40 | 0.0052 | 0.010 |

## Pairing does not always rescue you

The intuition that a paired comparison cancels sample difficulty, and therefore that
`sd(delta) << sd(score)`, is worth checking rather than assuming. Here it barely held —
0.021 against 0.030 — because the difference between the two configurations lived almost
entirely in a **micro-averaged** term that is lumpy across units (most videos contain no
divisions at all). Cancellation works on the shared component; a term that is absent from
most units has no shared component to cancel.

## What it changes about strategy

The floor is not only a filter on past results, it is a *target selector*. Once
MDE ≈ 0.042 is known and the required gain is +0.062, it follows immediately that no
post-processing knob can deliver — the knobs produce 0.005–0.02 — and that effort belongs
in the model. The gate turns "which of these 27 should we ship" into the better question
"why are we generating candidates an order of magnitude too small to see".

## Corollary: a leaderboard is not a validation set

The same arithmetic prices repeated probing. At 240 available submissions and uncorrected
α = 0.05, roughly 12 configurations look like wins by chance alone. Bonferroni-correcting
240 comparisons needs z ≈ 3.7, which at SE ≈ 0.021 puts the trustworthy MDE at ~0.074 —
larger than the entire spread of the top eleven teams. Submissions are pre-registered
confirmations of effects found elsewhere, never the search loop.

Recorded in practice on [[Biohub Leaderboard Shock]], alongside
[[Score The Real Metric Every Epoch]] — which asks the complementary question of
*which* metric to watch, once you know it can be resolved at all.

## The rule

State every score with the sample it was measured on, that sample's total weight, and
that sample's MDE. `0.9351` is not a result. `0.9351 over 103,576 weight-units of
training data, MDE 0.000 on this pool and 0.042 at leaderboard scale` is a result, and it
is visibly not enough.

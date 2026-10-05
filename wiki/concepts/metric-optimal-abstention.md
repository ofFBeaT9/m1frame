---
title: Metric-Optimal Abstention
tags:
- metrics
- decision-theory
- jaccard
- calibration
- cell-tracking
related:
- '[[Sparse-GT Metric Masking]]'
created: '2026-08-13'
sources:
- biohub-linker-cycle-2026-08-13
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Metric-Optimal Abstention

When a scoring metric charges differently for *being wrong* than for *saying nothing*, the optimal
decision threshold on a predicted probability is not 0.5. It is a function of the score you
currently hold.

## The derivation, for Jaccard

Jaccard is `J = TP / (TP + FP + FN)`. Write `T = TP` and `D = TP + FP + FN`, so `J = T/D`.
Consider one marginal decision: a ground-truth link exists, and a model offers a candidate for it
with probability `p` of being the right one.

| action | ΔTP | ΔFP | ΔFN | ΔD |
|---|---|---|---|---|
| emit | p | 1−p | 1−p | 2−p |
| abstain | 0 | 0 | 1 | 1 |

Emitting is preferable iff

```
(T + p)/(D + 2 − p)  >  T/(D + 1)
⇔ TD + T + pD + p    >  TD + 2T − Tp
⇔ p(D + 1 + T)       >  T
⇔ p > T/(T + D + 1)  ≈  J/(1 + J)
```

**Emit iff `P(correct) > J/(1+J)`.**

The asymmetry driving it belongs to the metric, not the model: a wrong emission costs a false
positive *and* still leaves the false negative, while an abstention costs only the false negative.
A wrong answer is therefore strictly worse than no answer, so the bar sits below 0.5.

| current J | optimal threshold |
|---|---|
| 0.50 | 0.3333 |
| 0.709 | 0.4149 |
| 0.888 | 0.4703 |
| 0.95 | 0.4872 |

Verified numerically at a real operating point (TP 23,217 / FP 3,844 / FN 5,681): the exact flip
point is 0.414886 and `J/(1+J)` gives 0.414893.

## Three consequences

**It is a fixed point, not a constant.** The threshold rises as the system improves, approaching
0.5 asymptotically. A system tuned at J = 0.5 and then improved to J = 0.9 is abstaining too
eagerly and does not know it.

**It is per-sample where the metric is per-sample.** If the reported score is a size-weighted mean
of per-video Jaccards rather than a pooled Jaccard, the correct input is that video's own J.

**It demands calibration, and this is the real cost.** The rule consumes a probability, so an
uncalibrated score makes it meaningless. A distance threshold — the usual construction — is an
uncalibrated proxy that cannot express the rule at all.

## Why this matters even when a model does not improve ranking

This is the non-obvious payoff. A learned scorer can fail to beat a simple heuristic at *ranking*
— picking the right candidate — while still being worth deploying, because abstention is a
**different use of the same probability**. Ranking asks "which candidate?"; abstention asks
"any?". A model with high pairwise AUC has already answered the second question well even if the
first is saturated.

Concretely: with false positives at 11.7% of a Jaccard denominator, halving them through correct
abstention moves J from 0.709 to 0.753 with *no improvement in ranking whatsoever*. Any evaluation
that reports only rank-1 accuracy will miss this entirely — and will retire a model that was worth
keeping.

Compare [[Sparse-GT Metric Masking]], which determines *which* wrong links are charged at all: under
sparse ground truth an edge between two unannotated objects is free, so the abstention rule applies
only to pairs where at least one endpoint matched an annotated node.

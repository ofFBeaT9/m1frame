---
title: Score The Real Metric Every Epoch
tags:
- training
- evaluation
- metrics
- experiment-design
- cell-tracking
related: []
created: '2026-08-16'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Score The Real Metric Every Epoch

If the deployed system's metric can be computed on held-out data in under a
minute, compute it every epoch. Checkpoint selection on a proxy is a bet that the
proxy's ranking matches the metric's, and that bet is usually taken without ever
being priced.

## What the proxies cost, concretely

A detector training run reported three numbers per epoch, all proxies for a
tracking score it never computed:

**Node recall.** Selection ran on this alone. Across 25 epochs recall and
localisation error moved in *opposite* directions — best recall at epoch 1 with
1.89 µm, best localisation at epoch 24 with 1.68 µm — so "best" depended entirely
on which of the two you happened to be watching, and nothing put them on a common
axis.

**A composite proxy.** `recall² × rank1(err)` does put them on one axis: an edge
needs both endpoints detected, hence the square, and given both it is reproduced
when the true successor ranks first, which a measured transfer curve supplies.
This is a real improvement and it is worth building.

**But a proxy is a model, and its errors are structured.** That transfer curve
was measured under gaussian localisation jitter. It therefore cannot see
duplicates, wrong-cell locks, or clustered misses — and on this project those are
not a rounding error. A synthetic detector at the trained detector's *own
measured* recall and localisation, differing only in that its errors are
well-behaved, scores **0.9528** where the real detector scores **0.7089**. The
proxy is blind to 0.24 of score, and blind in a direction that correlates with
exactly the thing training changes.

## The trade is sampling error against model error

The objection to scoring for real is cost, which forces a small held-out sample —
so the honest comparison is:

| | error type | behaviour |
|---|---|---|
| proxy on many clips | **model** error | systematic, invisible, does not shrink |
| real metric on few videos | **sampling** error | unbiased, visible, shrinks with n |

A biased estimator with small variance can rank worse than an unbiased one with
large variance, and here the bias is 0.24 while the sampling spread across eight
videos is a few thousandths. The real metric wins, and unlike the proxy it can be
improved simply by scoring more videos.

Measured cost: detect, link, bridge, legalise, write a submission CSV, run the
organisers' converter and evaluator over six to eight held-out videos — around
40 seconds, roughly 8% of a twelve-epoch run.

## Four properties it must have

**Score at the inference configuration.** Validation ran at thresholds of
0.3/0.5/0.7; the deployed pipeline runs at 0.03. Scoring at the validation
threshold ranks epochs by a configuration nobody will ever submit.

**Prove it is sensitive.** A diagnostic that cannot distinguish a good
configuration from a crippled one cannot rank epochs either. Assert it: a
deliberately broken gate must score visibly worse.

**Prove it is deterministic.** Two runs of the same model on the same videos must
agree to floating-point precision, or an epoch-to-epoch delta cannot be
attributed to the model rather than to the harness.

**It must never kill the run.** A missing file or a scorer exception returns a
report with a reason, and training continues. Losing a GPU-day to a diagnostic is
never the right trade.

## Leave the noisy terms out of the curve

A composite metric can contain a term that is real but tiny and high-variance. In
this case a division term contributed +0.0046 — resting on **three** correctly
matched events against 26 false positives, and scoring **−0.0013** on a different
sample of the same size.

Such a term belongs in the final scored comparison against a control, where the
question is "is this configuration better". It does not belong in a per-epoch
curve, where the question is "is the model improving" and three coin flips
swamp the signal. Default it off for the curve; turn it on for the verdict.

---
title: The Sample Is The Objective
tags:
- methodology
- evaluation
- experiment-design
- metrics
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Biohub Leaderboard Shock]]'
- '[[Minimum Detectable Effect Gate]]'
created: '2026-08-18'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Sample Is The Objective

When a metric aggregates with **weights**, changing the sample changes the *function
being optimised*, not just the precision with which it is estimated. A mean over 159
videos and a mean over 4 are then two different objectives that happen to share a
formula, and the winner of one has no claim on the other.

## The distinction that gets lost

Everyone knows a small validation set is noisy. The reflex is to make it larger and treat
the large-sample number as the same quantity, measured better. That reflex is correct for
an unweighted mean over exchangeable units. It is **wrong** for a weighted mean whose
weights vary by orders of magnitude across units.

`adj_edge_jaccard` on [[Biohub Cell Tracking Competition]] is a per-sample mean weighted
by `w = TP + FP + FN` over *annotated* edges. Measured:

| video | score | weight | share of the total |
|---|---|---|---|
| `44b6_0113de3b` | 0.9998 | 50 | 2.3 % |
| `44b6_0b24845f` | 0.9995 | 49 | 2.2 % |
| `6bba_05b6850b` | 0.9674 | 859 | 38.7 % |
| `6bba_05db0fb1` | 0.8863 | 1262 | 56.8 % |

Two of the four videos are 4.5 % of the objective combined, and both are already solved.
Tuning "on four videos" here means tuning on one and a half. The 159-video pool carried
**103,576** weight-units against the visible test's **2,220** — 47× — and the heavy videos
were different ones. An intervention worth +0.0063 on the first was worth **−0.0040** on
the second. The sign flip was not noise around a shared truth; the two numbers were
answers to different questions.

## Why sparse ground truth makes it worse

Where the weight is `TP + FP + FN` over *annotated* structures only, weight tracks
**annotation density**, not data size. Two videos of identical dimensions, identical cell
counts, and identical difficulty can differ 25× in weight purely because a curator
annotated more of one. Nothing about the imaging or the biology tells you which videos
matter to the score — only the ground-truth file does. See [[Sparse-GT Metric Masking]]
for the second-order effect on false positives.

## The test

Before comparing two numbers computed on different samples, ask: *would a unit that
contributed nothing to sample A contribute heavily to sample B?* If yes, the numbers are
not comparable, and no amount of extra sampling on A makes them so.

The practical form is a rule for reporting: **never state a score without its sample's
total weight.** Both numbers were sitting in the evaluator's output the whole time; the
error was not that 2,220 was unmeasurable but that nobody wrote it down next to 103,576.

The case that produced this page is [[Biohub Leaderboard Shock]].

## Consequence for validation design

Folds must match the *weight profile* of the target, not merely its cardinality. Choosing
four random videos to imitate a four-video test set is not enough — stratify on weight, or
the fold's effective sample size ([[Minimum Detectable Effect Gate]]) drifts by a factor
of two between draws. And report the profile: `k = 4` says nothing; `k = 4, n_eff = 2.11`
says the experiment cannot work.

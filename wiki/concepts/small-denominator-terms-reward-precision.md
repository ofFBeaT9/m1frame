---
title: Small-Denominator Terms Reward Precision
tags:
- metrics
- evaluation
- optimisation
- methodology
- cell-tracking
related:
- '[[The Sample Is The Objective]]'
- '[[Sparse-GT Metric Masking]]'
- '[[The Weight That Forbids The Answer]]'
created: '2026-08-19'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Small-Denominator Terms Reward Precision

A micro-averaged Jaccard term with few ground-truth positives is **not** a recall
problem wearing a Jaccard costume. Its denominator is `TP + FP + FN`, and when `GT` is
small the false positives dominate it. Finding *more* of the right answers can lower the
score.

## The measurement that makes it concrete

Sweeping one ILP coefficient across 25 videos containing **8** ground-truth divisions,
with `division_jaccard = TP/(TP + FP + FN)` at weight 0.1.

> **Scope warning, and it is part of the lesson.** These 25 videos turned out to be a
> single acquisition batch — the sweep used `--limit 25`, which takes the first 25
> *alphabetically*. On the full 159-video pool the peak setting was worth **+0.0053**,
> not the +0.0222 below. The *magnitudes* here are inflated by a biased sample; the
> *shape* — recall saturating while FP explodes — reproduced on the full pool (7 TP
> against 28 FP there). See [[The Sample Is The Objective]]. Read the table for its shape
> and never for its size.

| fork threshold `p >` | div J | TP | FP | FN | score delta |
|---|---|---|---|---|---|
| 0.90 | 0.0000 | 0 | 0 | 8 | +0.0001 |
| **0.80** | **0.2222** | **2** | **1** | 6 | **+0.0222** |
| 0.70 | 0.0952 | 2 | 13 | 6 | +0.0083 |
| 0.65 | 0.1111 | 3 | 19 | 5 | +0.0096 |
| 0.60 | 0.0909 | 3 | 25 | 5 | +0.0061 |
| 0.50 | 0.0588 | 3 | 43 | 5 | +0.0009 |

**Three true positives scored 0.0588. Two true positives scored 0.2222.** Half the
recall, four times the term. Recall saturates at 3 of 8 across the entire range while FP
grows 1 → 43, so every step past the peak buys nothing and pays for it.

The arithmetic is trivial once written down — `TP/(GT + FP)` with `GT = 8` means the
21st false positive costs more than the 3rd true positive earns — and it is invisible
while you are watching a recall counter climb. On the same project an earlier sweep had
already produced the same shape from the other direction: division TP rising 13 → 15 →
17 → 20 → 22 while the overall score *fell* 0.9033 → 0.8736.

## Why the intuition fails

Practitioner intuition is trained on **macro**-averaged metrics over large, balanced test
sets, where recall and precision trade smoothly and a few extra FPs are diluted by
thousands of samples. A micro-averaged term over a rare event has neither property: there
is no dilution, and the denominator you are inflating is the same one you are trying to
divide into.

The tell is the ratio `FP_budget / GT`. Where GT is in the thousands, a fork budget of
tens is noise. Where GT is 8, a budget of 43 has already lost.

## What to do instead

* **Find the operating point by sweeping the threshold, not the budget.** A budget caps
  volume; a threshold selects quality. The peak above is a threshold peak — a budget cap
  at the same volume would have taken the *first* 3 forks the ranker offered, not the
  3 most confident.
* **Report `TP`, `FP`, `FN` next to the term, every time.** The single number 0.0588 hides
  that it came from *better* recall than 0.2222.
* **Sweep from the strict end.** The peak here sits one step away from a setting
  (`p > 0.90`) that produces literally nothing, which means a coarse grid starting from
  the permissive end walks straight past it.

## Interaction with false-positive masking

Where ground truth is sparse, many false positives are **invisible** to the metric —
predicted structures on unannotated objects are never counted; see
[[Sparse-GT Metric Masking]]. That makes it tempting to treat FPs as free. They are free only until one
lands on an annotated object, and the counted fraction rises with annotation density:
on this project, 2,000 forks per video produced 10 counted FPs on sparsely annotated
videos and 46–840 on densely annotated ones. Masking changes the *exchange rate* between
emitted and counted FPs. It does not change the arithmetic above, which is stated
entirely in counted ones.

## The companion failure

[[The Weight That Forbids The Answer]] is about auditing an objective's feasible set:
one coefficient made a structure strictly unaffordable, so the term scored zero. This
page is the next step along the same axis — once the structure becomes affordable, the
coefficient that made it affordable is also the one that decides *how many* you buy, and
the correct number is far smaller than it looks.

Two coefficients controlled that same decision here (`division_weight` and
`appearance_weight` both enter `division_weight − appearance_weight − edge_prob < 0`).
Auditing only the one named after the structure would have missed the other. **Enumerate
every coefficient that enters a decision, not the one that shares its name.**

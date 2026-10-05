---
title: Where Does The Biohub Gap Come From
tags:
- biohub
- cell-tracking
- kaggle
- query
- diagnosis
related:
- '[[Capacity Below The Positive Count]]'
- '[[Audit The Candidate Pool Before The Ranker]]'
- '[[Peak Prominence Separates Duplicates]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Break-Even Rises With Skill]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Where Does The Biohub Gap Come From

**Question.** We are at 0.909 on the leaderboard and rank 1 is 0.962. Two submissions moved
nothing. Where is the missing 0.053, and can a compact network bolted onto the existing pipeline
close it?

## Answer

**82% of the gap is the division term**, and it is a selection problem rather than a modelling
one.

`score = adj + 0.1·divJ`. Locally `adj` is 0.9273 and `divJ` is 0.2216. Emitting only the correct
division forks — verified end-to-end on all 159 videos by the organisers' evaluator — reaches
`divJ` 0.6585 with `adj` *rising* to 0.9284, for a total of 0.9942 against the shipped 0.9495.
That is **+0.0437 of score in division selection alone**, against a 0.053 gap.

| source | available | confidence |
|---|---|---|
| **division selection** | **+0.0437** | verified by the official scorer |
| detection (edge term) | +0.0412 | measured conversion so far ~15% |
| edge threshold | +0.0093 | measured |
| edge re-ranker | +0.0035 | measured |
| candidate generation | +0.0018 | measured |

## Can a compact network close it?

Partly, and it is smaller than expected. The ceiling is real but the pool it lives in is
brutal — 81 true forks among 11.8M candidates. Under grouped cross-validation the capacity ladder
selected **logistic regression, 30 parameters**, which beat a 2,049-parameter MLP by 32%
([[Capacity Below The Positive Count]]). With 81 positives in the entire dataset, that is the
model the data supports.

The binding constraint is not model capacity but the **candidate gate**: `allow_steal=False`
blocks 34 of the 81 true forks, and every geometric relaxation combined is worth +3
([[Audit The Candidate Pool Before The Ranker]]).

## Can FP and FN be driven to zero?

No, and the reasons are specific rather than general caution:

- 42 of 123 divisions are gone before any selector sees them — 31 to missed daughter detections,
  16 to the candidate generator.
- 449 of 454 metric-visible edge false positives touch detections sitting **on real cells**,
  median 7.20 µm from the nearest true cell. This is a resolution limit, not a threshold.
- Ground truth scored against itself is **1.1911** of a 1.2 theoretical maximum.
- The best of 2,485 teams scores 0.962.

The verified reachable target is **0.954** — above rank 5, below rank 1. Beyond that requires the
detector, where the only unclosed mechanism is
[[Peak Prominence Separates Duplicates]].

## Method note

Every number here comes from the organisers' evaluator, not from a reimplementation. The cycle
also corrected two of its own figures — a ~30× overstatement of division false positives from
[[Sparse-GT Metric Masking]], and a stale break-even constant
([[Break-Even Rises With Skill]]) — both caught by reconciliation against that evaluator rather
than by inspection.

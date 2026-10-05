---
title: Capacity Below The Positive Count
tags:
- modelling
- capacity
- overfitting
- rare-events
- cell-tracking
- methodology
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Selection Regret Is The Validation Number]]'
- '[[Minimum Detectable Effect Gate]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Capacity Below The Positive Count

When the positives are counted in dozens, the model's parameter count belongs in the same
neighbourhood — not because small models are virtuous, but because anything larger has enough
freedom to encode *which recording each example came from* and will report that as skill.

## The measurement

Ranking division-fork candidates in the [[Biohub Cell Tracking Competition]], with **81 positives
in the entire dataset** and 29 features, under grouped cross-validation split by video:

| model | parameters | out-of-fold divJ |
|---|---|---|
| **logistic regression** | **30** | **0.1538** |
| MLP 16 | 497 | 0.1217 |
| MLP 32×32 | 2,049 | 0.1161 |

Monotonically decreasing in capacity. The two-layer network — the default reach for "add a small
neural network" — was the **worst** of the three, and the linear model beat it by 32%.

This was not a close call requiring a significance test. It reversed the design: the brief
specified a 22→32→32→1 MLP and the capacity ladder selected a single layer, so the "compact neural
network" turned out to be compact to the point of being a linear model.

## Why the ladder must be run, not reasoned

The rule "smallest model within noise of the best wins" is only meaningful if the ladder is
actually climbed on identical folds. Reasoning about capacity from the positive count gives the
right *direction* and no threshold: it does not tell you whether 500 parameters is fine and 2,000
is not, and the answer is dataset-specific. Three fits on the same splits cost minutes and settle
it.

The corollary is that the ladder is part of the build, not a footnote to it — and its result is
reportable whichever way it lands. A ladder that selects the largest model is equally informative;
one that is skipped leaves the capacity choice as an unexamined assumption sitting underneath
every downstream number.

## The check that makes grouped CV trustworthy

A grouped split can silently leak. The test that pins it: give the model **nothing but one-hot
group identity** and a label that is an independent coin flip per group. In-fold this is perfectly
learnable; out of fold it cannot be, because the held-out group's flip appears in no training row.

```
video identity is learnable in-fold (1.000) and useless out of fold (0.166)
```

An implementation that leaks rows across the split scores near 1.0 on the second number. This is
cheaper than reasoning about the splitter and catches the failure that reasoning misses. A first
version of this check was itself wrong — it used a label that was a monotone function of the group
id, which *is* generalisable across groups, so a correct splitter scored 1.0 and the test failed.
The independent-coin-flip label is what makes the quantity un-inferable from the training groups.

Related: [[Selection Regret Is The Validation Number]] for choosing *between* configurations under
the same scarcity, and [[Minimum Detectable Effect Gate]] for whether the resulting difference is
measurable at all.

---
title: Selection Regret Is The Validation Number
tags:
- validation
- overfitting
- methodology
- competition
- statistics
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[The Sample Is The Objective]]'
- '[[Tuned On A Stand-In]]'
created: '2026-08-22'
sources:
- biohub-lobo-transfer
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Selection Regret Is The Validation Number

When you report the best of many configurations, the reported number is not an
estimate of performance. It is **the maximum of a set of noisy estimates**, and the
maximum of noise is positive. The usual response — hold out data and report the
held-out score — answers a different question than the one that matters.

The question that matters is: **would I have chosen the same configuration if I had
tuned somewhere else, and what did choosing wrong cost me?**

That is *selection regret*:

```
selected  = argmax over configs of  score(config) on the TUNING split
regret    = max over configs of score(config) on the HELD split
          - score(selected)             on the HELD split
```

Regret is zero when the choice transfers, whatever the absolute scores do. It is the
quantity a second, unseen split will actually charge you for.

## Decompose the optimism, or it tells you nothing

The naive statistic is `optimism = score(selected on tune) − score(selected on held)`.
It confounds two unrelated things: selection bias, and the two splits simply being
different difficulties. Separate them by comparing against the **median** configuration's
own tune-versus-held gap, which carries the difficulty alone:

```
selection share = optimism − median gap
```

If the selection share is near zero — and especially if it **changes sign** between
symmetric folds — the whole gap was difficulty, and the tuning is not overfitting.

## The instance

[[Biohub Cell Tracking Competition]]. Every constant in the pipeline — an edge
threshold, four bridge gates, fork weights — was an argmax over configurations
evaluated on the same 159 videos it was then reported on. The competition scores on a
private split.

The only measurable distribution shift was the acquisition batch, and it was known to
be large: the failure recorded in [[The Sample Is The Objective]] happened because the
first 25 videos sorted are all one batch, where a knob worth +0.0222 was worth +0.0053
on the pool. Holding a batch out is therefore the strongest available test.

Result over 12 configurations, both directions:

| | hold 44b6 | hold 6bba |
|---|---|---|
| **regret** | **+0.0000** | **+0.0000** |
| optimism | −0.0042 | +0.0042 |
| median config's gap | −0.0055 | +0.0055 |
| selection share | +0.0013 | −0.0013 |
| Spearman(tune, held) | +0.801 | +0.801 |

The configuration chosen by tuning on one acquisition is also the best on the other.
The selection share is a tenth of the raw optimism and **changes sign between folds**,
which is what noise around zero looks like rather than bias.

## Why this is worth doing before anything expensive

It is free — every configuration has already been scored per-video — and it gates the
interpretation of everything downstream. A large regret would mean the priority is
robustness, not more levers, and no amount of new modelling would be trustworthy until
it shrank. A zero regret licenses spending GPU hours on the next idea.

## What it does not test

Only what **you** chose. In the instance above the public detector weights were trained
on all 199 videos, so no split constructible from those videos makes the detector naive
about either batch. That contamination is real, costs ~800 GPU-hours to remove, and has
to be stated rather than absorbed into a split that does not remove it. See
[[Tuned On A Stand-In]] for the failure mode when that distinction is dropped.

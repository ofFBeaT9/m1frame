---
title: Contamination Confounded With Batch
tags:
- validation
- contamination
- experiment-design
- failure-mode
- cell-tracking
related:
- '[[The Sample Is The Objective]]'
created: '2026-08-29'
sources:
- biohub-limits-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Contamination Confounded With Batch

A "contamination-free" evaluation pool is only worth what its *composition* is worth. If the
videos the model never trained on happen to be exactly the videos from one acquisition
batch, then the clean pool and the batch are the same set, and no measurement taken on it
can tell the two apart.

Measured on this project's own pools:

```
full159 :  57 x 44b6  + 102 x 6bba
clean   :  39 x 44b6  +   0 x 6bba
```

**Every contamination-free video is `44b6`; every contaminated video is `6bba`.** The
"clean" pool is the 44b6 batch wearing a different name.

## Why it matters more than it looks

The project used that pool for its single most decisive negative result: a fine-tuned
checkpoint scored `adj` **0.9107** against the base checkpoint's **0.9239** on the 39 clean
videos, and fine-tuning was closed on the strength of it. Under the confound that result
supports two incompatible readings equally well:

* fine-tuning on this data degrades the model; **or**
* the fine-tune learned 6bba and does not transfer to 44b6.

The second is an ordinary domain-shift result and says nothing about whether training can
improve the detector. A whole research direction was closed on a measurement that cannot
distinguish them.

The same confound propagates to every ceiling computed on either pool. Re-running the
official error budget on the clean 39 gives edge **TP 9,804 / FN 513 / FP 499** — an FN rate
of **4.97%** against full-159's **3.08%**. That is either "contaminated numbers understate
the true error" or "44b6 is harder", and the pools cannot say which.

## The test

Before trusting a clean-pool result, **tabulate the clean pool against every grouping
variable you have** — acquisition batch, imaging session, specimen, annotator, date. If any
grouping is (near) perfectly predicted by clean-vs-contaminated, the pool measures that
grouping too, and every conclusion drawn from it is a joint claim about both.

The fix is not a better statistic. It is a pool that crosses the grouping: hold out some of
each batch, so that "unseen" and "different batch" stop being the same variable. Where no
such pool can be built — because the contamination was inherited with a public checkpoint,
as here — the honest move is to report the ceiling as **provisional** and say which two
explanations remain live.

Related to [[The Sample Is The Objective]]: there the lesson was that a weighted mean over a
different sample is a different objective. Here it is sharper — a *subset chosen by
contamination* is a subset chosen by whatever else correlates with it.

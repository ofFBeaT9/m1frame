---
title: Record The Denominator
tags:
- methodology
- provenance
- sampling
- failure-mode
- cell-tracking
related:
- '[[The Sample Is The Objective]]'
- '[[Minimum Detectable Effect Gate]]'
- '[[Extending A Pool Forces A Refit]]'
- '[[Score The Set That Is Scored]]'
- '[[Biohub Cell Tracking Competition]]'
created: '2026-08-30'
sources:
- biohub-exec-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Record The Denominator

A count without its denominator is not a measurement. It is a number that will be read as
whatever scale the reader assumes, and the reader will assume the largest one available.

## The case

An official error budget was computed, reconciled **exactly** to the organisers' evaluator,
written into the project tracker, and used for months to order every priority:

```
edge TP 15,532   FN 494   FP 454
```

Re-run on the full 159-video pool it does not reproduce — the real totals are
**TP 95,832 / FN 4,153 / FP 3,892**, 6.2x larger. Re-run on `c03_d30`, a **20-video chunk**,
it reproduces **exactly, all four counts**.

The budget was measured on **12.6% of the evaluation pool** and recorded as the pool's. Every
derived ceiling — detection +0.0412, threshold +0.0093, solver +0.0035, candidate generation
+0.0018, divisions +0.0008 — inherited the scale error. Corrected, detection is **+0.0548**,
which is larger than the entire gap to the leaderboard leader, and that is a different
strategic situation from the one the project believed it was in for months.

## The wrong diagnosis, which is half the lesson

The first explanation offered was **artifact drift**: the prediction directory must have been
regenerated after the measurement, so a correct number silently expired. It is a plausible
mechanism, it has a satisfying moral, and it was wrong. Checking mtimes settled it in one
command — every file in that directory, down to the zarr chunk level, predates the
measurement. Nothing drifted.

The instinct to reach for a mechanism that makes the error nobody's fault is worth resisting.
The actual cause was ordinary: a number was measured on a chunk and written down as if it
were the pool.

## The guard

**Every recorded count carries its denominator in the same line.** Not the artifact path, not
a digest, not an mtime — those help, and none of them would have caught this one. The
denominator would have:

> edge FN **494 of 16,026 scored edges, 20 videos (`c03_d30`)**

A reader who knows the pool holds ~100,000 scored edges sees the inconsistency instantly,
without re-running anything, without access to the artifact, and years later.

For a rate, record the numerator and the denominator, never the ratio alone. For a score,
record the sample's size and total weight — see [[The Sample Is The Objective]]. For a delta,
record the MDE of the sample it was measured on — see [[Minimum Detectable Effect Gate]].
And when a delta spans a change of sample, record which part of it belongs to the sample and
which to everything else that had to change with it — see
[[Extending A Pool Forces A Refit]], where 81% of a drop attributed to new data turned out
to belong to the refit the new data forced.

**And before any of that, check the denominator was the right one to compute over at all.**
Every guard on this page makes a number a good estimate *of itself*; none of them asks
whether it estimates the target. In this project the answer was no — the pool carried
99,985 edges and the leaderboard scored 2,127 of them. See
[[Score The Set That Is Scored]].

## Why it survived so long

It was **internally consistent** — it reconciled to the evaluator on its own sample, so it
passed every check anyone thought to apply. It was **load-bearing**, so it was quoted
continuously, and repetition reads as confirmation. And the project had already made the
same sampling error five separate times in other contexts (`--limit 25`, head slices of a
sorted pool, a batch-confounded clean pool) without recognising that the error has one shape
and therefore one guard.

## The same failure inside a loss function

The rule is usually applied to counts. It applies just as hard to a **mean**, and there the
denominator is invisible by construction.

In [[Biohub Cell Tracking Competition]] a training run reported an edge loss of **0.0002**,
flat, even after the competing detection loss was cut twentyfold. That was written down as
*"the edge head is at its capacity for this architecture and data, not merely untrained"* —
and it became the strongest argument against spending the remaining GPU budget on that head.

The loss is a mean over every candidate parent-child pair, and a child has roughly **360**
candidate parents of which about five are genuine contenders. A model that is right about the
355 trivial ones and a **coin-flip on the five that decide the answer** reports a near-zero
mean. The number was small because of what it was divided by.

Measured directly, on a dump low-threshold enough to approach the real population: restricting
to each child's five nearest contenders raises the loss per term **2.6×**, and top-1 among
those contenders is **55.7%** — the model picks the wrong parent 44% of the time on exactly
the decisions the score is made of. Not a capacity ceiling. A denominator.

**The diagnostic:** when a metric is suspiciously flat or suspiciously small, ask what it is
averaged over and whether the interesting cases are a minority of that set. If they are,
recompute on the subset that carries the decision before concluding anything about capacity,
convergence, or saturation.

**And the trap has a second floor.** The first attempt at this measurement used the production
candidate dump, which is already thresholded to ~1.6 candidates per child. A five-nearest gate
over 1.6 candidates is the identity function, both arms returned the same number, and the
script printed a confident verdict from an experiment that had varied nothing. *Checking a
denominator requires checking the denominator of the check.*

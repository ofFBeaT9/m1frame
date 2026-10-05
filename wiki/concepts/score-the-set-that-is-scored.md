---
title: Score The Set That Is Scored
tags:
- evaluation
- methodology
- competition
- measurement
- cell-tracking
- correction
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Record The Denominator]]'
created: '2026-08-30'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Score The Set That Is Scored

Before optimising anything against a leaderboard or a benchmark, establish **exactly which
rows are scored and how they are weighted**, and make the local harness compute *that*
quantity. A local pool that is larger, broader or more balanced than the scored set is not
a conservative estimate of it. It is a different question, and improvements to one need not
transfer to the other at all.

## The case study that produced this page was itself an instance of the error

**Read this before the example below.** The page's own author, in the
[[Biohub Cell Tracking Competition]], read `sample_submission.csv` as the scored manifest.
It is a **format sample**. The competition re-runs the submitted notebook against a
**hidden test set of unknown size**, which the project's own submission notebook states in
plain English — and which the author never opened. Rule 1 below says *"not the data
description — the actual file the grader consumes"*; `sample_submission.csv` is not that
file either.

So the worked example that follows is **retracted as a finding about this competition**. It
is kept because it is a near-perfect demonstration of the failure mode: every number in it
is real, internally consistent, and computed with care, and the whole edifice rests on an
unchecked assumption about what the grader reads. A local pool being the *wrong* estimator
and a local pool being *believed* to be the wrong estimator produce identical-looking
tables.

The rule at the bottom stands. The illustration is a cautionary tale about applying it
carelessly, not evidence for it.

## The measurement (RETRACTED — see above)

In the [[Biohub Cell Tracking Competition]] the project spent months optimising against a
159-video pool, later extended to 199, and built its entire decision apparatus on it —
minimum detectable effects, error budgets, oracle ceilings, go/no-go gates.

The competition's `sample_submission.csv` is **890 bytes and 21 rows**. It names **four
datasets**. Ground truth for all four was available locally the whole time:

| | scored set | local pool |
|---|---|---|
| videos | **4** | 159 |
| GT edges | **2,127** | 99,985 |
| GT divisions | **3** | 123 |

The scored set is **2.1%** of the edges the project measured on. `adj_edge_jaccard` is a
per-video **size-weighted** mean, so two of the four videos carry ~96% of it, and the other
two contribute 50 and 49 edges each — about 2.3% apiece.

**Nothing in the project's records had ever stated this.** The file that settles it takes
one second to read.

## What it invalidated

* **Every MDE.** 0.0054 was computed by bootstrapping 159 videos. The board resamples four.
* **Every ceiling.** "+0.0548 detection", "+0.0437 division", "+0.0170 duplicates" are all
  measured over 99,985 edges. Their value on the board is whatever they happen to be worth
  on 2,127.
* **The whole division programme.** `division_jaccard` carries weight 0.1 and is decided by
  **three events**, all in one video. The project ran multiple full cycles on fork rankers,
  mitosis classifiers, fork oracles and division bridges, tuned against 123 divisions.
* **The fork policy, concretely and in the wrong direction.** The shipped bridge emits **25
  forks** on a scored video that has **zero** ground-truth divisions and 50 GT edges, and 13
  on another that also has zero. Every one is a false positive against a term with three
  possible true positives.

It also explains a long-standing puzzle it was never connected to: the division bridge
measured **+0.0215 local and −0.0047 on the real board**. Over three events, that is not a
transfer failure — it is the expected behaviour of a statistic with a denominator of three.

## Why it survived so long

The local pool was *better* by every instinct that usually serves: larger, stratified across
both acquisition batches, digest-frozen, bootstrapped, guarded against head slices. Every
one of those virtues is about making the local number a **good estimate of itself**. None of
them asks whether it estimates the target.

And the discrepancy is invisible from inside. A 159-video mean and a 4-video weighted mean
both look like "the score". They differ by 0.04 here, which reads as a modelling gap, a
generalisation gap, contamination — every explanation the project reached for, each of which
was investigated at length and eliminated. The one that fits was in a 21-row file.

## And the pool you tune on must not be the pool that is scored

The obvious response to "the board is four videos" is to re-tune every knob on those four.
Here that is **tuning on the test set**, because the scored videos sit in the training pool
with ground truth attached. It was tested rather than argued about, on a knob combination
that a four-video sweep liked:

| pool | shipped | candidate | delta | pool MDE | verdict |
|---|---|---|---|---|---|
| the 4 scored videos | 0.9258 | 0.9298 | **+0.0040** | 0.0069 | not resolved — noise |
| **30 comparable non-scored videos** | **0.8808** | **0.8732** | **−0.0075** | **0.0061** | **resolved — a real loss** |

The candidate that gained on the scored set **loses, significantly, on videos matched to it
on the statistic that distinguishes them.** Shipping it would have cost score. A four-video
pool cannot resolve anything below 0.0069, and two of those four carry 50 and 49 ground-truth
edges between them.

**Diagnose on the scored set. Validate on a matched set that is not scored. Never tune on
the scored set.** Knowing exactly what is graded is worth a great deal; it is also the
fastest available route to fitting four videos and calling it progress.

## The rule

1. **Read the submission format and the scored manifest first.** Which ids, which rows, how
   many. Not the data description, and **not the sample submission** — the actual thing the
   grader consumes. In a code competition that is the *notebook re-run*, and the sample
   submission tells you the schema and nothing whatsoever about the scored population.
   **Establish which kind of competition it is before anything else**, because it decides
   what "the scored set" even means.
2. **Compute the metric over exactly that set**, with its weighting, and make that the
   number every decision is quoted against. Keep the broad pool for diagnosis, never for
   go/no-go.
3. **Count the rare events in the scored set specifically.** A term with weight 0.1 and
   three positives is a lottery, not a lever, and should be priced as one.
4. **Check coverage before submitting**, and **find out what the grader does with an absent
   id** rather than assuming. Here it appears to *skip* it — a three-of-four submission
   scored 0.909 against a local three-video 0.9023, where zeroing the fourth would have
   given ~0.54. Skipping is the quieter failure: the score stays plausible, so nothing looks
   wrong, and the missing rows never announce themselves.

This is [[Record The Denominator]] one level up. That page is about writing down the
denominator of a number you computed. This one is about checking that it was the right
denominator to compute over in the first place.

---
title: Audit The Candidate Pool Before The Ranker
tags:
- methodology
- evaluation
- candidate-generation
- oracle
- cell-tracking
related:
- '[[The Weight That Forbids The Answer]]'
- '[[Biohub Cell Tracking Competition]]'
- '[[Oracle Ceiling Before Model]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Audit The Candidate Pool Before The Ranker

Before improving how a system *chooses*, measure what it is choosing *from*. A ranker cannot
select an option its candidate generator never proposed, so the number of correct answers present
in the pool is a hard ceiling on every ranking method — learned, hand-written, or exhaustive.

[[The Weight That Forbids The Answer]] makes this point about an **objective**: a fork the ILP was
priced never to take. This is its sibling for the **candidate set**: a fork nobody ever offered.

## The measurement

For the [[Biohub Cell Tracking Competition]]'s division bridge, enumerating every proposal the
system could make and labelling each against the official matching produced a funnel:

```
123  ground-truth divisions
123  parent detected and matched
 92  ...and both daughters detected      (-31, the detector)
 91  ...and the solver linked one        (-1)
 75  ...and the other edge is a candidate (-16, candidate generation)
 46  ...and the pair is PROPOSED         (-29, THE BRIDGE'S OWN GATES)
 81  ...at relaxed gates                 (+35)
```

**The hand-written gates discarded more correct answers (29) than the detector (31) and the
candidate generator (16) individually** — and the system had absorbed months of work on the
ranking that operates *after* those gates, where only 7 divisions remained to be won.

## Attribute to a specific gate, not to "the gates"

"The gates are the constraint" is not actionable. Relaxing one axis at a time, cumulatively, and
reporting recall **beside pool size** is:

| rung | true forks | pool | ×pool |
|---|---|---|---|
| shipped | 46 | 106,559 | |
| +asym 1.0 | 47 | 272,953 | 2.6 |
| +gate 20 µm | 47 | 295,825 | 1.1 |
| +travel 12 µm | 47 | 587,345 | 2.0 |
| +top_k 5 | 49 | 748,737 | 1.3 |
| **+allow_steal** | **81** | 11,805,917 | **15.8** |

Every geometric relaxation bought **+3 answers for a 7× haystack**. One structural gate bought
**+32**. Without the ladder the natural move — "loosen the geometry" — spends the entire budget on
the axis that has none.

## The pool size is half the result

Recall alone is a trap. A rung that doubles the correct answers while multiplying the pool by 16
has made the ranking problem *harder*, and on a Jaccard-shaped metric the extra false selections
are charged. Report the two together and compute the **required lift** — the precision the ranker
must reach against the pool's base rate — before deciding the pool is usable.

Here: 81 true among 11.8M is a base rate of 0.0007%, and the measured best learned ranker reached
5.6% of the ceiling on it. The ceiling was real; the pool it lived in was not rankable. The
correct response was to find the smallest rung containing most of the answers, not the largest.

See [[Oracle Ceiling Before Model]] for the control that turns the pool audit into a number the
official evaluator will vouch for.

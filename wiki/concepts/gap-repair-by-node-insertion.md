---
title: Gap Repair By Node Insertion
tags:
- tracking
- metrics
- cell-tracking
- graph-repair
- competition-design
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Calibrated Detector Stand-In]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Tuned On A Stand-In]]'
created: '2026-08-15'
sources:
- biohub-kaggle-winning-strategy-doc
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Gap Repair By Node Insertion

When a tracker misses a detection, the track breaks and **two** edges are lost — the one arriving
at the missing node and the one leaving it. The obvious repair is to bridge the hole with a longer
edge from `t` to `t+2`. Under an edge-Jaccard metric that checks temporal adjacency, that repair is
worth **exactly nothing**.

## The mechanism

The [[Biohub Cell Tracking Competition]] scorer filters the predicted edge list before any matching
happens:

```python
# metrics.py:85-87
.filter(pl.col("_target_t") - pl.col("_source_t") == 1)
```

A `t → t+2` edge is silently deleted. It is not penalised, it is not counted, it simply does not
exist. Every strategy document that proposes "bridge the gap" is proposing a no-op against this
scorer, and the no-op is invisible because the submission is accepted and scored normally.

The repair that works is to **insert the missing node**. Place a node between the two loose ends at
`t+1`, link `t → new → t+2`, and both edges are restored as `Δt == 1`. If the inserted node lands
within the matching radius of the cell that was actually missed, both become true positives instead
of two false negatives. For a span of 3 the same operation inserts *two* nodes and three edges.

## What it is worth

Measured on 40 held-out videos with a [[Calibrated Detector Stand-In]] and the organisers' own
scorer, through a real submission CSV round-trip:

| configuration | score |
|---|---|
| gate 12 µm, no bridging | 0.8468 |
| + bridge 6 µm | 0.9168 |
| + bridge 10 µm | 0.9314 |
| + bridge 14–32 µm (plateau) | ~0.9346–0.9393 |
| + span 3 rather than span 2 | 0.9460 |

The gate curve **plateaus** rather than climbing without bound, which is the check that distinguishes
a real effect from a degenerate one: if score rose monotonically with the gate, the operation would
be exploiting the metric rather than repairing tracks. Span 3 beats span 2, and span 4 and 5 are both
worse, so the span optimum is interior too.

## Two things that keep it honest

**Inserted nodes are not free.** They enter `N_pred` and pay the node-count penalty, which has no
upper clip. The measured penalty stayed at ×1.000 because insertions are a small fraction of a node
budget already close to target — that is a property of the operating point, not of the operation.

**The false-positive rate cannot be measured naively.** Under [[Sparse-GT Metric Masking]] most
inserted nodes sit beside real but unannotated cells and are invisible to the metric. Counting them
as false positives measures annotation coverage, not error. The correct audit reproduces the
scorer's own visibility rule — `pred_valid = out_valid(source) OR in_valid(target)` — and reports
the hit rate only among insertions where one of the two joined ends matched an annotated node, with
the rest reported separately as blind.

## The caveat that has not been retired

A stand-in that drops cells as independent Bernoulli events is the easiest possible world for this
operation: every gap is a lone hole in an otherwise intact neighbourhood. Real detector misses
cluster in dim and dense regions and persist across frames, producing whole neighbourhoods of loose
ends with several plausible partners each. The gate also scales with span, so a span-3 bridge at
18 µm admits pairs 36 µm apart against a measured within-frame nearest-neighbour median of 24.9 µm —
comfortably far enough to join the wrong track. Treat the numbers above as an upper bound until they
are reproduced with a real detector.

## Measured on a real detector: +0.0135, by a different mechanism than advertised

The stand-in measurement that motivated this page — **+0.1033**, edge FN 879 →
193 for ~360 insertions — held up in direction and rank and nowhere else. On
real det03 detections over 40 held-out videos, isolated by a single-flag
ablation (`G4-106` vs `G4-107`, everything else identical):

| | with bridge | without | Δ |
|---|---|---|---|
| edge Jaccard | 0.7700 | 0.7542 | **+0.0158** |
| edge TP / FP | 24696 / 3175 | 24080 / 3030 | +616 / +145 |
| node penalty | ×0.9922 | ×0.9951 | −0.0029 |
| **score** | **0.7640** | 0.7505 | **+0.0135** |

**+0.0135, not +0.1033 — a 7.6× overestimate.** And the efficiency changed
character completely: **69 insertions per recovered edge** against the
stand-in's ~0.5, a 140× collapse. The optimum radius moved inward too, 8 µm
rather than 14, with the curve falling monotonically to 0.7188 by 24 µm.

The reason is [[Sparse-GT Metric Masking]]. Ground truth follows a handful of
cells through all 100 frames while the detector emits ~258 per frame, so almost
every inserted node lands on a track the ground truth never follows. Those
insertions are invisible to both edge terms and visible only in
`num_pred_nodes`, where they cost penalty. On the stand-in, detections *were*
the ground-truth geometry, so every gap was a gap in an annotated track and
every repair scored.

So the mechanism described above is right about *what a repair does* and wrong
about *how often a repair has anything to repair*. It still wins by a wide
margin — the 616 recovered edges are worth far more than the 0.0029 of penalty
the other 42,000 insertions cost — but it wins as a **cheap lottery ticket**,
not as the precise instrument the stand-in portrayed.

### What it displaced

The same three runs decompose the whole tuning gain, and gap repair is the only
part of it that improved the graph at all:

| change | edge J | score |
|---|---|---|
| threshold 0.03 → 0.1 and gate 8 → 6 | **−0.00002** | +0.0073 (pure node-penalty relief) |
| gap repair 8 µm / t+2 | **+0.0158** | +0.0135 |

Threshold tuning bought *nothing* in linking quality — TP fell 288, FP fell 381,
FN rose 288, and the Jaccard landed on the same four decimals. Its entire
contribution was emitting fewer nodes and being taxed less. See
[[Tuned On A Stand-In]] for why the stand-in could not have told us that either.

---
title: Peak Prominence Separates Duplicates
tags:
- detection
- nms
- bioimaging
- cell-tracking
- proposal
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Saturation Destroys Sub-Voxel Curvature]]'
- '[[Suppression Radius Below Matching Radius]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Peak Prominence Separates Duplicates

Two detections on one cell and two detections on two adjacent cells are **indistinguishable by
position and score**, which is everything non-maximum suppression keeps. What separates them is
the shape of the probability field *between* them — and NMS discards that the instant it reduces a
volume to a point list.

## The problem this answers

In the [[Biohub Cell Tracking Competition]], 449 of 454 metric-visible edge false positives touch
a spurious detection, and 43.7% of those duplicate a cell that already matched a different
detection. **8.4% of ground-truth cells carry more than one prediction.** Two interventions were
tried and both failed for the same underlying reason:

- **Raising the detection threshold** cannot reach them. A duplicate sitting on a real cell looks
  exactly as convincing as the detection that won the match.
- **Widening the NMS radius** deletes real cells faster than duplicates: measured −0.0090 with
  edge false negatives rising 494 → 664. The minimum ground-truth daughter separation is 2.87 µm,
  while duplicates sit at a median 7.20 µm from the nearest true cell — the duplicates are
  *further apart* than the closest genuine pairs. No isotropic radius separates the two
  populations.

Both are scalars applied uniformly. The discriminating quantity is not a scalar and is not a
distance.

## The mechanism

Two peaks from one nucleus ride a single noisy bump: the field between them stays high relative
to either peak. Two peaks from distinct nuclei sit on separate bumps with real background between
them, even at 2.87 µm. That is **peak prominence** — the standard tool for exactly this
discrimination, and it requires retaining the field, not the points.

For each surviving pair within roughly twice the pooling radius: sample the field along the
segment between them, take `prominence = saddle / min(peak_a, peak_b)`. A shallow saddle is one
cell; a deep saddle is two.

## It must be logits, not probabilities

A confident sigmoid saturates to 1.0, so a duplicate pair and a genuine pair read *identically
flat* in probability space even when their logits differ substantially. This is the same trap
recorded in [[Saturation Destroys Sub-Voxel Curvature]], where a parabolic offset fit silently
returned the voxel centre because a saturated probability has zero curvature — and where the logit
provably cannot be reconstructed after the clip.

So this is an **output-contract change** before it is an algorithm: the detector must emit the
pre-sigmoid volume, and it must survive past peak extraction. The same retained tensor also pays
for a targeted low-threshold rescan around parents that already have one assigned child, aimed at
the divisions lost to missed daughters.

## Status — MEASURED 2026-08-30, and the population is nearly empty

**Proposed, not measured** was the status until 2026-08-30. The mechanism above is still
correct as physics. It is aimed at a population that the suppressor had already removed.

The logits were reached exactly as this page proposed — the production detector's detection
half re-run with the pre-sigmoid volume retained, emitting a detection set **identical** to
the shipped candidates on every video, no retraining. The saddle depths came out. Then the
population was counted, on all 159 videos, against the 1,677 duplicates the +0.0170 oracle
deletes:

| separation to the nearest other detection | duplicates | share | reachable gain |
|---|---|---|---|
| within 3.25 µm — *"roughly twice the pooling radius"*, this page's own rule | **11** | **0.7%** | **+0.0001** |
| within 7.0 µm — the metric's matching radius | 977 | 58.3% | +0.0099 |
| within 14 µm | 1,677 | 100% | +0.0170 |

**Eleven pairs in 2.65 million detections.** The 3×3×3 max-pool acts at ±1.625 µm and the
metric matches at 7.0 µm, so every surviving duplicate sits in the gap between the two
radii, where the peaks are genuinely separate maxima and there is no shallow saddle to
find — see [[Suppression Radius Below Matching Radius]].

A second premise also fails: this page assumes the duplicate is the weaker peak. One-to-one
matching assigns on **distance**, not confidence, so the detection that loses the annotated
cell is frequently the stronger one.

What survives: the output-contract argument is exactly right and was validated — the
pre-sigmoid volume is reachable with zero retraining, and the same retained tensor is still
available for the low-threshold rescan around parents with one assigned child. What does
not: "the saddle between the peaks can tell one cell from two" is true and answers a
question this dataset almost never asks.

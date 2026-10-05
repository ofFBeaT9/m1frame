---
title: Localisation Line Undecided
tags:
- cell-tracking
- localisation
- detection
- synthesis
- negative-result
related:
- '[[m1frame]]'
- '[[Quadrature Fails On A Mixture]]'
- '[[Contamination Confounded With Batch]]'
created: '2026-08-29'
sources:
- biohub-limits-cycle
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Localisation Line Undecided

An [[m1frame]] cycle set out to convert **localisation precision** into score, on the strength
of a remembered anchor: *"exact endpoints instead of snapped candidates moves rank-1 from
0.8887 to 0.9881, +0.0994."* It ended having closed nothing and retracted two of the
project's standing beliefs.

## What was measured for the first time

The **production** detector's localisation error, 6,927 ground-truth-matched detections over
30 videos, one-to-one within the organisers' 7.0 um radius:

| | 3-D | Z | Y | X |
|---|---|---|---|---|
| sd (um) | rms **1.909** | **1.467** | 0.836 | 0.887 |
| median signed (um) | | 0.000 | 0.000 | 0.000 |

No systematic bias — de-biasing moves rms 1.909 to 1.907. **Z carries 59% of the squared
error**, and the error is a mixture rather than blur (see [[Quadrature Fails On A Mixture]]).

## Three retractions

**The +0.0994 anchor is stale.** It was measured on the retired gen-3 Hungarian-on-distance
linker over a DoG stand-in sitting at rank-1 0.8887. The current pipeline measures **0.9757**.
The lever was consumed by the cycles in between, and the memory that preserved it preserved
a number whose denominator had moved.

**The flag the plan was built on is wired to nothing.** `src/link.py --subvoxel parabolic`
exists, is implemented, and cannot change a submitted coordinate: production candidates come
from a vendored third-party predictor on a different code path. A CLI flag is not evidence
that a capability is reachable — trace it to the artefact before planning around it.

**"Training is closed" was over-generalised.** It rested on one fine-tune measured on a pool
that is perfectly confounded with acquisition batch ([[Contamination Confounded With Batch]]). The defensible claim is only that *this* fine-tune did not transfer from one batch
to the other.

## Where it actually stands

Sub-voxel refinement is worth somewhere in **+0.0038 to +0.0101 rank-1** depending on the
error model, against a pre-registered bar of 0.008 that sits inside the range. Reopening it
means editing vendored inference code, not flipping a flag, so its cost is no longer ~zero.

Two caveats bound everything above. The rank-1-vs-error **transfer curve was built on the
retired pipeline** and its slope has never been shown to carry to the learned-edge + ILP
linker; and the **rank-1 to score conversion is assumed, not measured**. Every localisation
figure in the cycle — including the ones used to argue for closing it — inherits both.

## The transferable lesson

The cycle's most valuable output was a self-inflicted catch: a decomposition was published
as a closure while a file in the same directory, written an hour earlier by the same author,
said in its docstring that the decomposition was invalid. **The council's independent red
team found it textually, not analytically** — it simply read both files. That is the
strongest argument this project has produced for keeping an adversarial reviewer that reads
the artefacts rather than the summary.

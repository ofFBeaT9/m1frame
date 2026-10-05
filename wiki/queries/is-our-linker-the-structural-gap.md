---
title: Is Our Linker The Structural Gap
tags:
- cell-tracking
- kaggle
- linker
- association
- localisation
- measurement
- decision
related:
- '[[Tracking Error Attribution]]'
- '[[Metric-Optimal Abstention]]'
created: '2026-08-13'
sources:
- biohub-linker-cycle-2026-08-13
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Is Our Linker The Structural Gap?

**Asked 2026-08-13**, at a measured 0.7089 on 40 held-out videos against a public leaderboard
whose lowest gold is 0.933.

> Our linker is Hungarian-on-distance. That's a 1990s tracker — no appearance model, no learned
> association, no multi-frame reasoning, and the flow head that was supposed to give it motion is
> dead. Teams at 0.94 are near-certainly using a learned association model. Is that the difference?

## Answer: no, and the margin is a factor of 21

The association hypothesis was built, run, and measured against the alternative it was competing
with:

| intervention | Δ rank-1 on held-out ground-truth edges |
|---|---|
| learned association cost (17 geometric features, GBT, calibrated) | **+0.0013** |
| + raw 5³ intensity-patch appearance | **+0.0047** |
| per-track velocity replacing global drift | **worse than assuming no motion** |
| **exact endpoint positions** | **+0.0994** |
| irreducible ambiguity remaining | 0.0119 |

The linker is not the gap. **Localisation precision is.** True inter-frame motion has a median of
1.036 µm once global drift is removed; the detector's localisation error is 1.68 µm per endpoint,
so √2 × 1.68 = 2.38 µm of noise across a pair. The noise is 2.3× the signal. No cost function can
resolve a 1 µm displacement through 2.4 µm of jitter, which is why every association intervention
returned approximately zero.

Of ~11 points of mis-ranking, ~10 are jitter and ~1.2 are genuine ambiguity. The learned model
was competing for 1.2 points and took 0.13 of them.

## How the question was settled cheaply

The method is generalisable and is written up as [[Tracking Error Attribution]]: use a classical
blob detector as a CPU-only stand-in for the trained network, attribute every ground-truth edge
to detection / gate / cost / solver, and validate the stand-in by checking its predicted
reproduction rate (0.7903) against the real system's (0.8034).

That diagnostic runs in 90 seconds while the GPU is busy training — which is exactly when it is
most valuable, because it can tell you the training is not the right thing to be doing.

## What it changed

- **A learned association model was cancelled after being built**, on its own measurement rather
  than on argument.
- The detector's **offset head** became the prime suspect: held-out error 1.68 µm is *worse* than
  the ~1.07 µm a correctly-chosen voxel centre gives free on a 1.625 µm grid, while the same head
  reaches 0.09 µm overfitting a single video. It is not generalising. A `--no-offset` A/B now
  exists to settle it.
- **Checkpoint selection came under suspicion.** Detector checkpoints are chosen by node recall;
  the metric pays for edges, and edges are localisation-limited. The best-recall checkpoint
  (epoch 1, recall 0.9472, err 1.89 µm) may score worse than the last (recall 0.9438, err 1.68 µm).
  The two objectives had never been checked for agreement.
- **Multi-frame reasoning was ruled out too** — not by argument but by the 1.2% ambiguity floor.
  There is nothing left for temporal reasoning to recover.

## What survived as unproven rather than refuted

[[Metric-Optimal Abstention]]. The rule is derived and self-tested, and the calibrated model
exists to apply it — but the simulation that found no gain covers only annotated sources with
detected successors, giving it a false-positive rate of 6.9% against the real system's 16.6%.
Most of the false positives abstention should catch were outside the test.

## Process notes

Two claims in this cycle's own roadmap were killed by its own gates: a "the gate is free, widen
it" assertion that contradicted a sweep this project had already run, and a mid-cycle reversal
that promoted multi-frame reasoning to the lead lever hours before the ambiguity floor
eliminated it. See [[Tracking Error Attribution]] for the coupling trap that produced the first.

The council did **not** run this cycle — three specialist subagents terminated on a usage limit
and an inline red team stood in. That is a recorded gap, not a substitution, and it landed on the
one cycle whose measurements overturned its own plan.

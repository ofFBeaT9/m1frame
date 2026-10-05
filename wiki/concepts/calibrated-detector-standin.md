---
title: Calibrated Detector Stand-In
tags:
- methodology
- evaluation
- simulation
- reproducibility
- cell-tracking
related:
- '[[Sparse-GT Metric Masking]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Calibrated Detector Stand-In

A pattern for scoring the *downstream* half of a pipeline while the *upstream* half is unavailable —
training on the only GPU, unimplemented, or simply too slow to iterate against.

Generate the upstream component's output synthetically, but with **its own measured error
statistics**, over the **real** downstream input. Then score with the real scorer.

## The construction

For a detection-then-tracking pipeline, the stand-in reads the real ground-truth graph and emits
detections at the trained detector's held-out numbers:

* node recall 0.9438 — drop annotated cells at the measured rate
* localisation error 1.68 µm — isotropic Gaussian, with the per-axis sigma inverted from the 3-D
  mean via `mean = 2σ√(2/π)`
* node count from the video's own metadata, so the node-count penalty is the one the real detector
  would face at the same operating point
* unannotated distractor tracks, because [[Sparse-GT Metric Masking]] means most detections are
  invisible to the metric but still compete for links

Everything downstream — the candidate graph, the solver, gap repair, division emission, the CSV
round-trip — is the production code path, scored by the organisers' own evaluator.

## What it buys

The graph half becomes iterable in seconds on a CPU. A four-axis sweep that would take a day of GPU
time takes ten minutes, and the code has executed end to end *before* the expensive run rather than
during it. It also makes the upstream/downstream split quantitative: with a detector at exactly the
measured recall and localisation error, the pipeline scored 0.9528 where the real system scores
0.7089 — so most of that gap is in the parts of detector error the stand-in does not model.

## What it costs, and the discipline required

The stand-in is optimistic in ways that must be enumerated rather than discovered later. Here:
Gaussian jitter with no duplicates and no wrong-cell locks; perfectly persistent distractors;
independent per-cell misses where real ones cluster. **Every number it produces is an upper bound**,
useful for ORDERING configurations and for catching code that does not work — never for quoting as
a score.

Two guardrails make that stick. Rows are tagged with a distinct model name and split identity, so the
experiment judge refuses to compare a stand-in run against a real one. And the optimism knobs are
parameters: turning clustering and churn *on* and re-running is how a headline gets stress-tested
instead of defended.

## The reproducibility trap

The stand-in derived its per-video seed from Python's built-in `hash(name)`. String hashing is
randomised per process unless `PYTHONHASHSEED` is set, so the noise realisation changed between
runs while looking perfectly deterministic *within* a run. The same configuration scored
`division_jaccard` 0.0455 in one sweep and 0.0000 in the next, and a threshold had already been
selected on the vanished realisation.

The fix is a stable hash (`zlib.crc32`). The generalisable rule: **a synthetic data source is an
experimental instrument, and an instrument whose calibration silently changes between sessions
invalidates every cross-session comparison made with it.** Assert seed stability as a test, not as
an assumption.

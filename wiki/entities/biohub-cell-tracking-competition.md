---
title: Biohub Cell Tracking Competition
tags:
- kaggle
- cell-tracking
- bioimaging
- competition
- zebrafish
related:
- '[[Sparse-GT Metric Masking]]'
- '[[Submission Graph Legalisation]]'
- '[[Biohub Leaderboard Shock]]'
- '[[Minimum Detectable Effect Gate]]'
created: '2026-08-09'
sources:
- biohub-kaggle-winning-strategy-doc
page_type: entity
confidence: high
---

# Biohub — Cell Tracking During Development

A Kaggle competition run by CZ Biohub: **detect and track zebrafish cells through 3D space and
time**, reconstructing lineages including every division. Launched 2026-06-29, **$60,000** prize
pool, entry deadline **2026-09-22**.

## Data

| Property | Value |
|---|---|
| Images | OME-Zarr, dimensions `(T, Z, Y, X)` |
| Voxel scale Z, Y, X | **1.625, 0.40625, 0.40625** µm/px — 4× anisotropy |
| Tracks | GEFF (`tracksdata`): nodes `(t,z,y,x)`, temporal edges; a division is one node at `t` with two targets at `t+1` |
| Ground truth | **Sparse** — only a subset of cells is annotated per video |
| Test set | `.zarr` only; no GT geff is given to competitors |
| Submission | CSV (converted from geffs) |

## Scoring

```
score = adj_edge_jaccard + 0.1 · division_jaccard
```

The definition is deceptively short and the details carry most of the strategy — see
[[Sparse-GT Metric Masking]] for the false-positive semantics and the node-count penalty, and
[[Submission Graph Legalisation]] for the scorer's silent graph repairs.

Node matching is a per-frame optimal bipartite assignment capped at **7.0 µm**. Against the
Z spacing of 1.625 µm that is only ~4.3 voxels of tolerance in Z versus ~17 in XY, so **Z
localisation is the binding constraint**, not XY.

## Official baseline

`royerlab/kaggle-cell-tracking-competition` ships a 3D U-Net with temporal attention for
detection plus a cross-attention transformer for pairwise linking, trained with sparse
supervision (only annotated edges backpropagate). The repository states the released baseline
was **not trained to convergence**.

## Why it is hard

Multi-hypothesis tracking under sparse supervision, at a scale where the optimiser can become
the bottleneck, with a metric whose structure rewards things the obvious pipeline does not
optimise.

Our first submission, 2026-08-18, scored **0.898** (rank 1124 / 2485) against a local
measurement of 0.9351 — the postmortem is [[Biohub Leaderboard Shock]], and the number
that reframed the project is [[Minimum Detectable Effect Gate]].

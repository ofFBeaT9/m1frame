---
title: Biohub Kaggle Winning-Strategy Document
tags:
- kaggle
- cell-tracking
- competition
- strategy
- source
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Persistent Topological Laplacian]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Submission Graph Legalisation]]'
- '[[Biohub Competition Strategy Decision]]'
created: '2026-08-09'
page_type: source
confidence: high
sources: []
---

# Source — *Biohub Cell Tracking Winning Strategy, Critical Review & Execution Roadmap*

Bilingual (English master plan + complete Persian translation) strategy document, 21 sections,
prepared 2026-08-09, reviewed the same day. Full extracted text is archived as
[Raw source](../raw/sources/biohub-kaggle-winning-strategy-bilingual.md).

## What it is

A second-order document: it is itself a critique of an earlier proposal ("Advanced Computational
Architectures for 3D+Time Cell Lineage Reconstruction") for the
[[Biohub Cell Tracking Competition]]. Its central move is to demote a
[[Persistent Topological Laplacian]] module from production backbone to research agent, and to
argue for a metric-first, multi-hypothesis, GPU-efficient pipeline instead.

## Its claims, as stated

- Score = adjusted edge Jaccard + one-tenth of division Jaccard; node matching by optimal
  bipartite assignment at 7 µm.
- Edge quality is the dominant continuous target; division is a high-value structural target.
- Persistent Laplacian / TDA needs a pre-existing graph, so it validates rather than generates —
  run it in shadow mode, promote only on cross-validated gain.
- ILP should be sparse/windowed, not global; min-cost flow as fallback.
- Gap repair is a precision operation, gated on independent image evidence.
- Public notebooks around 0.911 / 0.950 / 0.965 (self-flagged as reconnaissance, not ground truth).
- A seven-week execution roadmap with a team-role split.

## What survived review

Its engineering instincts largely hold: multi-hypothesis candidates before committing to
segmentation, metric-first local CV, hybrid solving, conservative gap repair, and the §18
anti-pattern list. Its demotion of TDA is correct in direction.

## Where it fails

It never opens the "adjusted" in "adjusted edge Jaccard". Four structural properties of the real
scorer are absent from all 21 sections — see [[Sparse-GT Metric Masking]] and
[[Submission Graph Legalisation]]. Two of its concrete recommendations invert under the real
metric: aggressive hard-negative sampling (unsafe under sparse ground truth) and gap repair by
bridging edges (scores exactly zero). Its seven-week schedule also does not fit the 44 days that
remained at review time.

Adjudicated in [[Biohub Competition Strategy Decision]].

---
title: Submission Graph Legalisation
tags:
- metrics
- evaluation
- submission-format
- graph
- competition-design
related:
- '[[Biohub Cell Tracking Competition]]'
created: '2026-08-09'
sources:
- biohub-kaggle-winning-strategy-doc
page_type: concept
confidence: high
---

# Submission Graph Legalisation

A scorer that accepts a graph must decide what to do with a graph that violates the domain's
constraints. It has three options: reject, penalise, or **silently repair**. The third is the
most dangerous for a competitor, because the repair is invisible and its tie-breaks are usually
arbitrary.

The [[Biohub Cell Tracking Competition]] scorer silently repairs, and it tie-breaks on
`EDGE_ID` — that is, on **the order you emitted your edges**, not on your confidence.

## The three repairs

| Repair | Rule | Source |
|---|---|---|
| Non-consecutive edges | any edge with `t_target − t_source ≠ 1` is **dropped** | `metrics.py:85-87` |
| Out-degree cap | a node with >2 children keeps the **two lowest EDGE_IDs** | `metrics.py:140-153` |
| Merge collapse | several edges mapping to one GT edge keep the **lowest EDGE_ID** | `metrics.py:115-133` |

## Why this matters more than it sounds

**Gap repair by bridging scores exactly zero.** The intuitive fix for a one-frame detection gap is
an edge from `t` to `t+2`. That edge is dropped before scoring. Measured on synthetic sequences:

| Gap-repair variant | Score |
|---|---|
| do nothing | 0.6274 |
| bridge with a `t → t+2` edge | **0.6274** — bit-for-bit identical |
| insert the interpolated node, emit two consecutive edges | **0.7514** |

Same evidence, same intent, opposite outcome. A team can implement gap repair "correctly" by the
textbook and measure precisely no gain, with nothing in the metric summary to explain why.

**Emission order is free score.** Because ties resolve to the lowest ID, sorting edges
best-first before writing the submission was worth **+0.0149** in simulation — for a sort. The
symmetric rule: enforce the biological constraints yourself (out-degree ≤ 2, in-degree ≤ 1,
consecutive frames only) so the scorer never gets to choose for you.

## The general lesson

Read the scorer, not the scoring summary. Any evaluation code that *repairs* rather than
*rejects* invalid submissions encodes an implicit preference, and that preference is exploitable
— usually for free, and usually by whoever bothered to open the file.

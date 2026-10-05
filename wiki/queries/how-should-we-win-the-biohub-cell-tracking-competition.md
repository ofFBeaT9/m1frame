---
title: How Should We Win The Biohub Cell Tracking Competition
tags:
- query
- decision
- kaggle
- cell-tracking
- competition
related:
- '[[Sparse-GT Metric Masking]]'
- '[[Submission Graph Legalisation]]'
- '[[Biohub Competition Strategy Decision]]'
created: '2026-08-09'
sources:
- biohub-kaggle-winning-strategy-doc
page_type: query
confidence: low
legacy_confidence: medium-high
---

# Q: We have a strategy document for the Biohub cell-tracking competition. Execute it as written?

**A: No — its instincts are sound but it optimises a metric one level of detail above the real
one. Keep the architecture, replace the metric model, and spend the calendar on training the
existing baseline rather than on new ideas.**

The document's own strongest move — refusing to commit to a segmentation decision before
temporal evidence arrives — survives untouched. So does its demotion of topological methods, its
insistence on metric-first local CV, and almost all of its anti-pattern list.

What does not survive is anything downstream of the phrase "adjusted edge Jaccard", which it
never unpacks. Under [[Sparse-GT Metric Masking]], only predictions touching *annotated* cells
can be false positives, so the cost of an error depends enormously on where it lands — a far
false positive is 77–88× cheaper than a missed annotated cell. Under
[[Submission Graph Legalisation]], the scorer silently drops non-consecutive edges and
tie-breaks on emission order, so the document's gap-repair method scores exactly zero while a
one-line change to emission order is free score.

Three of its concrete recommendations invert: hard-negative sampling (unsafe under sparse GT),
gap repair as a precision operation (it is a recall operation here), and ILP as the primary
solver (min-cost flow already attains the same optimum for this problem shape).

Its seven-week schedule, contrary to an earlier reading in this cycle, **does** fit — the
terminal date is the final submission deadline of 2026-09-29, not the entry deadline a week
earlier.

The largest single lever nobody had named: the official baseline shipped trained for
`--epochs 3` and its own README calls it unconverged.

Full reasoning, evidence, and the day-by-day plan: [[Biohub Competition Strategy Decision]].

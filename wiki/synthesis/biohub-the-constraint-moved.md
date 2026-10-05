---
title: Biohub — The Constraint Moved
tags:
- biohub
- competition
- synthesis
- validation
- strategy
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Selection Regret Is The Validation Number]]'
- '[[Recheck Which Constraint Binds]]'
- '[[The Blend That Never Arrived]]'
- '[[The Sample Is The Objective]]'
created: '2026-08-22'
sources:
- biohub-lobo-transfer
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Biohub — The Constraint Moved

A day spent on the five remaining levers of the [[Biohub Cell Tracking Competition]]
produced one reassurance, one reordering, and one defect.

## The reassurance: the tuning is not overfitting

Leave-one-batch-out over 12 configurations gives **selection regret exactly 0.0000 in
both directions** — the configuration chosen by tuning on one acquisition batch is also
the best on the other, with Spearman +0.801. The ±0.0042 optimism is smaller than the
median configuration's own tune-versus-held gap and changes sign between folds, so it is
batch difficulty rather than selection bias. Method and caveats:
[[Selection Regret Is The Validation Number]].

This had been the outstanding caveat on every prior report, and it resolves favourably.
The detector's own contamination — public weights trained on all 199 videos — is
untouched by any split constructible here and remains stated rather than solved.

## The reordering: precision stopped being the constraint

`div_J = TP / (123 + FP)`. At the current 36 true positives, **zero** false positives
would be worth +0.0293 against a gap to first place of +0.055. Perfect precision is not
enough, so precision is no longer the binding term — recall is. See
[[Recheck Which Constraint Binds]] for the general form, which is that the break-even
rule `ΔFP/ΔTP > (123+FP)/TP` keeps giving sensible local answers long after the term it
governs has stopped mattering.

Three precision levers were measured against this, and all three behave consistently
with it:

| lever | result |
|---|---|
| geometric gates, 19 configurations | saturated at 36 TP / 115 FP |
| tabular ranker | AUC 0.9169, **1 TP** at matched budget |
| image classifier (new) | AUC 0.8477 standalone; **+0.0050 in composition** |

The image classifier is the first signal to clear break-even at all — `ΔFP/ΔTP = 6.9`
against 6.5, where every geometric tightening managed 2.0.

**And the projection built from that number was wrong by 13×.** It said +0.0003; gating
the bridge's forks on the parent's mitosis score measured **+0.0050** (36 TP / 115 FP →
35 / 51), and at the loosest gate **true positives rose** to 38 while false positives
fell. Candidate forks compete for nodes in `legalise`, so removing a false fork releases
a node a true one needed — a coupling no per-fork projection can represent. The ceiling
argument above survives; the *rate* at which precision converts to score does not.

The recall ceiling lives upstream: the proposal stage surfaces **41 of 123** divisions,
so no downstream filter can exceed 41. Only changes to candidate generation can move it,
which promotes the edge-activation change (a dividing parent's weaker edge has median
probability 0.494 against a 0.5 cut, so 51.4% fall below it) to the top of the queue.

## The defect: a knob that was never connected

`prob_weight` and the newly added `mitosis_weight` were applied to a ranking key that a
later stage in the same function then recomputed from geometry alone — dead under the
rank mode every registered run uses. Nothing measured was wrong, and only by luck: every
swept configuration used the hard gates, which take a different code path. Written up as
[[The Blend That Never Arrived]]. Found by reading, not by a test, and now guarded by
one.

## The methodological echo

A composition probe run on 48 videos reported the image classifier as **losing**
(`ΔFP/ΔTP` 5.9 against a break-even of 7.0); the same probe on all 159 reported it
**winning** (6.9 against 6.5). Sixteen matched divisions were not enough to get the sign
right. This is [[The Sample Is The Objective]] recurring in a new costume — caught this
time only because the frozen pool made the full-population comparison automatic rather
than optional.

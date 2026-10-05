---
title: Biohub Competition Strategy Decision
tags:
- kaggle
- cell-tracking
- competition
- strategy
- decision
- m1frame
related:
- '[[m1frame]]'
- '[[Biohub Kaggle Winning-Strategy Document]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Submission Graph Legalisation]]'
- '[[Persistent Topological Laplacian]]'
- '[[How Should We Win The Biohub Cell Tracking Competition]]'
created: '2026-08-09'
sources:
- biohub-kaggle-winning-strategy-doc
page_type: synthesis
confidence: low
legacy_confidence: medium-high
---

# Biohub Competition Strategy Decision (2026-08-09)

Full [[m1frame]] cycle over the [[Biohub Kaggle Winning-Strategy Document]]: BMAD plan, two QA
gates, a built-and-run scorer simulation, a three-lens council, and a red team with veto.

## Verdict

**Adopt the document's engineering instincts; replace its metric model, its training advice on
one point, its gap-repair method, and its calendar.** The document is a competent piece of work
that optimises a metric one level of detail above the real one. It never opens the word
*adjusted* in "adjusted edge Jaccard", and four structural properties of the actual scorer
follow from that omission — see [[Sparse-GT Metric Masking]] and
[[Submission Graph Legalisation]].

## What changed, and why it matters

| The document says | What the scorer actually does | Consequence |
|---|---|---|
| candidate burden is a general danger | FP-eligibility requires an endpoint matched to an *annotated* node | a far false positive costs **77–88× less** than a missed annotated cell |
| §6 aggressive hard-negative sampling | GT is sparse; the most cell-like unlabelled voxels are disproportionately real cells | mine easy negatives only; **ignore** cell-like unannotated regions |
| §11 gap repair is a precision operation | wrong repairs in unannotated space are invisible; right ones recover real edges | **repair is a recall operation** — the inversion below |
| §11 bridge the gap | non-consecutive edges are silently dropped | a `t→t+2` edge scores **exactly zero**; insert the node instead |
| §10 ILP primary, flow fallback | frame-to-frame linking with degree bounds is an integral polytope | flow/LAP *is* the ILP optimum; reserve exact search for contested clusters |
| §16 seven weeks | final submission 2026-09-29 = 51 days | the plan **fits** — an earlier reading of this cycle wrongly said it did not |

## The inversion worth remembering

Standard tracking practice, and the document, treat repair as something to gate hard. Under
this metric the opposite held, and it survived deliberate attempts to break it: a death process
was added so some gaps have no true continuation, a gate was built specifically to make
unconditional repair look bad, and the red team swept the death rate across six levels.
Unconditional node-insertion repair won at every level. The mechanism is the masking rule, not
biology — **change the mask and the recommendation reverses**.

## Priority order (measured, not asserted)

1. Recall on annotated cells — dominates everything by ~two orders of magnitude
2. Avoiding *contested* false positives (44–51× a far one) — i.e. **de-duplication**, not threshold level
3. Link correctness
4. Division precision over division recall (a false fork ≈ 1.8× a missed one)
5. Far false positives — nearly free, and never worth trading recall for

## On the topological module

The document demotes [[Persistent Topological Laplacian]] from backbone to research agent.
That direction is right and this cycle goes further: **cut it from the calendar entirely**.
Not because the mathematics is weak — this wiki's own PTL research found real software and a
cheap 3-invariant encoding that beats the full spectrum — but because it cannot fix the error
class that dominates the score, which is detection recall.

## Honest limits

Every quantitative claim comes from a re-implementation of the scoring *semantics* run on
*synthetic* graphs. The edge term was independently diffed against the real source and matches;
the division term is directional only. No competition data was available. The first action in
the plan is therefore to replace these curves with real ones from the official `evaluate.py`.

One ethical note the red team raised and this decision carries forward rather than buries: the
masking rule rewards inserting nodes precisely where nobody is checking. That is rules-compliant
and follows from the organisers' own published design, but it can make a submitted lineage graph
less trustworthy as science than its score suggests. Treat it as a deliberate choice.

Answers [[How Should We Win The Biohub Cell Tracking Competition]].

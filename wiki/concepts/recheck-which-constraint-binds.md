---
title: Recheck Which Constraint Binds
tags:
- metrics
- optimization
- strategy
- competition
- methodology
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Small-Denominator Terms Reward Precision]]'
created: '2026-08-22'
sources:
- biohub-lobo-transfer
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Recheck Which Constraint Binds

A metric with two error terms has, at any operating point, **one** of them binding. Which
one it is changes as you improve, and it changes silently — nothing announces the
crossover. Teams keep optimising the term that used to bind, and every further gain on it
is bounded by a ceiling nobody has recomputed.

The check is one line of arithmetic: **set the term you have been optimising to its
perfect value and see what the score becomes.** If perfect is not good enough, that term
is no longer the constraint, however much headroom it appears to have.

## The instance

[[Biohub Cell Tracking Competition]] scores
`adj_edge_jaccard + 0.1 · division_jaccard` with

```
division_jaccard = TP / (TP + FP + FN),    TP + FN = 123 always
                 = TP / (123 + FP)
```

For a long time false positives were enormous — one configuration ran 516 of them
against 42 true positives — so precision plainly bound, and the entire effort went
there: nineteen gate configurations, a learned tabular ranker, then an image classifier,
all aimed at removing false forks. The break-even rule was derived and used correctly:
removing forks pays only when `ΔFP/ΔTP > (123 + FP)/TP`.

Then false positives came down to 115 against 36 true positives, and nobody redid the
one-line check:

| TP | FP | `div_J` | contribution to score |
|---|---|---|---|
| 36 | 115 | 0.151 | +0.0151 |
| 36 | 20 | 0.252 | +0.0252 |
| **36** | **0** | **0.293** | **+0.0293** |

**Perfect precision is worth +0.0142 and the gap to first place is +0.055.** Precision
had stopped being the constraint some time earlier; recall had become it. Every
precision lever measured after that point was competing for a prize that was already
too small — which is exactly what they each returned: a few thousandths.

Worse, the break-even rule itself encodes the crossover and hides it. `(123 + FP)/TP`
**rises as FP falls**, so each successful precision improvement makes the next one
harder to justify.

## The correction that makes this precise

The instance above also produced the counter-example, and it is worth stating because it
bounds the claim. A per-fork projection said an image-based precision filter was worth
+0.0003. Measured end to end it was worth **+0.0050**, and at its loosest setting **true
positives went up** (36 → 38) while false positives fell.

The reason is that the filter sits upstream of a *competitive assignment* — candidate
forks contend for nodes — so deleting a false one can release a node a true one needed.
Precision work buys some recall for free, which no independent-scoring projection can
represent. See [[Small-Denominator Terms Reward Precision]] for the arithmetic that the
projection was based on and that this does not overturn.

So the rule is not "precision is worthless once recall binds". It is:

* the **ceiling** argument stands — at 36 true positives, zero false positives is worth
  +0.0293 against a +0.055 gap, so precision alone cannot close it;
* but the **rate** at which precision converts into score is higher than the arithmetic
  predicts whenever a shared-resource step sits downstream, and the only way to find out
  is to run it rather than project it.

## Why it is easy to miss

* The break-even rule keeps giving sensible local answers. It never says *"stop"*; it
  says *"you need a slightly better filter"*, forever.
* Precision work produces visible, legible progress — false positives fall, plots
  improve — while the score barely moves.
* The recall ceiling usually lives **upstream**, in candidate generation, where the
  people tuning the downstream filter are not looking. In the instance, the proposal
  stage surfaced only **41 of 123** divisions, so no downstream filter could ever have
  exceeded 41 no matter how perfect.

## The rule

Before choosing what to work on next, for each error term set it to zero and score the
result. Work on whichever term still leaves you short. Redo it after every real
improvement, because the answer changes and nothing will tell you.

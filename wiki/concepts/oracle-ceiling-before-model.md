---
title: Oracle Ceiling Before Model
tags:
- methodology
- evaluation
- controls
- oracle
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Seam Defects]]'
- '[[Audit The Candidate Pool Before The Ranker]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Oracle Ceiling Before Model

Before building a model to select the right answers, **emit only the right answers and score
that**. The result is the ceiling of every selector you could ever build, measured by the real
evaluator rather than by your own accounting.

## Why the label count is not the ceiling

It is tempting to count the labelled positives and call `T/N` the ceiling. That substitutes your
identity model for the metric's, which is exactly how this project once overcounted false
negatives by **+477 of 494** while looking entirely reasonable.

The metric may disagree in both directions. In the [[Biohub Cell Tracking Competition]] the
division scorer matches over a parent/divider/children/grandchildren window with a ±1 frame
tolerance and a strong-connectivity test on top — none of which a "parent and both daughters
matched" label captures. So the label count is a *prediction*, and the control is what makes it a
measurement:

```
                        div TP  div FP  div FN    divJ     adj    score
base (solver only)           0       0     123  0.0000  0.9273  0.9273
+ ONLY the true forks       81       0      42  0.6585  0.9284  0.9942
```

**81 of 81 credited, zero tolerance residual.** The oracle label and the metric's own credit agreed
exactly, and only after that did `T = 81` become usable as a ceiling.

## What the control also tells you that the labels cannot

The same run measured a second thing nobody had asked: `adj` **rose** by +0.0011. The mechanism
turned out to be structural — a correct fork's second daughter cannot already hold a ground-truth
edge from a different parent, so taking it necessarily breaks a *false* edge. A hazard that had
been treated as the main risk of the whole approach ("stealing destroys edge true positives") was
shown to apply only to *incorrect* selections. That reframes the work from "is this safe" to "how
precise must it be", which is a tractable question.

An accounting argument would not have produced that. Running the thing did.

## The shape of the control

1. Enumerate the candidates your system could emit.
2. Label them by the **official matching**, never by a convenient proxy.
3. Emit **only** the positives, changing nothing else — same nodes, same solver output, same
   legalisation.
4. Score with the organisers' evaluator.
5. Compare the credit received against the label count, and **state the residual**.

Steps 4 and 5 are the ones usually skipped, and they are the ones that make the number
defensible. This is the positive half of the pairing [[Seam Defects]] demands: never ship "the
system refuses X" without "the system does X".

## When to do it

Before any model is trained, and specifically before any estimate of a model's value is quoted.
It is cheap — no GPU, no training, one pass of the evaluator — and it answers the only question
that decides whether the engineering is worth starting. Paired with
[[Audit The Candidate Pool Before The Ranker]] it decomposes into *where* the answers are lost and
*how much* the survivors are worth.

It is also a stopping rule. If the ceiling is small, the correct output of the cycle is "this
direction is closed", reported as a result rather than as a failure.

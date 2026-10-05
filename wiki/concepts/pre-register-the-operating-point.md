---
title: Pre-Register The Operating Point
tags:
- methodology
- evaluation
- pre-registration
- rare-events
- classification
- negative-result
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Record The Denominator]]'
created: '2026-08-30'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Pre-Register The Operating Point

A pre-registered AUC threshold is the wrong gate for any intervention that acts on the
**tail** of a ranking rather than on the whole of it. AUC is an average over every
threshold; deletion, flagging, escalation and abstention only ever touch the extreme. At a
rare-event base rate the two come apart completely: a model can clear an AUC bar
comfortably and still be useless — or actively harmful — at the only operating point
anyone would run it at.

## The measurement

In the [[Biohub Cell Tracking Competition]] a saddle-depth feature was built to find
detections that duplicate an already-matched cell. The kill condition, written down before
any value existed, was *AUC ≥ 0.65 or stop*.

It cleared the bar. On a stratified 60-video pool, bootstrapped by video:

```
prom_higher   AUC 0.7240   95% CI [0.6677, 0.7803]   ->  PASS
```

Then the operating curve, against a base rate of 0.195%:

| delete the k lowest | true duplicates | false | precision |
|---|---|---|---|
| **100** | **0** | 100 | **0.0000** |
| 250 | 3 | 247 | 0.0120 |
| 1,000 | 6 | 994 | 0.0060 |
| 10,000 | 43 | 9,957 | 0.0043 |

**The hundred most duplicate-looking detections contained zero duplicates.** The best point
on the entire curve was 1.2% precision. The project's previous attempt at the same
population shape reached AUC 0.8091 and converted to **1.2% precision** — the same number
from a completely different feature family. Two independent signals, two passing AUCs, the
same dead end.

Deleting the predicted set and rescoring with the official metric confirmed it: **8 of 8
operating points lost**, from −0.00007 to −0.01840.

**The rescore also corrected the bar, in the lever's favour.** The break-even precision had
been *asserted* at ~50% from a symmetry argument. Backing the false-deletion cost out of
each measured row put it at **3.9–14.4%** for the saddle feature — five times lower than
claimed. The verdict held only because 1.2% misses even that. An assumed cost ledger is
not a cost ledger, and the direction it errs in is not predictable.

## Why the gate failed

AUC answers *"if I draw one positive and one negative, how often is the positive ranked
higher?"* — a statement about the bulk. At base rate `p`, precision at the top `k` is
governed by the density ratio in the far tail, which AUC barely constrains. Rank 0.72 of
the distribution correctly and you can still have the top 100 slots occupied entirely by
the 99.8% majority, because there are 500 negatives for every positive to begin with.

The arithmetic is available *before* any model is trained. Given the base rate, the
population size, the per-item gain, and the per-item cost of a wrong action, the break-even
precision follows in a line — and so does the AUC that precision would require. Doing that
first turns a GPU cycle into an afternoon.

## The rule

For any lever that **acts on a threshold**, pre-register:

1. **`k`** — how many items you would actually act on.
2. **Precision at `k`** — the bar, derived from the cost ledger, not chosen for comfort.
3. **The cost ledger itself** — what a right action gains and what a wrong action costs,
   *in the units of the target metric*, measured or explicitly labelled as an assumption.

AUC may be reported. It must not be the gate.

## The cost of a wrong action is usually not a constant

The same rescore produced a result no ranking metric could have: **the better ranker lost
more.** A combined model with the higher AUC (0.7532 vs 0.7240) found more true positives
at every `k` and its worst operating point was **eight times the loss**. The cost per wrong
deletion spanned an order of magnitude — 4.1e-7 to 9.1e-6 — because the two rankers
preferred different items. The saddle feature deleted isolated, low-degree detections that
were nearly free to lose; the combined model preferred well-connected ones whose removal
destroyed edges.

So item 3 above has a sharper form: **price what the rule is about to act on, not the
average item.** A cost-per-error taken as a population constant will misprice any ranker
whose errors are correlated with the cost.

## The corollary that bites hardest

Honour the registration in **both** directions. When the AUC gate here passed, the honest
move was to keep going — build the deletion, run it end to end, and report the officially
scored delta — rather than kill the lever on an argument. A pre-registration that is only
obeyed when it kills is not a pre-registration; it is a way of laundering a decision that
was already made. The cost of that discipline is one cheap experiment. The benefit is that
the negative result becomes a measurement instead of an opinion, and the next person can
tell the difference.

This is the sibling of [[Record The Denominator]]: both failures look like rigour from the
outside. A pre-registered number and a precise count are exactly the artifacts that make a
claim feel checked — which is why the wrong number, or the right number over the wrong
population, survives so long.

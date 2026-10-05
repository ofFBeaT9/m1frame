---
title: Break-Even Rises With Skill
tags:
- metrics
- thresholds
- jaccard
- selection
- cell-tracking
- methodology
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Small-Denominator Terms Reward Precision]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Break-Even Rises With Skill

A threshold tuned to "is this addition worth making?" is not a constant of the problem. On any
Jaccard-shaped objective it is a function of **how good you currently are**, and it moves against
you as you improve.

## The algebra

The [[Biohub Cell Tracking Competition]] scores divisions as

```
divJ = TP / (TP + FP + FN)
```

with `TP + FN` fixed at 123, so `divJ = TP/(123 + FP)`. Add `n` candidates of which `f` are true.
The addition pays iff

```
(TP + f) / (123 + FP + n - f)  >  TP / (123 + FP)
     f·(123 + FP)  >  TP·(n - f)
     f/n  >  TP / (TP + 123 + FP)
```

and the right-hand side is exactly `divJ/(1 + divJ)`. So

> **p\* = J / (1 + J)**

The required precision of a marginal addition is a strictly increasing function of the score you
already have. It has nothing to do with the domain, the model, or the features.

## Why it matters

| state | divJ | required precision |
|---|---|---|
| baseline | 0.2216 | **18.1%** |
| halfway to the ceiling | 0.45 | 31.0% |
| oracle ceiling | 0.6585 | **39.7%** |

A selection policy calibrated at 18% is *far too permissive* once the ranker is doing 40%-true
work. The better the model gets, the stricter its own threshold must become — and a threshold left
where it was tuned will start destroying the score it was tuned to protect.

This inverts the usual intuition. Improving a component is normally assumed to make its downstream
gate *safer*. Here it makes the gate *wrong*, in the dangerous direction, silently.

## How it was found, and how it was got wrong

This project carried **16.3%** in its tracker for weeks. That number was correct — for a base of
`TP 33 / FP 47`. When two changes moved the base to `TP 39 / FP 53`, every quoted break-even
should have moved with it and none did. The error was caught by an adversarial reviewer
recomputing the algebra from the same inputs rather than inheriting the constant.

The lesson is narrower and more useful than "check your arithmetic": **a break-even derived from
the current state is state, not configuration.** Store the formula, never the evaluated number,
and recompute it wherever it is used.

## Generalisation

Any metric of the form `TP/(TP+FP+FN)` — Jaccard, IoU, and by a similar derivation F1 — has this
property. Precision/recall trade-offs quoted as fixed operating points on such a metric are only
valid at the operating point where they were computed. Sibling case:
[[Small-Denominator Terms Reward Precision]], where the *denominator's* small size makes the same
term reward precision over recall in the first place.

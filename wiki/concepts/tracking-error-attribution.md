---
title: Tracking Error Attribution
tags:
- tracking
- diagnostics
- measurement
- experiment-design
- cell-tracking
related:
- '[[Biohub Cell Tracking Competition]]'
- '[[Metric-Optimal Abstention]]'
created: '2026-08-13'
sources:
- biohub-linker-cycle-2026-08-13
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Tracking Error Attribution

A tracker that reproduces 79% of ground-truth links has a 21% problem. **Attribution** is the
discipline of splitting that 21% across the components that could each be blamed for it, *before*
choosing which component to rebuild.

For frame-to-frame object tracking the natural partition is three-way. For every ground-truth
edge `U → V` across frames `(t, t+1)`:

| Bucket | Test | Who owns it |
|---|---|---|
| **Detection** | is there any candidate within the matching radius of `U`, and of `V`? | the detector |
| **Gate** | is the true pair admissible under the linking gate? | the gate — but see below |
| **Cost** | given both endpoints detected and admissible, does the assignment choose the true pair? | the cost function |
| **Solver** | is the pair left unassigned even though nothing else claimed either endpoint? | the assignment algorithm |

## Why the partition is worth the effort

Each bucket has a different price. Detection loss costs a training run. Cost loss costs a model.
Gate loss costs a config change. Rebuilding the wrong one is the expensive mistake, and the
intuitive diagnosis is frequently wrong — "our linker is primitive" is a *hypothesis about which
bucket is largest*, not a measurement of it.

Measured on the [[Biohub Cell Tracking Competition]], over 17,828 held-out ground-truth edges:

```
detection never reaches an endpoint   0.0642
gate rejects an admissible pair       0.0693
cost function mis-ranks               0.0762
solver leaves both unassigned         0.0000
linker reproduces the edge            0.7903
```

The three live buckets are **within 20% of each other**. The confident single-cause diagnosis was
wrong not because it named the wrong cause, but because it named *one*.

## Two methodological requirements

**Use a stand-in the CPU can run.** The attribution needs a candidate population, not a trained
model. A classical blob detector (difference-of-Gaussians local maxima) tuned to emit a similar
count per frame gives one for free — so the diagnostic runs while the GPU is busy training, which
is precisely when you most want to know whether the training is the right thing to be doing.
Validate the stand-in by checking its predicted "linker reproduces" against the real system's
measured value: 0.7903 against 0.8034 here.

**Distinguish greedy rank from the actual solver.** "Is the true successor the nearest candidate"
and "does the global assignment contain that pair" are different questions with different answers.
Measured here: greedy-nearest 0.8882, gated Hungarian 0.8445 — the Hungarian looks worse only
because the gate forbade 7.4% of the pairs it wanted; remove that and it reaches 0.9186, beating
greedy by three points. Reporting only the greedy number would have understated a solver that was
doing real work and was simply being starved.

## The coupling trap

Buckets are not independent, and treating them as a budget to be collected separately is the main
way this analysis misleads. Gate loss looks free — widen the gate — but a wider gate admits wrong
links as well as right ones, and whether that trade is profitable depends entirely on the **cost
function's** ability to discriminate. Here, widening the gate under a distance cost had already
been measured and had *lost*.

So the correct reading is conditional: *the gate bucket is unlockable only by the cost bucket*.
The attribution sizes the prize; it does not tell you the prize is collectable.

See [[Metric-Optimal Abstention]] for the complementary point — that recall attribution ignores
false positives entirely, and a cost model can pay for itself through abstention even when it adds
nothing to ranking.

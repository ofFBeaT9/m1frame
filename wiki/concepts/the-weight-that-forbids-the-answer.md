---
title: The Weight That Forbids The Answer
tags:
- optimization
- ilp
- objective-design
- competition
- methodology
- feasibility
related:
- '[[The Guard That Cannot Fail]]'
- '[[Metric-Optimal Abstention]]'
- '[[Rank On The Measured Mode]]'
- '[[Small-Denominator Terms Reward Precision]]'
created: '2026-08-17'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Weight That Forbids The Answer

A solver reports the optimum of the objective you gave it. If one weight makes a
whole class of solution strictly more expensive than every alternative, that class
never appears in any output — and the absence looks exactly like the model being
unable to find it. You will spend your time improving the model.

**Audit the feasible frontier of the objective, not just its optimum.** For every
structure the score pays for, ask what it costs in the objective and whether
anything can pay that price.

## The instance

A public reference pipeline scoring **0.915** on the leaderboard builds its linker
as a minimum-cost ILP:

```python
ILPSolver(edge_weight        = -1.0 * EdgeAttr("edge_prob"),
          appearance_weight  =  0.0,
          disappearance_weight = 1.5,
          division_weight    = +1.0)
```

The competition metric is `adj_edge_jaccard + 0.1 * division_jaccard`. A cell
division is a node of out-degree 2. In this objective, a fork buys one extra edge
worth `-edge_prob` and pays `+1.0`.

Measured over **509,244 edges** in twenty of its own output graphs:
`max(edge_prob) = 0.9989796`. So the cheapest conceivable fork costs
`1.0 - 0.9989796 = +0.00102`. Strictly positive, for every edge in the corpus.
Not a tie broken badly — **never optimal, at any probability, for any cell.**

Measured on the full 159-video output: **3,000,254 edges, 0 forks, 0 merges, 0
non-consecutive edges.** A pure 1-to-1 matching. `division_tp 0, division_fn 123`.
The pipeline forfeits the entire 0.1-weight term, and so does every score derived
from it.

Its own CLI help reads *"lower to allow more splits"*. The notebook ran the
default.

## The barrier is larger than the naive arithmetic

The marginal-edge reading above is the *lower* bound, and measurement corrected it:
their solver still refused a textbook division at `division_weight 0.5`. A fork
also creates a second track **end**, and `disappearance_weight` is charged on it.
The real condition is

```
Σ edge_prob(new branch)  >  division_weight + disappearance_weight
```

With the runtime values that is **2.5** — a division needs roughly three confident
new edges. Bisecting on a hand-built candidate graph containing one perfect
division put the empirical boundary at `division_weight ≈ 0.47000`, matching the
corrected arithmetic exactly.

The correction matters methodologically more than numerically: the first version of
the check *asserted* the boundary at 0.98 from the marginal-edge argument and would
have reported the guess. Make the test **find** the boundary.

## Why this is a whole class, not one bug

The same shape appears three other places in this project:

* a coordinate-descent gate compared against an untuned reference and could never
  reject — [[The Guard That Cannot Fail]];
* a Hungarian assignment is 1-to-1 by construction, so `division_jaccard` was not
  merely low but **structurally zero**, and no amount of threshold tuning could
  have moved it;
* an NMS kernel quantised such that two swept values produced the identical
  kernel, so one grid point was evaluated twice and reported as two.

In each case the reachable set of the machinery excluded the answer, and every
measurement taken inside it was internally consistent.

## The test that catches it

Not "does the solver find the division?" — that conflates the model with the
objective. Instead: **hand the solver an input where the desired structure is
unambiguously optimal under the metric, and vary only the suspect weight.** If the
structure never appears at any setting, the objective forbids it; if it appears
past a boundary, you have found the boundary and the model was never the problem.

```
THEIR OWN SOLVER at their runtime weights: the division is NOT taken
  at their default        -> {"nodes": 3, "edges": 2, "forks": 0}
  just past the boundary  -> {"nodes": 5, "edges": 4, "forks": 1}
```

## Consequence for this competition

Public #1 sits at 0.949, and the top eleven span 0.016. An edge Jaccard near 0.95
with the division term at zero is approximately 0.949. The plateau many
independent approaches reach may be, in part, this default — which makes the
division term the least-contested 0.1 on the board.

See [[Metric-Optimal Abstention]] for the complementary result: *when* to emit a
structure, given that Jaccard is bounded below by its current value and a term
sitting at exactly 0 cannot regress. And once the objective admits the structure,
[[Rank On The Measured Mode]] is how to choose which candidates get it — the first
attempt on this data ranked divisions by a term monotone in daughter separation,
against a ground-truth distribution with an interior mode at 10.6 µm.

The sequel is [[Small-Denominator Terms Reward Precision]]: once the coefficient is
relaxed enough to make the structure affordable, the same coefficient decides how many
you buy — and on a term with few ground-truth positives the right number is far smaller
than it looks. Measured here: two true divisions scored four times what three did.

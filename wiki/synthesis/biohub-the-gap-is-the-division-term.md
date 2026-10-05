---
title: Biohub — The Gap Is The Division Term
tags:
- biohub
- cell-tracking
- kaggle
- divisions
- diagnosis
- m1frame
related:
- '[[Oracle Ceiling Before Model]]'
- '[[Audit The Candidate Pool Before The Ranker]]'
- '[[Sparse-GT Metric Masking]]'
- '[[Break-Even Rises With Skill]]'
- '[[Capacity Below The Positive Count]]'
- '[[Peak Prominence Separates Duplicates]]'
created: '2026-08-25'
sources:
- biohub-gap-cycle-2026-08
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Biohub — The Gap Is The Division Term

Standing: leaderboard **0.909**, rank 1 at **0.962**, gap **0.053**. Two submissions returned
0.909 and 0.908 — no movement. This cycle asked where the shortfall lives and got an answer that
inverts the project's priorities for the second time.

## The decomposition

`score = adj_edge_jaccard + 0.1 · division_jaccard`. Measured on all 159 local videos with the
organisers' own evaluator:

| term | value | contribution |
|---|---|---|
| `adj` | 0.9273 | 0.9273 |
| `divJ` = 39/(123+53) | **0.2216** | 0.0222 |
| local total | | **0.9495** |

The edge term has absorbed eleven closed tasks and four knobs swept to interior optima. The
division term stands at **0.2216 of a possible 1.0** against a 0.1 weight — and the verified
reachable share of it is larger than the entire gap to first place.

## The verified ceiling

Emitting **only** the true forks, changing nothing else, and scoring with the official evaluator
([[Oracle Ceiling Before Model]]):

```
                        div TP  div FP  div FN    divJ     adj    score
base (solver only)           0       0     123  0.0000  0.9273  0.9273
+ ONLY the true forks       81       0      42  0.6585  0.9284  0.9942
```

**81 of 81 credited, zero residual, and `adj` rose +0.0011.** So `+0.0437` of score sits in
division selection alone, and it is not a trade against the edge term.

## Where the divisions die

```
123  GT divisions
123  parent detected              -0
 92  both daughters detected     -31   detector
 91  solver linked one daughter   -1
 75  second edge in candidates   -16   candidate generation
 46  proposed at shipped gates   -29   THE BRIDGE'S OWN GATES
 81  proposed at wide gates      +35
```

The gates discard more than any single upstream stage. Relaxing them one axis at a time
([[Audit The Candidate Pool Before The Ranker]]) attributes nearly all of it to **one structural
gate**: geometry buys +3 for a 7× pool, `allow_steal` buys **+32** for 15.8×.

## What a steal is, and why it is safe when correct

34 of the 81 true forks have a daughter that already has a parent — the solver's in-degree-1
constraint assigned it to a neighbouring cell. Taking it breaks the incumbent edge. The structural
fact that decides the risk: **a true division's daughter cannot already hold a ground-truth edge
from another parent**, so a correct steal necessarily breaks a *false* edge (edge TP +1, FP −1).
Measured: of 1,667 steal candidates that would break a metric true positive, **zero** are true
divisions. All the edge risk lives in *incorrect* steals, which makes this a precision problem
rather than a safety problem.

## Three corrections this cycle produced

1. **Sparse-GT masking, third occurrence.** The first frontier charged every non-true candidate as
   a division false positive. The metric charges a fork only when its parent matched an annotated
   node with ground-truth out-degree ≥ 1 — so most false forks are free, and the shipped run emits
   1,611 forks while paying for 53. The overstatement was ~30×, and the tell was that `rank_key`
   scored 0.0081 on the pool where it measurably scores 0.2216. See [[Sparse-GT Metric Masking]].
2. **The break-even was stale.** 16.3% was correct for `TP 33 / FP 47` and was never updated when
   the base moved. The true value is 18.14%, and the general form `p* = J/(1+J)` shows it must
   *rise* as the model improves — 39.7% at the oracle ceiling. See
   [[Break-Even Rises With Skill]].
3. **The compact network is a linear model.** With 81 positives, logistic regression (30
   parameters) beat both a 497- and a 2,049-parameter MLP, monotonically. See
   [[Capacity Below The Positive Count]].

## What remains unreachable

42 of 123 divisions are lost before any selector sees them — 31 to detection, 16 to candidate
generation (overlapping). That is a detector problem, and the one mechanism proposed for it that
is not already closed is [[Peak Prominence Separates Duplicates]]: the field between two contested
peaks, read off logits, which non-maximum suppression currently discards.

## Standing verdict

`FP = FN = 0` is not reachable and was not pursued: ground truth scored against itself is 1.1911
of a 1.2 maximum, 449 of 454 edge false positives sit on real cells, and the best of 2,485 teams
scores 0.962. The verified reachable target is **0.954** — above rank 5, below rank 1 — with the
detection ceiling as the only route beyond it.

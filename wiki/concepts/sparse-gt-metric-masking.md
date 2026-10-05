---
title: Sparse-GT Metric Masking
tags:
- metrics
- evaluation
- sparse-supervision
- cell-tracking
- competition-design
related:
- '[[Biohub Cell Tracking Competition]]'
created: '2026-08-09'
sources:
- biohub-kaggle-winning-strategy-doc
page_type: concept
confidence: high
---

# Sparse-GT Metric Masking

When ground truth is **sparse** — only a subset of objects annotated — a scoring function cannot
naively count every unmatched prediction as a false positive, or it would punish the model for
correctly finding real but unlabelled objects. The standard fix is a **validity mask**: only
predictions that interact with the annotated set are eligible to be false positives.

The [[Biohub Cell Tracking Competition]] implements this as:

```python
pred_valid = out_valid OR in_valid      # metrics.py:193-198
# out_valid: edge SOURCE matched a GT node with out_degree > 0
# in_valid:  edge TARGET matched a GT node with in_degree  > 0

edge_fp = n_valid_pred_edges − edge_tp
```

## The consequence people miss

A predicted edge whose **both** endpoints fail to match any annotated GT node is **invisible** to
the Jaccard term. Tracking unannotated cells therefore costs nothing in the dominant score
component.

The only global brake on over-prediction is a separate multiplicative node-count penalty:

```python
J_adj = max(0, J · (1 − 0.1 · (N_pred − T)/T))     # metrics.py:447, no upper clip
```

where `T` is an *estimate of all true cells*, read from the ground-truth GEFF metadata. Note the
missing upper clip: predicting fewer nodes than `T` yields a multiplier **greater than 1**.

## Measured behaviour

Simulating the scoring semantics on synthetic graphs (`studies/biohub-cell-tracking/`):

| Effect | Measurement |
|---|---|
| Tripling the node count with far-away junk | edge Jaccard fell only 0.7147 → 0.7070 |
| Where the damage actually landed | **100 %** through the node-count penalty (adj 0.7204 → 0.5862) |
| Cost of a far false positive | −0.0014 score / 100 events |
| Cost of a false positive contesting a real cell | −0.0419 / 100 — **30×** worse |
| Cost of missing an annotated cell | −0.0860 / 100 — **61×** worse than a far FP |
| Break-even precision, new detections in **empty space** | **~3–5 %**, near-independent of annotation density |
| Break-even precision, new detections **beside existing ones** | **never pays**, at any hit rate |
| Does the <1 bonus ever repay a lost detection? | **No** — score rises monotonically with recall |

## The general lesson

Under sparse-GT masking, *proximity itself* is not the cost. An unmatched cluster of spurious
detections sitting a few microns away is masked out exactly like a distant one. The cost arrives
through two specific mechanisms:

1. **Match stealing** — a spurious detection nearer the GT node than the true one wins the
   bipartite assignment, so the correct detection goes unmatched.
2. **Dangling edges** — because the mask is `OR`, an edge from a *matched* node to a spurious one
   is a false positive on the strength of its single valid endpoint.

So the operating point should be **liberal in sparse regions and conservative only where match
contention is likely** — the opposite of a single global confidence threshold, and a conclusion
that does not follow from the metric's one-line summary.

Note the corollary, which is easy to get backwards: the lever is **de-duplication quality, not
threshold level**. Lowering a confidence threshold typically admits secondary peaks *beside*
cells already found, and those never pay. Lower the threshold only behind strict,
anisotropy-aware non-maximum suppression.

## The inversion this causes downstream

Because a mistake made where nothing is annotated is invisible, sparse-GT masking flips the
usual risk calculus for any *repair* operation. Conventional tracking wisdom — and the source
document's §11 — says gap repair must be a **precision** operation, gated hard against
inventing links. Under this metric the opposite held in simulation:

| Gap-repair policy | No track deaths | With track deaths |
|---|---|---|
| unconditional node insertion | **+0.1240** | **+0.1338** |
| gated (contention + velocity checks) | +0.0414 | +0.0609 |

The gate was *added specifically* to make unconditional repair look bad, and a death process was
added so that some gaps have no true continuation. Unconditional repair still won. The mechanism
is the mask: a wrong repair in an unannotated region costs nothing but node budget, while a
correct one recovers real edges. **Under sparse-GT masking, repair is a recall operation.**

This is a claim about *this* metric, not about cell tracking. Change the masking rule and the
recommendation reverses.

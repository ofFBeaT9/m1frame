---
title: Saturation Destroys Sub-Voxel Curvature
tags:
- detection
- localisation
- numerics
- failure-mode
- cell-tracking
related:
- '[[Seam Defects]]'
- '[[The Guard That Cannot Fail]]'
created: '2026-08-15'
sources:
- gen4-project-handoff
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Saturation Destroys Sub-Voxel Curvature

Sub-voxel peak localisation by parabolic interpolation is exact for a Gaussian sampled on a grid:

```
δ = 0.5 · (y₋ − y₊) / (y₋ − 2y₀ + y₊)
```

It requires **curvature**. A confident detector's sigmoid output has none: at a strong peak the
maximum voxel and both neighbours all read 1.0, the second difference is zero, and the fit is
undefined.

## Why it is a silent failure rather than a loud one

The natural implementation guards the division and returns 0.0 when the denominator vanishes. That
produces a refinement step which runs without error, reports no warning, and returns the bare voxel
centre for every confident peak — indistinguishable from a working sub-voxel stage that happens to
prefer integer positions. The localisation error it produces is exactly the quantisation error of
the grid, which is a plausible-looking number.

Measured on 300 Gaussian blobs at random sub-voxel centres (σ = 1.15 voxels, 1.625 µm grid):

| method | 3-D mean error |
|---|---|
| bare voxel centre | 1.542 µm |
| intensity-weighted centroid (r = 1) | 0.893 µm |
| 3-point parabolic fit | **0.499 µm** |
| a *learned* offset head, held out | 1.680 µm |

On a saturated field the parabolic fit returns 0.813 µm — precisely the voxel-centre error for that
blob, with no indication that anything failed.

## The logit cannot be recovered afterwards

The instinct is to invert the sigmoid and fit the logits. That does not work once the probability has
been clipped or stored at limited precision: `σ⁻¹(1.0)` is the same value for the peak and both
neighbours, so the reconstructed field is just as flat. Verified directly — reconstructing logits from
a saturated probability gives a bit-identical result to fitting the probability.

**The pre-sigmoid tensor has to be handed to the peak extractor.** Fitting the pre-sigmoid field on
the same blob gives 0.069 µm.

### Correction: this was NOT an output-contract requirement, and calling it one nearly cost a cycle

This page originally concluded that the model must be *retrained* to emit logits, and a training
flag was specified to do it. That was wrong, and the way it was wrong is worth keeping.

The detector's head was a bare convolution with **no output activation** — so it had been returning
logits all along. The sigmoid was applied downstream, inside the peak extractor, which then discarded
the logits before refining. There was nothing to change in the model at all: the entire fix was for
the inference path to stop throwing away a tensor it already held.

Had the flag been implemented as specified it would have been a **no-op that reads as a fix** — the
worst possible outcome, because it would have been ticked off, and the real defect would have
survived underneath a completed checkbox.

The lesson generalises past this instance. Before specifying a change to a producer, check what the
producer already emits. "The consumer discards it" and "the producer never produces it" present
identically at the consumer, and only one of them is a training-side problem. See [[Seam Defects]]:
the information existed and was destroyed in transit, which is a seam, not a model.

## The general form

Any refinement that reads *derivatives* of a network output must read them from a layer where the
signal still varies. Saturating nonlinearities — sigmoid, softmax, hard clipping, quantised storage —
destroy exactly the information a second-difference estimator needs, and they destroy it in the
region of highest confidence, which is where the estimator is most trusted. Detect the degenerate
case and report a count, rather than absorbing it into a plausible-looking zero.

## Second correction: the boundary case, which the docstring claimed was handled

The first GPU run of the self-test failed on `a boundary peak is flagged degenerate`. At a volume
face there is no three-point stencil, so `y-` clamps to `y0` and the parabolic fit collapses to

```
d = 0.5 (y0 - y+) / (y+ - y0) = -0.5      for ANY data
```

Constant, data-independent, half a voxel (**0.81 µm**) *outward* — and because the denominator stays
negative, the curvature test passes and nothing is flagged. Measured incidence on this dataset:
**328 / 13079 = 2.508 %** of annotated cells sit on a face. A method advertised at 0.499 µm was
displacing one cell in forty by 0.81 µm in the wrong direction, silently.

The docstring said the case was handled. It wasn't. Both implementations now carry an explicit
interior mask:

```python
interior = (idx[:, ax] > 0) & (idx[:, ax] < shape[ax] - 1)
good = (den < -eps) & interior
```

Two things this adds to the page's general form. First, **a degenerate stencil and a degenerate
curvature are different failures** and only one of them is visible in the denominator — the clamped
boundary produces a *well-conditioned* denominator carrying no information. Second, the
cross-implementation check that should have caught it claimed agreement "to 1e-9" while using
`np.allclose`'s default `rtol=1e-5`, which was absorbing a genuine float32/float64 divergence of
5.18e-07. See [[The Guard That Cannot Fail]]: an assertion whose message is stricter than its
arithmetic is worse than no assertion, because it will be believed.

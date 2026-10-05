---
title: Quadrature Fails On A Mixture
tags:
- statistics
- error-model
- localisation
- failure-mode
- cell-tracking
related: []
created: '2026-08-29'
sources:
- biohub-limits-cycle
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Quadrature Fails On A Mixture

To price how much a refinement is worth, the tempting move is to split the measured error
into the part a refinement can remove and the part it cannot, and subtract in quadrature:

```
recoverable  = grid quantisation,  sd = voxel / sqrt(12)
irreducible  = sqrt(measured_sd^2 - quantisation_sd^2)
```

**This is only valid when the error is smooth and unimodal.** Quantisation variance adds in
quadrature to a *continuous* error; it does not decompose a distribution that is a spike
plus a tail.

## The tell, and it is free

Compare the measured `median |error|` against `0.6745 * sd`, which is what a Gaussian gives.
On this project's detector, per axis in Z:

* measured `sd` **1.462 um**, measured `median |dZ|` **0.000 um**
* a smooth symmetric error with that `sd` would give **0.986 um**

An exact-zero median with a large `sd` cannot come from one smooth process. Histogramming
confirmed it: dZ in native voxels came out `-1` **19.0%**, `0` **50.4%**, `+1` **22.5%**,
`|>=2|` **8.1%**, and a best-fit rounded Gaussian reproduced the core while badly
underpredicting the tails.

## What it cost

The quadrature model priced sub-voxel refinement at **+0.0038** rank-1, below a
pre-registered bar of 0.008, and the experiment was closed. Recomputed on the fitted mixture
core, the same refinement is worth up to **+0.0101** — **the bar sits inside the range**, so
the correct verdict was *undecided*, not *closed*.

## The discipline

The invalidating measurement and the invalid model were written **in the same codebase, an
hour apart**, and the docstring of the newer file states plainly that it invalidates the
older one. The claim was still reported. So the rule is not "know that quadrature assumes
Gaussianity" — that is textbook. It is:

**When you write down that a previous result is now unreliable, go and retract it in the
same action. A caveat left in a docstring is not a retraction.**

Cheap guard: any code that subtracts variances in quadrature should assert
`median|e| / sd` is within about 20% of 0.6745, and refuse to report a decomposition when it
is not.

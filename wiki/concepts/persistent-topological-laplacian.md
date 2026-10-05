---
title: Persistent Topological Laplacian
tags:
- tda
- topology
- spectral-methods
- scientific-ml
related:
- '[[Unified Scientific Neural Operator]]'
created: '2026-08-05'
sources:
- _EXTRACT_07_persistent_topological_laplacians
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Persistent Topological Laplacian (PTL)

Replace the homology groups in a filtration with **Laplacian matrices** Δ_q. The payoff is a
strict superset relationship:

- **ker Δ_q ≅ H_q** — the harmonic (zero-eigenvalue) spectrum recovers *everything*
  persistent homology gives you, so adopting PTL cannot lose information.
- The **non-harmonic spectrum** (strictly positive eigenvalues) carries geometric
  information persistent homology structurally cannot see.

Δ₀ is exactly the graph Laplacian, so PTLs are the dimension-indexed generalisation of
every existing spectral graph method; Δ_q for q ≥ 1 captures higher-order (non-pairwise)
interactions.

## What persistent homology misses

β₀ stops changing once all points connect, even while connectivity keeps evolving; a
6-point loop and a 60-point loop are indistinguishable; homology only characterises spaces
up to homotopy equivalence. For a cycle graph on n vertices the Laplacian spectrum is
{2 − 2cos(2kπ/n)} — explicitly n-dependent, which is exactly the discarded information.

## Practical status (verified August 2026)

| Need | Status |
|---|---|
| Software | **PETLS** (Jones & Wei, arXiv:2508.11560) — C++ with Python bindings |
| Stability | Uniform Lipschitz bound: one-simplex insertion moves any up-persistent eigenvalue by ≤ 2‖∂σ‖, independent of scale and complex size (arXiv:2506.21352) |
| Vectorisation | Persistent Laplacian Diagrams / Images (arXiv:2512.05463) |
| **Compression** | **Grlj & Lauda (arXiv:2606.16990): Betti + spectral gap + analytic torsion match or beat the full spectrum**, because high-frequency eigenvalues are noise |

That last row is the one that matters for architecture decisions — it means the cheap
3-invariant encoding should be the default, not the expensive full-spectrum PLI, and it
removes the compute bottleneck that [[Unified Scientific Neural Operator]] §7.2 used to
justify custom hardware.

## Caveat on the evidence base

The Wei & Wei survey (*Mathematics* 2025) is written by the group that authored most of the
primary results it cites — refs 64–71 are largely self-citations. The load-bearing external
claim is the 34-dataset protein-engineering result in *Nature Computational Science* 3,
149–163 (2023), not the survey itself.

---
title: Optimal Ternary Quantization
tags:
- quantization
- ternary
- lloyd-max
- distortion-bound
- pinn
related:
- '[[Tritone Ternary PINN Accelerator]]'
- '[[TurboQuant]]'
- '[[Tritone Next-Step Decision]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Optimal Ternary Quantization

Replacing the hand-tuned ternary threshold (`Δ = 0.7·mean|w|`, the TWN standard the
[[Tritone Ternary PINN Accelerator]] uses today) with the **minimum-distortion** ternary quantizer for the
*actual* per-tensor weight distribution — the discrete 3-level **Lloyd–Max** fixed point (scale `α` solved
closed-form, decision boundary `α/2`, iterated to convergence). This is the transferable *principle* borrowed
from [[TurboQuant]]: stop asserting a heuristic is "near-optimal" and instead derive the operator and **report
the gap as a provable bound**.

## What the cheap probe showed (deterministic, `studies/tritone-next-step/quant_probe.py`)
MSE reduction from going optimal, by weight regime — and the optimal threshold is simultaneously **more sparse**
(which the FPGA's zero-skip datapath already rewards):

| regime (physics analog) | MSE reduction | sparsity heuristic → optimal |
|---|---|---|
| Gaussian (smooth) | **0.73%** (heuristic already near-optimal) | 42% → 46% |
| Laplacian (stiff/multiscale) | **6.39%** | 50% → 63% |
| sparse-spike (sparse PINN) | **38.77%** | 82% → 89% |

The bound (`MSE_heuristic ≥ MSE_optimal`) held in every regime; the run is byte-identical on re-run (bit-exact).

## Honest limits
These are **synthetic** weight distributions and a **quantization-penalty** (distortion) metric — *not*
accuracy-vs-ground-truth, and *not* a citable real-weight number. The 38.77% is a directional ceiling; the real
figure must come from the program's actual trained FHN weights, and adopting the threshold requires a **gated
re-derivation** of the physics-vs-no-physics ablation (it could move the headline). See
[[Tritone Next-Step Decision]].

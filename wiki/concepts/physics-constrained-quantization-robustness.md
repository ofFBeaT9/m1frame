---
title: Physics-Constrained Quantization Robustness
tags:
- pinn
- quantization
- ternary
- scientific-ml
- inductive-bias
related:
- '[[Tritone Ternary PINN Accelerator]]'
- '[[CNFET Ternary Logic]]'
- '[[Unified Scientific Neural Operator]]'
- '[[What Is Our Next Research Step]]'
- '[[Optimal Ternary Quantization]]'
created: '2026-08-05'
sources:
- _DOCX_sci_ai_arch_eval
- _EXTRACT_01_ternary_hardware
- _EXTRACT_02_pinn_physiological
- Tritone_FINAL
- ENS_Ternary_Unified
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Physics-Constrained Quantization Robustness

**The claim:** adding a PDE/ODE residual term to a network's training loss does not merely
improve label efficiency — it makes the *trained weights* robust to extreme post-training
quantization, because the physics term confines the solution to a low-dimensional manifold
on which most quantization perturbations are already penalised.

This is the most generalisable and most contrarian finding in the Tritone work, and it is
currently buried as contribution #4 of a gut-motility hardware paper.

## The evidence that exists today

From [[Tritone Ternary PINN Accelerator]] (measured on a Gowin GW1NR-9, not simulated):

| Observation | Value |
|---|---|
| TWN-vs-FP32 MAE across τ ∈ {0.3, 0.5, 0.7, 0.9, 1.2} | **0.272 → 0.173 (decreasing)** |
| Corresponding weight sparsity | 77.1% → 87.5% (increasing) |
| Ternarisation slope, physics head | **−0.027** |
| Ternarisation slope, λ=0 twin at equal clean accuracy | **+0.026** |
| Head weight Gini, physics vs λ=0 twin | 0.695 vs 0.318 |
| Bit-exactness of the hardware path | 250/250 trials, 0.00000 rel. err |

The sign flip between the physics head and its λ=0 twin is the whole result. Ordinary
networks lose accuracy as they are quantised harder — this is the field's default
expectation, restated in every quantisation survey. The physics-constrained network gained.

## Why it matters beyond one device

1. It supplies the missing *mechanism* under the whole low-precision-scientific-computing
   thesis. [[CNFET Ternary Logic]] and TerEffic-class arguments say ternary is efficient;
   this says ternary is **also more accurate than expected specifically for physics-informed
   models**, which is a different and stronger claim.
2. It is the mirror image of the gradient-pathology problem in
   [[Unified Scientific Neural Operator]]. The physics residual restricts the reachable
   parameter set — which is exactly what causes gradient conflict *during* training and
   exactly what confers robustness *after* it. Nobody has connected the two directions.
3. It generalises independently of the clinical application, so it is not blocked by the
   EGG data ceiling (~135 open subjects exist; ~750–2,000 needed) that binds the ENS work.

## Why it is not yet established — the honest weaknesses

- **n = 1 PDE.** One Hodgkin–Huxley/FHN system, one network topology, one dataset.
- **n = 5 thresholds.** A monotone trend over five points is suggestive, not a law.
- **The control has a known defect.** The λ=0 twin "hit parity at epoch 0" — an
  identifiability ceiling, with ω non-identifiable by construction. So the twin is not a
  clean counterfactual, and the slope comparison rests on a compromised baseline.
- **A confound with an obvious rival explanation.** Sparsification is itself a regulariser.
  The observed MAE drop could be ordinary pruning-improves-generalisation with no physics
  content whatsoever. Nothing in the current data separates these.

Removing that confound is the single cheapest high-value experiment available — see
[[What Is Our Next Research Step]].

## Relationship to the corpus

[[Optimal Ternary Quantization]] attacks the *threshold*; this concept attacks the
*objective*. They compose: Lloyd–Max picks a better τ, the physics term changes how much
the choice of τ costs you.

Sel et al. (npj Digital Medicine 2023) is the closest independent support — a physics
residual bought 15× label efficiency, and their feature-ablation control (replacing
physiological features with flatten-layer dimensions caused non-convergence and 1.9–3.2×
worse RMSE) is a *ready-made ablation protocol* for testing whether a structured module
earns its place. That protocol is the one to copy.

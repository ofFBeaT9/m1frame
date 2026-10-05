---
title: The Well Physics Datasets
tags:
- datasets
- physics
- pinn
- surrogate
- reference
related:
- '[[Tritone Ternary PINN Accelerator]]'
- '[[Tritone Next-Step Decision]]'
- '[[Optimal Ternary Quantization]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# The Well Physics Datasets

`github.com/PolymathicAI/the_well` — **15 TB** across **16** numerical-simulation datasets (fluid dynamics, MHD,
acoustic scattering, biological systems), PyTorch + Hugging Face, streamable, with FNO baselines.

Relevance to the [[Tritone Ternary PINN Accelerator]]: the corpus to prove the ternary PINN **generalizes beyond
the single FitzHugh–Nagumo neuron** it runs today. Per the [[Tritone Next-Step Decision]] the full 16-system
rollout is a **follow-on "generalization paper"**, not part of the current submission; at most a fast **2-system
pilot** (one heavy-tailed + one smooth) to check whether real PINN weight statistics land in the heavy-tailed /
sparse regimes where [[Optimal Ternary Quantization]] actually pays off.

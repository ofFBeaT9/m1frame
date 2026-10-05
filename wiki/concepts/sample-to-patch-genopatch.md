---
title: Sample-to-Patch Genopatch
tags:
- dsp
- resynthesis
- optimization
- analysis-by-synthesis
- ml
- audio
related:
- '[[Synplant 2]]'
- '[[CHIMERA Resynthesis Synth]]'
- '[[Resynthesis as Unifier]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Sample-to-Patch Genopatch

Turning an **arbitrary sample into an editable synth patch** — analysis-by-synthesis: search synth parameters
`θ` so the engine's output `f(θ)` best matches the target sample under a perceptual (multi-resolution STFT)
distance. Gradient-free here (the engine isn't differentiable), so differential evolution / CMA-ES.

**Grounded cost (this cycle):** fitting a tiny **4-parameter** additive model:
- **In-model** target (reachable by the model) → 100 % improvement, zero residual, ~31 s.
- **Out-of-model** target (a real sawtooth one-shot) → only **65.9 %** improvement, **plateaus at residual
  0.115**, ~31 s.

**The honest verdict.** Real samples are *out-of-model*, so the result is always **approximate**, and even a
4-param fit costs ~31 s. This does **not** extrapolate linearly to dozens of params + the full engine as the
renderer (likely 100–1000× slower with worse convergence). The reference product ([[Synplant 2]]) is understood
to use **trained neural estimation**, not brute-force search at inference — so a gradient-free full-engine
genopatch is closer to a **research project** than a feature. In [[CHIMERA Resynthesis Synth]] it is therefore
hard-gated to a late phase (offline, monophonic-tonal targets) and may be cut. See [[Resynthesis as Unifier]].

---
title: Tritone Next-Step Decision
tags:
- tritone
- decision
- m1frame
- redteam
- quantization
- publication
related:
- '[[m1frame]]'
- '[[TurboQuant]]'
- '[[The Well Physics Datasets]]'
- '[[Tritone Ternary PINN Accelerator]]'
- '[[Optimal Ternary Quantization]]'
- '[[CNFET Ternary Logic]]'
- '[[What Should Tritone Do Next]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Tritone Next-Step Decision

An [[m1frame]] full cycle (2026-06-28) over four inputs — the FPGA results, the `Tritone SoC` CNFET models,
[[TurboQuant]], and [[The Well Physics Datasets]] — to decide the single highest-leverage next step for the
[[Tritone Ternary PINN Accelerator]]. Three council lenses (silicon, quantization, publication) + a red-team.

## Verdict
**Do NOT tape out. The highest-leverage step is a principled-quantization upgrade to the in-flight paper —
validated first on the program's own data behind a go/no-go gate.** Ordered:

1. **Fix the 16×16 power blocker via a provenance audit** (diff the scripts/configs behind 112.0 mW vs 107.3 mW,
   root-cause first — it's a canary, not a footnote). *Gates submission.*
2. **Run [[Optimal Ternary Quantization]] on the real trained FHN weights** and **re-derive the physics-vs-no-physics
   ablation** under the optimal threshold. This is a **gate**: adopt into the paper only if the robustness result
   *survives or strengthens* (the red-team's top risk — the swap is a substitution, not an additive patch).
3. If it survives: fold the optimal threshold + its **distortion bound** into the paper. This neutralizes the
   biggest reviewer attack ("ad-hoc threshold / single-system"). Ship to Dr. Bos / IEEE TBioCAS.
4. **[[CNFET Ternary Logic]]:** optional 1–2 week side-quest for one **fenced sim-only** cell figure; never a
   tape-out path; must not preempt steps 1–3.
5. **[[The Well Physics Datasets]]:** deferred to a **follow-on generalization paper**; at most a fast 2-system
   pilot to de-risk the regime assumption. Not in this submission.

## Why (grounded)
- Tape-out is **trigger-gated off** and CNFET has no foundry; **determinism dominates efficiency** for the regulated
  medical target, so analog CNFET is rejected and even digital CNFET is sim-only today.
- The cheap deterministic probe proved the heuristic threshold leaks **6–39%** distortion on heavy-tailed/sparse
  weights (where stiff/multiscale physics lives) while staying near-optimal on Gaussian — a bounded, reviewer-checkable
  result that converts an assumption into a theorem.
- **Prefer the cheap experiment before the expensive commitment**: software de-risk now, silicon only on a trigger.

## Contradiction resolved
Quantization lens ("do a the_well pilot soon") vs publication lens ("the_well fully out") — **not a real conflict
once sequenced**: the *first* real-weight validation is the program's own FHN weights (in this submission); the_well
multi-system work is the follow-on paper, optionally pre-seeded by a 2-system pilot. The red-team's reorder (gate the
ablation re-derivation before adopting) is folded as step 2.

Saved question: [[What Should Tritone Do Next]].

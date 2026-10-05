---
title: What Should Tritone Do Next
tags:
- tritone
- query
- decision
related:
- '[[TurboQuant]]'
- '[[The Well Physics Datasets]]'
- '[[Optimal Ternary Quantization]]'
- '[[CNFET Ternary Logic]]'
- '[[Tritone Next-Step Decision]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# What Should Tritone Do Next

**Q:** Given a validated ternary FPGA PINN accelerator, CNFET device models, low-bit quantization theory
([[TurboQuant]]), and a large physics corpus ([[The Well Physics Datasets]]), what is the single highest-leverage
next step?

**A:** Not tape-out. **Harden the in-flight IEEE TBioCAS paper with principled quantization**, validated behind a
gate: (1) provenance-audit and fix the 16×16 power blocker; (2) run [[Optimal Ternary Quantization]] on the real
FHN weights and re-derive the physics ablation — adopt only if the robustness headline survives; (3) fold the
optimal threshold + distortion bound in and ship. [[CNFET Ternary Logic]] is a fenced sim-only side-quest;
the_well is a follow-on paper. Full reasoning + red-team in [[Tritone Next-Step Decision]].

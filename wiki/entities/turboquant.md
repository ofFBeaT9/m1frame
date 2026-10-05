---
title: TurboQuant
tags:
- quantization
- kv-cache
- lloyd-max
- llm
- reference
related:
- '[[Tritone Ternary PINN Accelerator]]'
- '[[Optimal Ternary Quantization]]'
- '[[Tritone Next-Step Decision]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# TurboQuant

`github.com/0xSero/turboquant` — an ICLR 2026 **KV-cache compression** system: 3-bit keys / 2-bit values via
**rotation + Lloyd–Max optimal scalar quantization** with theoretical **distortion guarantees** on Beta-distributed
values, integrated into vLLM (≈4.4× KV compression).

For the [[Tritone Ternary PINN Accelerator]] the transferable asset is **not** the method (rotation is a KV-cache
trick) but the **epistemic move**: replace a fixed-shape heuristic with the closed-form minimum-distortion operator
and report a **bound**. That principle, applied to ternary weights, is [[Optimal Ternary Quantization]] and is the
lens that neutralizes the "ad-hoc threshold" reviewer attack in the [[Tritone Next-Step Decision]].

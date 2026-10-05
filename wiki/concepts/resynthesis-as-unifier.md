---
title: Resynthesis as Unifier
tags:
- dsp
- architecture
- resynthesis
- audio
- product
related:
- '[[Synplant 2]]'
- '[[Visco (Forever 98)]]'
- '[[Spectral Morph Engine]]'
- '[[Serum 2]]'
- '[[CHIMERA Resynthesis Synth]]'
- '[[Sample-to-Patch Genopatch]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Resynthesis as Unifier

The **load-bearing insight** that turns "build Serum + Visco + Synplant in one plugin" (a multi-year trap) into
a buildable program: the three reference features are **not three engines** but **three facets of one** —
*resynthesis*, turning a sample into an editable representation, then letting parameters move through it.

| Reference behaviour | Facet of resynthesis |
|---|---|
| [[Synplant 2]] Genopatch | **make** the representation (sample → patch) |
| [[Visco (Forever 98)]] morph | **interpolate** two representations (patch A ⇄ B) — [[Spectral Morph Engine]] |
| [[Serum 2]] engine | **play / modulate / FX** the representation |

So [[CHIMERA Resynthesis Synth]] is **one resynthesis core** wrapped in a morph interpolator, a parameter
fitter ([[Sample-to-Patch Genopatch]]), and a Serum-style playback/mod/FX shell. This reframing is what makes
it tractable for a solo developer — and it also dictates the **build order**: prove and ship the core
(sample → playable representation) first; bolt the harder facets on once each is proven, not promised.

**Honest limit (red-team fold).** The unifier reduces **conceptual** surface and guides **build order** — it
does **not** collapse the build *cost*. The genuinely shared asset is the **STFT analyser + the resynthesis
representation**; the morph interpolator, the wavetable extractor, and the genopatch optimiser are otherwise
**largely independent subsystems**. "One core" is a narrative and sequencing truth, not a claim that three
hard problems become one.

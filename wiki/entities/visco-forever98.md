---
title: Visco (Forever 98)
tags:
- audio
- vst
- morph
- sampler
- reference
related:
- '[[Spectral Morph Engine]]'
- '[[CHIMERA Resynthesis Synth]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Visco (Forever 98)

A commercial instrument (owned by the user) whose signature behaviour is **morphing two one-shot samples
into one** evolving hybrid sound. In CHIMERA it is the **reference for the morph oscillator**, realised as a
[[Spectral Morph Engine]] (single-pass phase vocoder).

> Used only as **documented behaviour** — no binary was inspected or copied. CHIMERA re-derives the morph
> from standard DSP (STFT magnitude interpolation + phase-vocoder reconstruction), not from Visco's code.

Honest limit carried into [[CHIMERA Resynthesis Synth]]: linear spectral interpolation is a *blend*, not a
feature-matched morph (no pitch/formant/transient correspondence) — a documented v2 upgrade path.

---
title: CHIMERA VST Design
tags:
- audio
- vst
- juce
- synth
- dsp
- synthesis
- decision
- chimera
related:
- '[[m1frame]]'
- '[[Visco (Forever 98)]]'
- '[[Serum 2]]'
- '[[Synplant 2]]'
- '[[Resynthesis as Unifier]]'
- '[[Spectral Morph Engine]]'
- '[[Sample-to-Patch Genopatch]]'
- '[[Real-Time Audio Thread Safety]]'
- '[[CHIMERA Resynthesis Synth]]'
- '[[What VST Should I Build]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# CHIMERA VST Design

An [[m1frame]] full-cycle decision (2026-06-29) on building a new **JUCE/C++/VST3 synth** that fuses three
instruments the user owns — [[Visco (Forever 98)]] (morph two one-shots), [[Serum 2]] (wavetable engine +
mod matrix + FX rack), and [[Synplant 2]] (Genopatch: sample → editable patch).

## Verdict
**Build it — but ship the robust piece first and earn the three-pillar identity; do not assert it.**
The unifying insight ([[Resynthesis as Unifier]]) makes it solo-dev-tractable, but the council + a red-team
forced an honest sequencing:

- **v1 = a sample→wavetable synth** ("drop a sound in → a playable wavetable patch with a real mod matrix +
  FX rack"). Robust, finishable, sold on its own merits — **not** marketed as "Serum+Visco+Synplant in one."
- **Phase 2 = the morph oscillator** ([[Spectral Morph Engine]]) — the real differentiator — but only after
  de-risking it on **real** material. It is proven on clean tones (monotonic A→B crossover, exact endpoints)
  yet a stress probe **falsified** the "no catastrophic cancellation" assumption: dissimilar (percussive×tonal)
  morphs inject an onset **click** (crest ~140, ≈6× either source). A cheap envelope-normalisation mitigation
  cut that **81 %** (140→27) — directional, not a finished fix.
- **Phase 3 = deepen the mod matrix + FX rack** toward Serum-shell parity (UI/routing risk, not DSP research).
- **Phase 4 = Genopatch** ([[Sample-to-Patch Genopatch]]) — **hard-gated, may be cut.** A 4-param gradient-free
  fit reached only 65.9 % on an out-of-model target and plateaued, at ~31 s; it does not scale to a full engine.
  The reference (Synplant) is understood to use **trained neural estimation**, so brute-force search is the
  wrong tool — this is R&D with a kill criterion, not a roadmap promise.

## Why this and not the naive build
"Serum + Visco + Synplant in one plugin" is a multi-year trap. The leverage was finding the **one** technology
underneath ([[Resynthesis as Unifier]]) and proving its core **cheaply in software** before any C++ — then
letting an independent red-team strip the overclaims. All probe numbers are **synthetic/directional**; the
first real action is to re-run them on the user's own one-shots. Real-time viability hinges on
[[Real-Time Audio Thread Safety]] (a use-after-free in the hand-off was found and fixed this cycle).

Subject entity: [[CHIMERA Resynthesis Synth]]. Saved question: [[What VST Should I Build]]. Run via [[m1frame]].

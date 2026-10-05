---
title: CHIMERA Resynthesis Synth
tags:
- audio
- vst
- juce
- synth
- dsp
- chimera
- morph
- resynthesis
related:
- '[[Visco (Forever 98)]]'
- '[[Serum 2]]'
- '[[Synplant 2]]'
- '[[Resynthesis as Unifier]]'
- '[[Spectral Morph Engine]]'
- '[[Sample-to-Patch Genopatch]]'
- '[[Real-Time Audio Thread Safety]]'
- '[[CHIMERA VST Design]]'
- '[[m1frame]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# CHIMERA Resynthesis Synth

A proposed **JUCE 7 / C++ / VST3** software synthesizer (working title; trademark clearance pending).
Its premise: **drop in a sound, get a living, editable patch** — re-pitch it, re-shape it, morph it against
a second sound, and run it through a modern modulation matrix + FX rack.

## What it fuses (the user owns all three)
- [[Visco (Forever 98)]] — morph **two one-shots** into one hybrid → CHIMERA's morph oscillator.
- [[Serum 2]] — wavetable engine + deep **mod matrix** + **FX rack** → CHIMERA's playback/modulation shell.
- [[Synplant 2]] — **Genopatch** turns a sample into an *editable* patch → CHIMERA's offline sample-fitter.

## The load-bearing idea
These are not three engines but three facets of one — see [[Resynthesis as Unifier]]. The core is the
[[Spectral Morph Engine]] (proven in software this cycle); the riskiest piece is [[Sample-to-Patch Genopatch]]
(feasible but expensive/approximate — gated to v2). Shipping it without glitches hinges on
[[Real-Time Audio Thread Safety]].

## Status (2026-06-29)
DSP **core proven in Python** (`studies/chimera-vst/dsp_probe.py`, deterministic); a **compilable JUCE
scaffold** exists but is **not built** (no JUCE/CMake on the box). Full verdict + phased build plan in
[[CHIMERA VST Design]]. Designed via [[m1frame]].

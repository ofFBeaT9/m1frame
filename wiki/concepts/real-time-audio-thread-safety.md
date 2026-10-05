---
title: Real-Time Audio Thread Safety
tags:
- audio
- realtime
- juce
- threading
- dsp
related:
- '[[Sample-to-Patch Genopatch]]'
- '[[Spectral Morph Engine]]'
- '[[CHIMERA Resynthesis Synth]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Real-Time Audio Thread Safety

The discipline that decides whether a synth glitches: the **audio thread must never allocate, never lock, and
never touch the filesystem.** Everything it needs is pre-built and handed over without blocking.

**CHIMERA's contract**
- **Thread split.** A background Loader/Analysis thread runs the STFT analysis (and the offline
  [[Sample-to-Patch Genopatch]] fit) and produces an **immutable** `AnalysedSample`. The audio thread only
  ever reads already-built data.
- **Lock-free hand-off.** Publish the new analysis via an atomic swap. (The naive "double buffer + atomic
  index flip" needs care — *who frees the old buffer, and when* — so the safe pattern is message-thread
  reclaim or `std::atomic<std::shared_ptr>` / an `AbstractFifo`, not a bare index. This is a council must-fix.)
- **Pre-allocation.** All FFT plans, overlap-add ring buffers, and per-voice scratch are sized at
  `prepareToPlay` to max-block × max-voices. Modulated params use `LinearSmoothedValue` (no zipper noise).
- **CPU escape hatch.** Per-voice STFT resynthesis ([[Spectral Morph Engine]]) is expensive, so a **Bake**
  mode freezes a morph into a cheap wavetable for full polyphony; live-morph voices are capped.

Without this, [[CHIMERA Resynthesis Synth]] is a demo that crackles under load. With it, the morph is shippable.

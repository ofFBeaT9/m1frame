---
title: Spectral Morph Engine
tags:
- dsp
- morph
- phase-vocoder
- stft
- audio
related:
- '[[CHIMERA Resynthesis Synth]]'
- '[[Real-Time Audio Thread Safety]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Spectral Morph Engine

The technique that morphs **two one-shots into one**: analyse both with an **STFT**, then for a morph
position `p ∈ [0,1]` reconstruct a hybrid frame-by-frame.

```
Mp     = (1-p)·|A| + p·|B|                  # interpolate MAGNITUDES
omega  = (1-p)·instFreq(A) + p·instFreq(B)  # blend instantaneous frequency
phase += omega                              # SINGLE-PASS accumulate (phase vocoder)
out    = ISTFT(Mp · e^{i·phase})            # overlap-add
```

**Why single-pass, not Griffin-Lim:** Griffin-Lim recovers phase by *iterating* forward/backward FFTs — fine
offline, fatal in real time. Per-bin phase accumulation is one pass and matches the audio-thread budget.

**Proven (this cycle, deterministic):** on clean tones the crossover is monotonic — spectral distance to A
rises 0→6.87, to B falls 6.87→0, centroid sweeps 2057→359 Hz, endpoints reconstruct exactly (dist 0.0).

**Honest limit (folded from the council DSP lens + a stress probe):** this is *spectral-envelope blending*,
validated only on harmonic, steady-state tones — the **best case** for bin-wise interpolation. A stress probe
on **percussive** material then **falsified** the engine's own "no catastrophic cancellation" prediction:
endpoints stay faithful, but **intermediate morph positions inject an onset-CLICK artifact** — crest factor
blows up to ~140 (≈6× either source) when the two sources are dissimilar (percussive × tonal). A cheap
**envelope-normalisation** mitigation cut that blowup **140 → 27 (81 %)** — *directional evidence, not a
finished transient strategy*. So v1 restricts morph to tonal/sustained material; transient handling
(detect + onset passthrough) is a gated Phase-2 upgrade, as is true *feature-matched* morph (transient align +
partial correspondence) and keyboard-tracked repitch. **All numbers are synthetic/directional** until re-run
on real one-shots. Powers [[CHIMERA Resynthesis Synth]]; constrained by [[Real-Time Audio Thread Safety]].

---
title: What VST Should I Build
tags:
- audio
- vst
- query
- decision
- chimera
related:
- '[[Resynthesis as Unifier]]'
- '[[Spectral Morph Engine]]'
- '[[Sample-to-Patch Genopatch]]'
- '[[CHIMERA VST Design]]'
- '[[CHIMERA Resynthesis Synth]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# What VST Should I Build

**Q (2026-06-29):** "Combine Visco's two-one-shot morph + a Serum-2-style engine/FX/modulation + Synplant-style
sample-to-patch reversing, as one new VST. Build it."

**A — short:** Build **CHIMERA**, but as a **phased product**, not a three-headed launch. The three reference
features are facets of one technology — *resynthesis* ([[Resynthesis as Unifier]]) — so build the core first:

1. **Ship v1 = a sample→wavetable synth** (drop a sample → a playable wavetable voice + a real mod matrix + a
   4-unit FX rack). Honest, finishable, sellable on its own. ~**3–6 months** solo for a polished build.
2. **Phase 2 — morph** ([[Spectral Morph Engine]]): the differentiator, gated behind de-risking on real
   percussive/vocal one-shots (a stress probe found a click artifact on dissimilar material; an env-norm fix
   cut it 81 %, directional).
3. **Phase 3 — deepen mod matrix + FX** toward Serum-shell parity.
4. **Phase 4 — Genopatch** ([[Sample-to-Patch Genopatch]]): hard-gated, may be cut; gradient-free search is the
   wrong tool at full-engine scale (the reference uses trained neural estimation).

**Proven this cycle (synthetic/directional, deterministic):** morph crossover is clean on tones (exact
endpoints); genopatch is feasible but expensive/approximate; the RT architecture is sound after a use-after-free
fix. **Action #0:** re-run the probes on *your real one-shots* before writing more C++. Full reasoning:
[[CHIMERA VST Design]]; subject: [[CHIMERA Resynthesis Synth]].

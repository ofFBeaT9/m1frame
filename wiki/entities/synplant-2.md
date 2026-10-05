---
title: Synplant 2
tags:
- audio
- vst
- genopatch
- resynthesis
- reference
- ml
related:
- '[[Sample-to-Patch Genopatch]]'
- '[[CHIMERA Resynthesis Synth]]'
created: '2026-06-29'
sources:
- studies/chimera-vst
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Synplant 2

Sonic Charge's synthesizer (owned by the user) whose standout feature, **Genopatch**, **reverse-engineers an
arbitrary sample into a synthesizable, editable patch** using a machine-learning / search approach. It is the
reference for CHIMERA's hardest feature — see [[Sample-to-Patch Genopatch]].

The cheap experiment this cycle confirmed *why* this is the long pole: gradient-free fitting of even a tiny
4-parameter model to a real sample is **approximate** (plateaus at a large residual) and **slow** (~31 s).
So in [[CHIMERA Resynthesis Synth]] genopatch is gated to **v2, offline, monophonic-tonal targets**, not v1.

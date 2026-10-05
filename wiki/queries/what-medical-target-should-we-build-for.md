---
title: What Medical Target Should We Build For
tags:
- query
- decision
- clinical-target
- ecg
- hardware-roadmap
related:
- '[[Quantization-Induced Clinical Risk]]'
- '[[Clinical Target Decision (August 2026)]]'
created: '2026-08-06'
sources:
- _EXTRACT_01_ternary_hardware
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Q: Of all biomedical edge-AI targets, which one should the hardware serve — and what hardware work is actually worth doing?

**A: 12-lead ECG as the substrate, but the contribution is
[[Quantization-Induced Clinical Risk]], not an accelerator. And the hardware roadmap
inverts the priorities we came in with.**

## The target

Not "a ternary ECG accelerator" — that exists as taped-out silicon at 746 nW
(TBioCAS 2022). Not "we match FP32 on PTB-XL" — a *random* encoder does that
(arXiv:2602.17531). The surviving claim is that the field's universal "<1% accuracy loss"
statistic conceals non-uniform, clinically weighted per-class damage — and only a clinician
can build the harm matrix that reveals it.

**Pre-registered kill test, before any RTL:** four precisions in PyTorch, inter-patient
splits, AAMI mapping. If per-class degradation is uniform, there is no paper. One weekend.

## The hardware roadmap (ordered by value ÷ effort)

| # | Item | Gain | Effort |
|---|---|---|---|
| E1 | Weights → **on-package 8 MB PSRAM**, stream from fabric | ~**8×** latency; converts transfer-bound → compute-bound | 2–3 wk |
| E2 | **−X broadcast + shared adder tree** (drop per-PE accumulators) | 22.7 → ~10–13 LUT4/MAC ⇒ 16×16 becomes **~26×26 on the same $20 chip** | 3–4 wk |
| E3 | **Re-measure power honestly** at 16×16, core rail, N≥20 | Credibility; retires the unsafe 1.56× figure | 1–2 wk |
| E4 | **1.6-bit packing** (5 trits → 8 bits, 3⁵=243≤256) | Exactly **1.25×** weight density | 1 wk |
| E5 | Tang Nano 20K (~$25–30) as a second scaling point | Scaling *curve* instead of a single point; same toolchain | 1–2 wk |

**The inversion that matters:** 1.6-bit packing — the technique that motivated this whole
enquiry — ranks **last**. Once weights live in PSRAM (E1), 20% of PSRAM bandwidth is not the
bottleneck. E1 and E2 are worth ~8× and ~2.6×; E4 is worth 1.25× of a resource that is no
longer scarce.

## Board decision

**Stay on the Tang Nano 9K; add a Tang Nano 20K.** Reasons: PTB-XL needs one inference per
10 s and current compute is ~8 ms — already ~1,250× faster than the clinical requirement, so
more LUTs buy throughput that cannot be used. The Gowin open-source path
(Yosys → nextpnr-himbaechel → apicula → openFPGALoader) is a real asset for a project whose
thesis is auditability. And **$20 vs a $15–25 k multi-U280 baseline is the story** — a $249
Kria deletes that narrative and buys nothing usable.

## Where the "thousands of patients" asset belongs

Not as training data — the open corpora are larger (CODE-15%: 345,779 exams; MIMIC-IV-ECG:
~800,000). Its unique value is as an **independent external validation cohort**, which is
exactly what the 2025 Chagas challenge showed the field lacks: the winning model
(TPR@5% = 0.323, 41 ranked teams) lost ~64% moving to the most asymptomatic population.
External validity is the scarce good, and it is the one an employed clinician can supply.

## What was rejected

See [[Clinical Target Decision (August 2026)]] for the full kill list and its criteria.
Bit-exactness as a *novelty claim* was rejected four ways — hls4ml and CGRA4ML already do
it, commercial toolchains ship bit-accurate simulation modes, any integer fixed-point
datapath is bit-exact by construction, and FDA's SaMD framework explicitly adopts
performance-based acceptance criteria **rather than** bit-exact reproducibility. It survives
only as methodology.

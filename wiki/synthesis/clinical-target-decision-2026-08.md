---
title: Clinical Target Decision (August 2026)
tags:
- decision
- clinical-target
- ecg
- fpga
- publication-strategy
- red-team
related:
- '[[Quantization-Induced Clinical Risk]]'
created: '2026-08-06'
sources:
- _EXTRACT_01_ternary_hardware
- _EXTRACT_02_pinn_physiological
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Clinical Target Decision (August 2026)

A three-agent cycle evaluating the full space of biomedical edge-AI targets, with the
hardware track explicitly kept open (no submission). Three findings were verified directly
against primary sources, not relayed.

## What died, with citations

**1. Ternary + ECG + hardware is taken.** Abubakar, Yin, Tan, Jiang & Wang, *A 746 nW ECG
Processor ASIC Based on Ternary Neural Network*, IEEE TBioCAS 16(4):703–713, 2022
(DOI 10.1109/TBCAS.2022.3196059). A 3-layer feed-forward **ternary** network for cardiac
rhythm classification, 65-nm near-threshold CMOS, **746 nW**, **1 KB total on-chip memory**,
13 abnormal-rhythm classes. Taped out, in the exact venue this project targeted. Two agents
found it independently; verified.

Consequence: **no wearable-power claim is available.** 746 nW is a floor no FPGA reaches —
SRAM configuration static power alone sits orders of magnitude above it.

**2. PTB-XL cannot carry a headline.** Berger, Prakah-Asante, Guttag & Stultz, *Position:
Evaluation of ECG Representations Must Be Fixed*, arXiv:2602.17531 (MIT). Verified finding:
**a randomly initialized encoder with linear evaluation matches state-of-the-art
pre-training on many tasks.** If a random encoder ties SOTA, then "our ternary model matches
FP32 on PTB-XL" measures nothing about the ternary model. The benchmark is a harness, not a
result.

**3. A 256×256 array is arithmetically impossible.** At the current 22.7 LUT4/MAC, 65,536
MACs ≈ **1.49 M LUT4** — more than an entire Alveo U280. TerEffic's 16,300 tok/s is a
*multi-U280* number (370 M params × 1.6 bits = 74 MB vs ~41 MB on-chip per card), i.e. a
**$15–25 k** system. TerEffic also uses **3,041 DSPs (33.7%)**; it is not LUT-only.

## What survives

**[[Quantization-Induced Clinical Risk]]** — the one contribution that needs an MD who
writes RTL, cannot be taken by buying a bigger FPGA, and has a cheap pre-registered kill
test. Bit-exactness is demoted from *claim* to *instrument*.

## Kill list (with the criterion that killed each)

| Target | Killed on |
|---|---|
| MRI reconstruction | Power not binding (multi-kW scanner); no k-space access; 10–100 M params |
| ICU deterioration (MIMIC-IV) | Mains-powered bedside monitor; no power/latency/determinism argument |
| Fetal CTG | 552 recordings (CTU-UHB) — the EGG trap again |
| Implantable ICD / RNS | Perfect physics, no open data (largest study: 54 events / 49 cases) |
| POCUS, pathology, retinal | 10⁶–10⁸ MACs/frame at 10–30 fps — a throughput problem ternary can't fix |
| CGM / closed-loop | Problem *too small*; OhioT1DM = 12 patients |
| Wearable AF / PPG | Apple, Fitbit, Samsung all FDA-cleared |
| Wearable-power framing generally | The 746 nW ASIC |

## Correction to the record

Two agents' memory arithmetic conflicted. The GW1NR-9 carries **64 Mbit (8 MB) of
on-package PSRAM** plus 32 Mbit SPI flash and **20 × 18×18 hardware multipliers** — not
merely 468 Kbit BSRAM. The claim that "the PTB-XL input tensor alone exceeds on-chip
memory" is therefore **wrong**. Capacity was never the constraint; **bandwidth** is, and
the fix is on-board.

Corollary: "zero DSP blocks" is a **design choice, not a chip property**. Stated as a
property it is falsifiable from the datasheet and costs credibility on everything else.
Stated correctly — *zero DSPs in the entire design, unlike TerEffic's 33.7%* — it is a
stronger claim than the one it replaces.

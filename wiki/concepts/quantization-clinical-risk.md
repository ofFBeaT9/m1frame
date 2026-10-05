---
title: Quantization-Induced Clinical Risk
tags:
- quantization
- clinical-safety
- ecg
- edge-ai
- evaluation-methodology
related:
- '[[Physics-Constrained Quantization Robustness]]'
created: '2026-08-06'
sources:
- _EXTRACT_01_ternary_hardware
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Quantization-Induced Clinical Risk

The whole edge-medical-AI literature reports quantization cost as a **single aggregate
number** — "<1% accuracy loss", "macro-F1 drops 0.004", "96.90% vs 97.09%". That statistic
is clinically meaningless, and the reason is structural:

- Aggregate metrics average over classes.
- Class prevalence in cardiology is wildly skewed — NORM dominates, VF/VT and high-degree
  AV block are rare.
- Quantization removes capacity, and capacity is spent first on the classes with the least
  training support.
- Therefore the classes most likely to degrade under aggressive quantization are exactly
  the **rare, life-threatening** ones, and their degradation is invisible in the macro
  average.

So "1% accuracy loss" may be an 8% collapse in ventricular-tachycardia sensitivity hidden
under a 0.1% gain on normal sinus rhythm. **Nobody has measured this**, because measuring
it requires a harm weighting that only a clinician can construct.

## The measurement

One model family, four precisions (FP32 / INT8 / ternary / binary), identical training,
**inter-patient splits** and **AAMI class mapping** (both routinely violated — see below),
evaluated across ≥2 datasets. Report *per-class* degradation curves, then weight them by a
clinician-defined harm matrix: missing VF is not the same error as confusing two benign
morphologies.

## Why the field can't do this itself

Silva et al. (arXiv:2503.07276) document that ECG classification studies "fail to follow
standardization protocols", that "few properly consider patient-independent partitioning",
and that hardware constraints for real deployment "are often overlooked". A measured example
of the split artifact: random beat-level splitting raised SVEB recall from **9.7% to 90.0%**
versus an honest inter-patient split. Most published 99%-accuracy edge-ECG results are that
artifact.

## The kill criterion (state before running)

If per-class degradation under quantization turns out **uniform**, there is no finding and
no paper. This is a one-weekend PyTorch test and it must be run before any RTL is written.
The [[Physics-Constrained Quantization Robustness]] failure was caused precisely by building
a program on an effect nobody had first confirmed existed.

## Role of the hardware

Bit-exactness is **not** the contribution here — it is the instrument. Because the datapath
is integer-exact against the software reference, per-class conclusions drawn in software
transfer to deployed silicon without requalification. That makes a $20 board a legitimate
*reference instrument*, and makes its small size irrelevant rather than embarrassing.

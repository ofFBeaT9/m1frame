---
title: TRITONE Full-Stack Architecture
tags: [tritone, synthesis, architecture, organ-on-chip, photonics, ternary, reram, robotics, schedule]
related: ["[[TRITONE Multiscale Twin Milestone]]", "[[Tritone Ternary PINN Accelerator]]", "[[CNFET Ternary Logic]]", "[[Optimal Ternary Quantization]]"]
created: 2026-10-30
sources: ["TRITONE_revised_scientific_guide_2026-10-30_fullstack", "studies/tritone-fullstack"]
page_type: synthesis
confidence: medium
---

# TRITONE Full-Stack Architecture

Synthesis of the full-stack revision of the TRITONE guide (30 Oct 2026, evening), produced by the m1frame pipeline in native mode: BMAD plan, four grounding investigations, build, three-reviewer council with an independent red team, two QA gates. Study folder: `studies/tritone-fullstack/`.

## Thesis
- The instrument is a chain of layers: raw biology → tissue/cartridge → fluidics and robotics → sensing → acquisition and time base → edge compute → host compute → models → orchestration/AI harness → data contract → twin and report. Only the time base, the models, the harness and the data contract are TRITONE's own; everything else is bought, borrowed or outsourced until a measurement shows it limits the science.
- Nothing exotic sits on the critical path. Only the 1 ms pump/valve/thermal loop needs the edge for its deadline (S10). The array's arithmetic is not the limit (the S12 classifier needs ~500 MACs per measurement); the untested limits are the fabric beside the array and the board's I/O. The Tang Nano 9K has no camera receiver or PCIe/USB3, so the camera front end needs a different FPGA.

## Key results (all synthetic, reproducible from code)
- **S10 data budget:** about 142 kB/s and 12 GB/day per cartridge at L0–L2 settings; about 2 GB per four-hour unit; 264–319 GB for the M0 campaign. Link reductions of 60–400× for the optical front end are assumed, not measured.
- **S11 schedule recovery:** four levers act on M0 (CRO, commercial chip first, automated sampling, host lab); none alone gains more than ~half a year; together they move M0 at the current scale from 2030 Q1 to 2028 Q2 (funded team 2028 Q3 → 2027 Q4). With the later custom cartridge and a 50% grant-refusal risk charged, the research-use instrument moves 2035 Q3 → 2032 Q4. The end goal moves ~2 years (2049 Q4 → 2047 Q3).
- **S12 light scattering:** Mie theory says a 32-angle detector sees nuclear shrinkage in forward angles and organelle-size changes at wide angles; the organelle change carries most of the signal (86% vs 67% alone at level 0.3). Ternary weights cost about 2 points against float; logistic regression does as well. 9,000 dot products replayed through the v2.2 array RTL in Icarus: 144,000 lane results, 0 mismatches (swapped-code control: 98,669). Sampling setting makes accuracies conservative (24 → 96 draws: 89% → 98%). Proposed here; no 2023–2026 study verified scattering as a drug-response readout.

## Biology limits folded in
- Caco-2 has almost no functional CYP3A4 (midazolam extraction 0.016 vs 0.5 enteroids, 0.6 tissue) and does not respond to rifampicin → M0 is a passive/paracellular claim only; M1 moves to organoids.
- On-chip recovery as low as 11–41%; evaporation up to ~40% CLint bias → mass-balance gate before any sealed prediction.
- Most intestinal metabolite appears luminally → M1 samples both compartments.
- Cross-site imaging transfer is near chance → no sealed prediction depends on a cross-site imaging endpoint.
- The international organ-chip qualification study (ILMERAC) is Caco-2-based → M0 is on the regulatory on-ramp.

## Model stack order
Mechanistic baselines → hierarchical Bayesian calibration (90% interval within 2-fold, after the CONFIRMS protocol) → inverse PINN only after identifiability analysis → learned residual only on a named, reproducible gap.

## Compute placement
- Measured bar: HERMES PCM 9.76 TOPS/W peak, 2.48 high-precision; NeuRRAM 85.7% CIFAR-10 only with chip-in-the-loop; Hailo-8 26 TOPS at 2.5 W (vendor).
- TCIM0 (the user's ReRAM ternary tile, [[Tritone Ternary PINN Accelerator]] lineage): ~0.80 nJ per 72 × 24 tile operation (1,728 ternary MACs) ≈ 0.5–0.7 pJ per ternary MAC — within a few-fold of a commercial INT8 vendor figure, but not comparable (ternary vs INT8; simulated logic vs chip peak). Its own record: energy is not the argument; non-volatile storage in a small area is. A research vehicle.
- CNFET: ~10⁴-transistor systems, no open process ([[CNFET Ternary Logic]] stays a simulation asset). REBEL-6 is a public specification (ternary-workbench repo); no public silicon found.
- Photonics: the fitting idea is optical pre-processing in front of the camera, not a photonic compute product.

## AI harness rule
Agents propose, a deterministic verifier (versioned, with test vectors) checks, a named person approves; agents cannot write to sealed forecasts, the data contract or the analysis plan, and read only values available at forecast time; hard limits live in firmware. Basis: best model 59% on a 149-task wet-lab protocol-modification benchmark (2026; LLM-graded, no human baseline).

## Contradictions / flags
- Supersedes the M0 0–6-month window recorded in [[TRITONE Multiscale Twin Milestone]] (withdrawn on 30 Oct).
- An earlier investigation compared TCIM0 per tile operation with Hailo per single operation (~4,000×); a first draft then said ~two orders per MAC. Both wrong: the design record defines a product as a 72 × 24 tile operation.
- M0 is reframed as an instrument-qualification milestone (S4: barrier permeability is the least valuable handoff when Fa is well known).
- Oxygen finding trimmed to hypoxia only (TEER −70%, dextran permeability ×6); the physioxia direction could not be re-checked.

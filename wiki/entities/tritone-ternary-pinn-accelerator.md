---
title: Tritone Ternary PINN Accelerator
tags:
- tritone
- ternary
- pinn
- fpga
- asic
- medical
- hardware
related:
- '[[Optimal Ternary Quantization]]'
- '[[CNFET Ternary Logic]]'
- '[[TurboQuant]]'
- '[[The Well Physics Datasets]]'
- '[[Tritone Next-Step Decision]]'
- '[[m1frame]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
page_type: entity
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Tritone Ternary PINN Accelerator

A validated **ternary-weight (TWN)** physics-informed neural network (PINN) accelerator. Today it runs
**bit-exact and deterministic** on a $20 Tang Nano 9K FPGA, computing a real-time FitzHugh–Nagumo /
Hodgkin–Huxley neuron surrogate for a regulated edge-**medical** target.

## Measured evidence (in `Desktop/results/`)
- PINN inference **50/50 PASS, 0.0 rel error, 107.3 mW, 37.18 inf/s** (27-sample run).
- 4×4 **ternary** MAC array **96.25 mW / 3696 inf/s** vs 4×4 **binary** **100.54 mW / 2468 inf/s** —
  ternary wins on **both** power and throughput (≈1.56× energy, 1.50× throughput), **0 DSP vs 8 DSP**.
- Verilog for ternary + binary MAC arrays, FHN cubic LUT, HH neuron, SPI slave all exist.

## Governing principle
For a regulated edge-medical workload, **determinism dominates efficiency** — the best system is the cheapest
**bit-exact** one that clears the FDA bar, not the highest TOPS/W. Analog substrates (photonics, charge-domain
CIM, ReRAM) forfeit bit-exactness and are rejected. The chip path is a **trigger-gated, fully-digital ternary
ASIC** (SKY130 golden-vector vehicle → TSMC 22/28 nm), and the trigger has **not** fired — FPGA+MCU remains correct.

The program's near-term value is the **publication** (IEEE TBioCAS). Its quantization is strengthened by
[[Optimal Ternary Quantization]]; [[CNFET Ternary Logic]], [[TurboQuant]] and [[The Well Physics Datasets]] are
new inputs weighed in the [[Tritone Next-Step Decision]]. Built/analyzed with [[m1frame]].

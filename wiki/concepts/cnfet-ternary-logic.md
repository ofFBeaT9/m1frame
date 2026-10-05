---
title: CNFET Ternary Logic
tags:
- cnfet
- carbon-nanotube
- ternary
- multi-valued-logic
- simulation
related:
- '[[Tritone Next-Step Decision]]'
- '[[Tritone Ternary PINN Accelerator]]'
created: '2026-06-28'
sources:
- studies/tritone-next-step
- C:/Tritone SoC
page_type: concept
confidence: low
evidence_status: legacy provenance requires source ingest
---

# CNFET Ternary Logic

Carbon-nanotube field-effect transistors (CNFETs) are **transistors** — so unlike the rejected analog substrates,
digital CNFET logic is **bit-exact at the logical abstraction**, and CNFETs natively favor **multi-valued /
ternary** logic. The `C:\Tritone SoC` folder holds the Stanford CNFET Verilog-A device models (L1/L2/L3) plus the
**ADMS** Verilog-A→SPICE compiler.

## Classification for the program
It is a **simulation / characterization asset, NOT a tape-out path**: CNFET has **no commercial PDK / no foundry**
(research-fab only, MIT RV16X-NANO maturity). It cannot occupy the SKY130 or TSMC tape-out slots, and none of the
program's tape-out triggers are answered by a non-existent process node.

## Most it can responsibly contribute now
One **fenced, SIM-ONLY** cell-level energy/area figure for a ternary MAC cell, characterized in SPICE via ADMS —
labelled *nominal-corner, simulated, no PDK*, not comparable on equal footing to the FPGA's **measured** numbers
(the same discipline as the existing fenced 7 nm projection). A 1–2 week optional side-quest that must not preempt
the headline work. See [[Tritone Next-Step Decision]] and [[Tritone Ternary PINN Accelerator]].

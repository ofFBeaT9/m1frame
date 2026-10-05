---
title: What Is Our Next Research Step
tags:
- query
- decision
- publication-strategy
- experiment-design
related:
- '[[What Should Tritone Do Next]]'
- '[[Graphs Chips and Cells Revised v2.docx]]'
created: '2026-08-05'
sources:
- graphs_chips_and_cells_revised_v2docx
- _DOCX_sci_ai_arch_eval
- _EXTRACT_02_pinn_physiological
- _EXTRACT_08_hamiltonian_monte_carlo
page_type: query
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Q: Given the corpus, the two new documents, and Tritone — what is the most logical next step?

**A: Run the quantisation-robustness experiment across a PDE benchmark suite. One
experiment, ~6 weeks, no new hardware, no clinical data, and it is publishable whichever
way it comes out.**

## The experiment

**Question.** Does a physics residual confer robustness to weight quantisation in general,
or was the Tritone result an artifact of one ODE system?

**Design.** Standard PINN benchmark PDEs — Burgers, Poisson, Allen–Cahn, Navier–Stokes —
plus the existing FHN/Hodgkin–Huxley system as the anchor that ties back to measured
hardware.

Required arms per PDE (the third is the red team's, and is not optional):

| Arm | Purpose |
|---|---|
| λ > 0, physics-informed | the claim |
| λ = 0 twin at matched clean accuracy | the original control |
| **λ = 0 + magnitude pruning to matched sparsity** | **excludes "sparsity is just a regulariser"** |
| λ > 0 with a *wrong* PDE residual | excludes "any extra loss term regularises" |

**Sweep.** τ ∈ {0.3 … 1.2} as before, plus INT8 and binary, so the result is a precision
curve rather than a ternary anecdote.

**Primary outcome.** The **sign of the MAE-versus-sparsity slope**. Tritone measured −0.027
(physics) against +0.026 (twin). The claim survives if the sign flip reproduces on ≥3 of 5
PDEs.

**Kill criterion — state it before running.** If arm 3 reproduces the negative slope
without any physics term, the finding is pruning-as-regularisation and the whole thesis is
dead. Publish that; it is still a useful negative result, and it is better to find it in
six weeks than after a year of building the USNO on top of it.

**Hardware role.** Software simulation first. The Tang Nano 9K validates one bit-exact
point per PDE — enough to keep the "measured, not simulated" property that distinguishes
this work from every quantisation paper that stops at PyTorch.

## Why this and not the alternatives

**Not the USNO.** Its topology module was overtaken in June 2026 by at least four groups
(Topological Neural Operators, Cellular Sheaf NOs, Hodge-decomposition NOs, Laplacian-NO
approximation theory), its chosen PLI vectorisation is the expensive option that Grlj &
Lauda showed is unnecessary, roughly half its eight loss terms are architecture misfiled as
losses, and its uncertainty module solves loss-balancing while claiming to solve risk
assessment. Building it means competing with well-resourced groups on their ground with a
weaker hand.

**Not the survey as-is.** *Graphs, Chips and Cells* spans five fields and no venue owns it.
Its genuinely strong, verified core is narrower: **heterogeneous integration** — EUV only
for the nanoscale functional element, cheap polymer for the fluidic body — plus ISO 22916
interoperability plus the imec 300 mm nanopore result. That is a focused perspective piece
with a real argument. The five-section sweep is not placeable.

**Because this is where we are unique.** Two independent literature searches found no
PINN-on-FPGA inference line of work, and the general quantisation literature asserts the
*opposite* of our measurement. We hold bit-exact hardware evidence almost nobody can
produce, for a claim the field expects to be false.

## Sequencing

1. **Now → ~6 weeks.** The benchmark experiment above. Target a SciML venue (Journal of
   Computational Physics, *Machine Learning: Science and Technology*, or a NeurIPS/ICLR
   SciML workshop) — this is a scientific-ML claim, not a hardware claim, and should not be
   filed as one.
2. **In parallel, low cost.** Cut *Graphs, Chips and Cells* down to the heterogeneous-
   integration + standardisation argument. It is already fact-checked; it only needs
   narrowing.
3. **After (1) reports.** Re-open the USNO — but as an *uncertainty* paper, not an
   architecture paper. The open seam is that PINN gradient pathology and HMC's stability
   cliff at ε→2 are the same loss-geometry problem viewed from optimisation and from
   sampling. Nobody has connected them, the USNO document never mentions posterior
   sampling, and Neal's chapter is already in the corpus.
4. **Not yet.** Tape-out. Unchanged from [[What Should Tritone Do Next]] — the trigger
   remains volume, a sub-5 mW requirement, or a certification submission.

## Caveats

Confidence is **medium**, not high. The finding rests on five thresholds, one PDE, and a
control the project's own notes describe as compromised by an identifiability ceiling. The
recommendation is precisely to fix that — it is not a claim the finding is already true.

Under the Context-of-Use model (Ingber, *Cell Stem Cell* 2026), none of this constitutes a
clinical claim: qualification attaches to a technology plus one named application,
reproduced at two independent sites.

Source record: [[Graphs Chips and Cells Revised v2.docx]].

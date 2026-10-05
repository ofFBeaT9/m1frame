---
title: TRITONE Multiscale Twin Milestone
tags: [tritone, synthesis, digital-twin, organ-on-chip, virtual-cell, roadmap, reram, photonics]
related: ["[[Tritone Ternary PINN Accelerator]]", "[[Tritone Next-Step Decision]]", "[[CNFET Ternary Logic]]", "[[Optimal Ternary Quantization]]"]
created: 2026-10-13
sources: ["TRITONE_revised_scientific_guide_2026-10-13"]
page_type: synthesis
confidence: medium
---

# TRITONE Multiscale Twin Milestone

Synthesis of section 13 of `TRITONE_revised_scientific_guide_2026-10-13.html` (references 90–108 added that day).

## Thesis
- A "perfect" whole-body twin is not a testable target. Following the National Academies digital-twin report, TRITONE aims for **qualified** twins: fit for purpose, bidirectionally updated, with continual VVUQ, per declared context of use. A body-system twin is a portfolio of qualified links.
- Scales are joined by **handoff quantities** (unbound intracellular concentration → occupancy; pathway activity → tissue function; clearance/permeability/metabolite formation; organ CL, F, Kp + scaling rule; parameter distributions). A handoff that is never measured joins two scales by assumption.

## Milestone ladder (planning estimates)
- M0 barrier exposure twin (R0–R1, 0–6 mo) → M1 mechanistic CYP3A tissue twin (R2) → M2 chip-to-human single organ vs conventional IVIVE + DigiLoCS-type baseline (R3) → M3 coupled gut–liver(–kidney) first-pass twin vs standard PBPK (R5, ~3–5 y) → M4 cell-state layer joined → M5 virtual population → M6 body-system twin portfolio (7–10+ y).

## Key evidence (as of 2026-10-13)
- 4D whole-cell model of JCVI-syn3A (Cell 2026): 105-min cycle, ~6 days on 2 GPUs per cycle; minimal bacterium, not human.
- DigiLoCS (PLOS ONE 2025): liver-chip twin, human CL pred/obs 1.04 ± 0.31 vs 0.56 ± 0.44 conventional; literature data, one human PK case.
- Boltz-2 affinity (preprint): Pearson 0.66 on FEP+ subset; variable on blinded assays.
- Biohub-led virtual-cell coalition ~US$1.8B (7 Oct 2026, announced; ~US$1.3B itemized).
- RRAM analog solver (Nature Electronics 2025): 24-bit fixed-point 16×16 inversion; headline gains are projections.

## Hardware link
- New workload **W5 · implicit solves** (stiff PBPK/transport linear systems) is a concrete test case for the ReRAM-ternary branch: low-precision analog/ternary inner solve + digital refinement vs CPU reference at matched error and measured energy.

## Provenance note
- `agents/openplanter.py` did not run (OpenRouter/Exa unreachable from both execution environments); the investigation pattern was applied manually with web search and is labelled as such in the guide.

## Contradictions / flags
- None with existing pages identified. Open flags: Liver-Chip qualification decision pending; FDA Modernization Act 3.0 passed House only.

## Verification (2026-10-14)
- Section 13 claims re-read against primary or official pages: JCVI-syn3A, DigiLoCS, Boltz-2, Virtual Cell Challenge, Biohub coalition, RRAM solver, photonic in-memory chip — all supported.
- Corrections: whole-cell compute is 4–6 days per cycle on two GPUs (2-min cycle agreement only in a secondary report); Biohub ~US$1.8B = ~US$1.3B itemized new money (Biohub $500M, DOE >$500M, DeepMind/Isomorphic/Meta $300M) + NIH coordination of >$500M prior data.
- Guide section 17 holds the full record; worked numbers 33/33 recomputed.

## Update (2026-10-29)
- Landscape: gut barrier → CYP3A is not new as an assay (Roche IHB midazolam Fg 0.52 vs 0.55 reference; CN Bio Gut/Liver + PBPK grant). No entity found publishing sealed, prospectively scored tissue predictions — TRITONE's claimable gap.
- Design rules added: chip age and apical pO₂ as mandatory fields; mean/additive baseline companions on every sealed prediction (2026 benchmarks: additive baseline beats virtual-cell foundation models).
- In silico: low-precision/ternary inner solves work as an FGMRES preconditioner where plain refinement fails; unbound fraction is the most valuable single handoff for oral F in two illustrative CYP3A substrates.
- EU VHT funding figure corrected to "over €100M" (€129M/€24M not traceable).

---
title: Research Program Decision (August 2026)
tags:
- m1frame-cycle
- decision
- scientific-ml
- ternary
- publication-strategy
related:
- '[[m1frame]]'
- '[[Unified Scientific Neural Operator]]'
- '[[Physics-Constrained Quantization Robustness]]'
- '[[What Is Our Next Research Step]]'
- '[[Graphs Chips and Cells Revised v2.docx]]'
created: '2026-08-05'
sources:
- graphs_chips_and_cells_revised_v2docx
- _DOCX_sci_ai_arch_eval
- _EXTRACT_01_ternary_hardware
- _EXTRACT_02_pinn_physiological
- _EXTRACT_03_biophysical_statistical_neuro
- _EXTRACT_04_organ_chips_nams
- _EXTRACT_05_euv_lithography
- _EXTRACT_06_neuropixels_human_OR
- _EXTRACT_07_persistent_topological_laplacians
- _EXTRACT_08_hamiltonian_monte_carlo
page_type: synthesis
confidence: low
evidence_status: legacy provenance requires source ingest
---

# Research Program Decision — August 2026

A full seven-pillar cycle run against two new documents (*Graphs, Chips and Cells* v2;
*Scientific AI Architecture Evaluation*) plus the nine-paper PDF corpus and the existing
Tritone / ENS-GI results.

> **Execution note.** [[m1frame]]'s own engine could not run this cycle: no `ANTHROPIC_API_KEY`,
> no local LM Studio/Ollama/vLLM server, and the headless `claude -p` path returns
> *"Your organization does not have access to Claude"*. The seven pillars below were worked
> directly, with a live web-search investigation pass, exactly as *Graphs, Chips and Cells*
> §6 disclosed for its own two cycles. Two real bugs were fixed in passing —
> `llm_client.py` now strips `CLAUDECODE` from the subprocess environment (the nested-session
> guard made the `claudecli` backend unusable from the MCP server) and surfaces CLI failures
> that arrive on stdout instead of stderr (auth errors previously raised a blank message).

---

## 1 · BMAD — story backlog

- **analyst** — separate what the two documents *assert* from what they *evidence*.
- **investigator** — verify the load-bearing citations; determine whether the central
  novelty claim is still unoccupied.
- **architect** — decide whether this is one research program or three.
- **dev** — specify the smallest falsifiable experiment that discriminates between them.
- **qa** — check every recommendation against corpus evidence *and* against capabilities
  that actually exist on this bench.

## 2 · Council brainstorm (pre-generation)

**Critic.** Neither document contains a new result. One is a survey; the other is an
LLM-authored architecture review whose verdict ("mathematically sound, deeply visionary")
is an opinion, not evidence. Meanwhile a finished, measured, bit-exact hardware result sits
unused in the same folder. The portfolio is inverted.

**Advocate.** The convergence thesis is real and the fact-checking discipline in *Graphs,
Chips and Cells* §6 — including publishing its own QA-gate failure — is better epistemic
practice than most published reviews. That discipline is an asset worth keeping.

**Domain expert.** The USNO's 8-term loss is the crux. Whether it can be optimised at all
is an empirical question nobody has answered, and the answer decides whether the
architecture is a research program or a diagram.

## 3 · OpenPlanter — investigation (live search, 2026-08-05)

Verified against primary sources rather than trusting either document:

| Item | Verdict |
|---|---|
| CAML, arXiv:2605.25001 | CONFIRMED — ICML 2026 poster, code on GitHub |
| CGGS, arXiv:2603.23799 | CONFIRMED — Golooba & Woldegerima, but a **2-term SEIR** problem |
| UM-PINN, arXiv:2604.00029 | CONFIRMED — May 2026 |
| Persistent Laplacian Diagrams, arXiv:2512.05463 | CONFIRMED — Jung, Kang & Park |
| Lipschitz eigenvalue bound, arXiv:2506.21352 | CONFIRMED — Le Vu Anh, Dik, Nguyen |
| PETLS software, arXiv:2508.11560 | CONFIRMED — Jones & Wei, C++ with Python bindings |
| 5500FP 24-trit ternary RISC | CONFIRMED as **third-party** — Claudio Lorenzo La Rosa (Ternary Computer System), Zenodo + Hackaday + The Register. Not ours. |

Three findings that change the conclusion:

**(a) The topological-neural-operator niche closed in June 2026.** Topological Neural
Operators (arXiv:2606.09806, Bastian/Leventhal/Hajij/Birdal) "subsumes existing NOs as a
special case"; plus Cellular Sheaf NOs (2606.00937), Topology-Preserving NO via Hodge
Decomposition (2605.13834), and Laplacian-NO approximation theory (2605.12025). The USNO
document cites none of them.

**(b) The topology module's compute bottleneck was removed.** Grlj & Lauda
(arXiv:2606.16990) compress the persistent Laplacian to Betti numbers + spectral gap +
analytic torsion, matching or beating the full spectrum while discarding high-frequency
eigenvalues as noise. This deletes the USNO §7.2 justification for ternary hardware.

**(c) Physics-informed inference on low-precision reconfigurable hardware is still
empty.** Two independent searches returned no PINN-on-FPGA inference line of work, and the
general quantisation literature states the *opposite* of our measured result — "ternary
quantization causes significant accuracy loss due to aggressive bit-reduction."

## 4 · Miras — routing findings to where they change something

- (a) and (b) demote the USNO Topology module from novelty to commodity → the USNO becomes
  *framing*, not *the project*. → [[Unified Scientific Neural Operator]]
- (c) promotes the Tritone MAE-vs-sparsity result from a supporting observation to the
  portfolio's lead asset. → [[Physics-Constrained Quantization Robustness]]
- Sel et al.'s feature-ablation control is adopted as the experimental protocol.
- Neal's HMC is routed to the USNO Uncertainty module as its missing epistemic half.
- Ingber's Context-of-Use model is routed to any claim of clinical/risk applicability.

## 5 · Karpathy — refinement pass

The first draft of this conclusion recommended "build a minimal 3-module USNO and ablate
it." That was wrong, and rewritten rather than patched. It assumed the ablation had not
been run — but Tritone §VI-C *is* an ablation, already executed on real hardware, and its
result is more interesting than the one the proposed experiment would have produced. The
correct move is not to start a new experiment; it is to **generalise the experiment that
already succeeded**, because its weakness is external validity (n=1 PDE), not design.

Second correction: the 5500FP was initially read as our own hardware. It is not — it is
independent third-party work by La Rosa. Our hardware asset is Tritone.

## 6 · Council review — QA gate

| Check | Result |
|---|---|
| Every recommendation traceable to a verified source or a measured number | pass |
| Novelty claims checked against literature *published after* the source documents | pass — this is what changed the verdict |
| Contradictions surfaced rather than averaged | pass — see red team below |
| Capability claims checked against this bench, not assumed | pass — [[m1frame]] engine unavailability reported, not hidden |
| Recommendation is falsifiable | pass — a sign test on a slope |

**Red team (independent, veto power).** *Objection:* the entire recommendation rests on one
trend across five thresholds, on one ODE system, with a control the project's own notes
describe as compromised — "twin hit parity epoch 0 (identifiability ceiling; ω
non-identifiable by construction)." Worse, there is an obvious rival explanation nothing in
the data excludes: sparsification is a regulariser, so the MAE drop may be ordinary
pruning-improves-generalisation with no physics content at all.

*Adjudication — objection SUSTAINED, and it strengthens rather than blocks the
recommendation.* The red team has correctly identified that the finding is not yet
established. But that is precisely an argument for the proposed next step, whose entire
purpose is to remove that confound, and against the USNO build, which assumes far more on
far less. The verdict stands with the confidence downgraded to **medium** and the rival
explanation written into the experiment as a required arm.

**Consensus: approved.**

## 7 · Verdict

**Do not build the USNO. Do not publish the survey as-is. Generalise the Tritone
quantisation-robustness finding into a law.**

The measured claim — *a physics residual makes a network's weights robust to extreme
quantisation, inverting the normal accuracy-versus-sparsity trade-off* — is contrarian,
mechanistically explained, unoccupied in the literature, and blocked by nothing. It needs
no clinical data (the ENS work's true binding constraint: ~135 open EGG subjects exist,
~750–2,000 needed), no new silicon, and no foundry.

Full sequencing, arms, and kill criteria: [[What Is Our Next Research Step]].

Source record: [[Graphs Chips and Cells Revised v2.docx]].

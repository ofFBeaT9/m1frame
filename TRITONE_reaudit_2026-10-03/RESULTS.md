# TRITONE second audit — completed 4 October 2026

The first revision left a real arithmetic defect as a recommendation, did not inspect enough connected verification code, and used incomplete definitions of receiver recovery. This pass repairs those problems in the guide and the local implementation. It does not establish that every possible shortcoming has been found.

[Open the revised guide](../TRITONE_revised_scientific_guide_2026-10-03.html) · [Evidence register](../TRITONE_evidence_register_2026-10-03.md) · [Change log](../TRITONE_correction_log_2026-10-03.md)

## What was actually corrected

| Finding | Correction | Evidence or remaining boundary |
|---|---|---|
| Recirculating flow could be counted as repeatedly introduced drug. | The mass balance now counts only external boundary crossings and the initial inventory. | Conservation definitions and worked examples; local fluidic measurements still required. |
| Receiver inventory plus samples was called transported amount without accounting for receiver loss or generation. | Endpoint is explicitly net recovered unchanged parent. Net barrier transfer requires additional supported terms; gross one-way passage is a different quantity. | Revised equations and six executable accounting tests. |
| Volume and sampling timing were underspecified. | Pre-/post-sample volumes, drug-containing replacement and disjoint effluent are specified. | Worked 3.2 nmol versus 2.9 nmol sampling examples. |
| The dynamic model had no independent numerical reference. | Added an exact closed two-compartment solution and inverse/conservation checks. | Synthetic example conserves 10 nmol; a whole-interval sink estimate underestimates the input permeability by 28.7%. These are mathematical results, not biological measurements. |
| Acellular loss calibration could be treated as exact and automatically transferable to a living culture. | Propagate calibration uncertainty and test effects of conditioned medium/coatings. | A staged discrimination design replaces that assumption. |
| Beating nominal-dose prediction could be mistaken for evidence that AI adds value. | Added scalar recovery and dynamic mechanistic comparators with explicit allowed inputs. | AI superiority requires beating the competent non-AI model under equal information. |
| Compound/dose pooling could hide where a model fails. | Freeze one primary condition, keep challenge analyses separate, and require a fixed pooling rule if used. | Protocol correction; actual compound/time/margins require method development. |
| Better relative error could still be scientifically useless. | Added an absolute prediction-quality requirement in addition to benefit versus baseline. | Threshold must come from the intended decision, before confirmation. |
| Sample-size planning remained abstract. | Added an executable normal-approximation example with all assumptions exposed. | 25 complete/32 attempted pairs is a synthetic planning example, not the selected study size; clustering and estimated variance require further analysis. |
| Missing endpoints and post-treatment injury could distort confirmation. | Preserve injury outcomes; require missing-result sensitivity analysis and blinded independent analytical QC. | The conclusion remains unresolved when defensible missing-result assignments reverse it. |
| Generic batch adjustment was insufficiently specific. | Added matched-control effect definitions, batch–treatment confounding checks and reproducibility comparison. | Supported by the May 2026 TxPert primary results; not a claim of local model validation. |
| Photonic cycle and solution latency could be conflated. | Distinguished the demonstrated 5 ns configuration, 2.7 µs mean solution time for the reported Ising task, and discussed future 3 ns improvement. | Primary detailed results checked; no TRITONE speedup inferred. |
| +2048 overflow remained in the implementation. | Widened internal array and top-level lanes to 13 bits; corrected the general width formula and numerical model. | Array, parameter and SPI RTL simulation passed. No bitstream was flashed. |
| The prior warning conflated internal width with protocol changes. | Retained the existing signed INT16 wire words, response offset and command sizes. | Positive endpoint now explicitly tested through the actual RTL SPI interface. |
| Verification could omit overflow mismatches and report PASS. | Every attempted vector now counts; both extrema are mandatory; PASS requires all vectors to match. | Legacy v2 fails; corrected v2.2 simulated driver passes 252/252. |
| Board calibration could label old v2 as complete-range correct. | Added an endpoint probe and distinct v2.2 simulation/fingerprint while retaining legacy v1/v2 recognition. | Regression tests distinguish all three; fingerprints do not prove a physical bitstream hash or exact width. |
| Numpy INT8 inputs could overflow inside the supposed full-precision reference. | Convert integer scalars to Python integers and validate semantic input values/lengths. | Regression verifies sixteen numpy INT8 products sum to +2048; malformed inputs are rejected. |
| The top-level regression lacked +2048 and arithmetic tests allowed a wrapped oracle. | Added the endpoint to SPI testing; removed wrapped expected values from the acceptance logic. | Corrected tests reject the previous source. |
| Characterization could overlook lane disagreement or return success after an inconclusive probe replay. | Disagreement is classified as a failure and success now requires every replayed lane to match. The default simulated board also follows current v2.2 source. | Added fault-injection and default-simulation regression tests. |
| The documented check target mishandled expected legacy failure codes and omitted RTL from its gate. | Added explicit expected rejection codes, the v2.2 candidate and RTL/parameter dependencies. | Underlying commands were executed individually; the aggregate GNU Make target itself was not run in this Windows session. |
| A 37 ns clock period was presented as a measured computation delay. | README now distinguishes ideal clock/wire arithmetic from routed timing and complete-task measurements. | No new performance or energy claim made. |

## Executed checks

| Check | Result | Artifact |
|---|---|---|
| Full Python test suite | **204 passed** | [Saved output](python_tests.txt) |
| Full-array RTL regression | **24,976 comparisons passed**, 1,536 random vectors plus directed tests | [Saved output](rtl/array_result.txt) |
| Top-level SPI RTL regression | **294 comparisons passed**, including +2048; gated rates through 8 MHz | [Saved output](rtl/top_result.txt) |
| Parameterized RTL range checks | Both extrema passed for N=1, 2, 16, 26, 32 at B=8 and N=3 at B=1 | [Saved output](rtl/range_result.txt) |
| New testbench against old RTL | **Expected failure**, 23,632 lane mismatches; old output bus is also incompatible with the new internal bus contract | [Failure output](rtl/old_array_new_test.txt) |
| Corrected simulated driver | **252/252 vectors passed** | [Machine-readable result](verification_v22_simulated.json) |
| Legacy v2 simulated driver | **Expected failure** on +2048 → −2048; no exclusion | [Machine-readable result](verification_legacy_v2_simulated.json) |
| Arithmetic revision calibration | Identified behavior compatible with v2.2 | [Calibration evidence](board_v22_simulated.json) |
| Accounting companion | **6 tests passed**, covering multiple conditions and invalid inputs | [Output](accounting_checks.txt) |
| Saved HTML | Sections, bibliography, tag structure and local/fragment links checked | [Validation record](document_validation.json) |

The RTL runs used installed Icarus Verilog 12.0 (devel); Python tests used Python 3.13.9. The bundled Python runtime executed the standalone accounting checks. Initial pytest attempts failed because of temporary-directory permissions; the final full suite ran successfully with project-local temporary files through an approved local test invocation. Those setup failures were not test passes.

The SPI margin sweep reports mismatches at 14 and 16 MHz outside its required ≤8 MHz gate. It does not establish a physical-board maximum clock rate. RTL simulation does not model routed delays, analogue signal integrity or power.

## Exact scope of implementation changes

The current source candidate is called **v2.2** inside the existing `tritone_v2` directory. Internal widths change; the external wire format and layer quantizer's symmetric activation domain do not. The source tree, numerical model, simulated boards, calibration hypotheses, verification, tests and documentation were updated together. No existing flashed board is assumed to have changed.

[Review the source patch](hardware_changes.patch). Previous versions of edited files are retained under `before/`; the original research HTML is unchanged. [Hashes and provenance](artifact_manifest.json) identify this result. Existing wiki content was not modified.

The source edits are ready for synthesis/routing review. Real-board timing, resource use, signal integrity, energy and biological integration must be checked on the rebuilt candidate before deployment. The document and tests do not provide those measurements.

## Research and access limits

The guide now has **89 references**. Two additional sources inform this pass: [TxPert](https://www.nature.com/articles/s41587-026-03113-4) and [Mennella et al.'s flow study](https://pubmed.ncbi.nlm.nih.gov/40547488/). Access depth is recorded individually, including full-text methods/results inspected for tubing sorption and detailed PACE results. The flow study's abstract was available, but full-method retrieval was blocked in this pass; no operating threshold was imported from it.

OpenPlanter remains unexecuted because the earlier approval review rejected transmitting the proposal to a backend whose destination/data handling were not established. Direct public primary-source research and local tools supplied these corrections. No council verdict is claimed.

The browser security policy also blocks local-file inspection, including the already-open guide. No workaround was used. Saved-file structural validation is complete; rendered visual layout was not verified. The prior usage-limit interruption was temporary and did not invalidate the completed tests.

## What remains genuinely empirical

Delivered exposure and recovery; qualified assay limits; between-preparation variance and final confirmation size; transport-versus-metabolism discrimination; prospective model benefit; model transfer; rebuilt physical-board timing/power; and end-to-end cost/yield remain open. The guide now separates these from errors that could be repaired immediately. Literature and software tests cannot supply missing culture or board measurements.

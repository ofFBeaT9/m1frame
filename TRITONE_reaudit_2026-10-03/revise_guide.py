from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
p = ROOT / 'TRITONE_revised_scientific_guide_2026-10-03.html'
s = p.read_text(encoding='utf-8')

def replace(old, new):
    global s
    assert old in s, old[:100]
    s = s.replace(old, new)

replace('61–87', '61–89')
replace('No new culture run, hardware benchmark or tapeout was performed for this report.',
        'No new culture run, physical-board benchmark or tapeout was performed. The second revision includes executed software tests and RTL/SPI simulation, separately identified below.')
replace('predict receiver-side transported parent-drug amount', 'predict receiver-side recovered unchanged parent-drug amount')
replace('Sampling-corrected cumulative receiver amount at T, in moles.',
        'Net recovered unchanged parent in the receiver domain at T, in moles: terminal inventory plus disjoint prior samples/effluent, minus initial and directly added receiver drug. This equals net barrier transfer only under the qualified loss/source assumptions below.')
replace('cumulative parent-drug amount received at a fixed time T', 'net recovered receiver-side parent-drug amount at a fixed time T')

a = s.index('<h3 id="exposure-contract">')
b = s.index('<h3>Controls that separate competing explanations</h3>', a)
s = s[:a] + '''<h3 id="exposure-contract">Exposure accounting: define the boundary before calculating</h3>
<p><strong>Count each molecule when it enters the selected system, not every time it passes the pump.</strong> Draw a boundary around the chip, tubing and reservoirs included in the experiment. A recirculating loop moves drug inside that boundary; its flow integral is not repeated new input. An external feed crosses the boundary. Parent recovery counts unchanged parent; a parent-equivalent balance includes metabolites only when a defined conserved moiety and stoichiometry justify it.</p>
<pre>n_introduced = n_initial + Σ n_external_bolus + ∫ Q_external,in C_external,in dt
n_recovered,parent = Σ n_disjoint_removed_samples + ∫ Q_external,out C_external,out dt
                   + Σ n_terminal_compartments + n_extracted_surfaces
parent_recovery = n_recovered,parent / n_introduced  (n_introduced &gt; 0)
unaccounted_parent_equivalents = n_introduced − n_recovered,parent − Σ ν_j n_metabolite,j</pre>
<p>Use moles, compatible flow/time units and a nonoverlapping compartment ledger. Do not count an effluent subsample twice, or count two metabolite fragments as two whole parent molecules. Report parent recovery and moiety balance separately. An unaccounted fraction is not automatically metabolism. Background parent generation, incomplete extraction, leakage, chemical transformation and measurement error need explicit treatment. Censored measurements remain bounded/unknown observations, not zero. Uncertainty can produce recovery above 100%; report and investigate it rather than clipping it.</p>
<p><strong>Receiver endpoint:</strong> define <code>R = V_final C_final + Σ n_removed − n_initial − Σ n_direct_additions</code>. This is net recovered unchanged parent, which may be negative if an initially loaded receiver loses drug. Drug-containing replacement is a direct addition. A terminal concentration uses the volume at that measurement; do not pair a pre-withdrawal concentration with a post-withdrawal volume.</p>
<p>For constant receiver volume, drug-free replacement and measurements just before each sample, this simplifies to <code>R_k = V_R C_R,k + Σ(j&lt;k) v_j C_R,j − V_R C_R,0</code>. Receiver loss/metabolism must be added back, and receiver-side parent generation subtracted, to infer net barrier transfer. Even then, net transfer is not gross one-way passage when backflux occurs. Without independently supported corrections, retain the recovered-parent endpoint. Sampling and sink/non-sink calculation precedents are given in <a href="#s64">[64]</a> and <a href="#s82">[82]</a>.</p>
<h3>Transport model and an exact numerical check</h3>
<pre>d(V_R C_R)/dt = A P (C_D − C_R)
               + Q_R,in C_R,in − Q_R,out C_R − loss_R + generation_R</pre>
<p>This is a proposed passive, well-mixed amount model, not a universal tissue law. P is length/time; Q is volume/time; each right-hand term is amount/time. Donor and receiver concentrations must have the same transport-driving definition. With unequal binding, total concentrations cannot simply replace unbound concentrations; partitioning, active transport and metabolism require justified terms. Sampling produces discrete state changes. A fitted P may describe the combined cell layer, support and boundary layers, not an intrinsic cellular permeability. <a href="#s22">[22]</a></p>
<p>The usual <code>P_app = (dn_R/dt)/(A C_D,0)</code> requires an appropriate early linear interval and sufficiently stable donor/sink conditions. For an ideal closed two-compartment case with constant volumes, no sampling or loss and constant P, an exact reference is:</p>
<pre>C_eq = (V_D C_D,0 + V_R C_R,0)/(V_D + V_R)
k = A P (1/V_D + 1/V_R)
C_R(t) = C_eq + (C_R,0 − C_eq) exp(−kt)
C_D(t) = C_eq + (C_D,0 − C_eq) exp(−kt)</pre>
<div class="callout"><strong>Synthetic worked check — not experimental data.</strong> With 1 mL on each side, 10 µM initially in the donor, zero in the receiver, A = 1 cm² and P = 10<sup>−6</sup> m/s, the ideal model gives 2.56624 nmol in the receiver and 7.43376 nmol in the donor at one hour. Total amount remains 10 nmol. Dividing the one-hour receiver amount by A × initial donor concentration × elapsed time gives 7.12844 × 10<sup>−7</sup> m/s: 28.7% below the input P because this whole-interval estimate ignores equilibration. It is not an early-time slope estimate.</div>
<p>A separate sampling check: a 1 mL receiver at 3 µM contains 3 nmol. If a prior 0.1 mL sample at 2 µM removed 0.2 nmol and was replaced drug-free, recovered amount is 3.2 nmol. Without replacement, a final volume of 0.9 mL instead gives 2.9 nmol. These examples and conservation/inverse-model tests are executable in the <a href="TRITONE_reaudit_2026-10-03/reference_checks.py">calculation companion</a>.</p>
<p><strong>Exposure definitions:</strong> distinguish extracellular total parent, unbound extracellular drug from a qualified binding assay, and intracellular/target-site exposure. None automatically supplies the next. Record protein content and the definition used by each model. The Liver-Chip study's data-selected protein-binding-adjusted classification threshold must not be imported as a prospective local threshold. <a href="#s27">[27]</a></p>
''' + s[b:]

replace('Boundary-layer effects and biological adaptation can coexist; a static/flow difference is not automatically a transporter effect. <a href="#s22">[22]</a>',
        'Boundary-layer effects and biological adaptation can coexist; a static/flow difference is not automatically a transporter effect. A 2025 chip study observed different paracellular and transcellular responses to shear, supporting separate endpoint measurements rather than one generic “permeability improved” conclusion. Record channel geometry, viscosity, flow and culture history. <a href="#s22">[22]</a> <a href="#s89">[89]</a>')
replace('Calibrate acellular loss first; fit live models; inspect profiles and correlated parameter combinations.',
        'Estimate acellular loss first; propagate its uncertainty when fitting live models, and test whether cell-conditioned medium or coatings change that loss. Inspect parameter profiles and correlated combinations.')

a = s.index('<h3 id="numeric-contract">')
b = s.index('<h3>Physical control and fault behavior</h3>', a)
s = s[:a] + '''<h3 id="numeric-contract">Arithmetic correction implemented and tested</h3>
<p>The earlier 12-bit implementation returned −2048 for sixteen products of −128 × −1, whose mathematical sum is +2048. The previous guide documented the defect but left the implementation unchanged. This revision corrects the local source: <code>tpu_array.v</code>, its top-level bus, the numerical model, board identification and verification now support the complete range as a <strong>v2.2 source candidate</strong>.</p>
<pre>M = N × 2^(B−1)
minimum signed width W = 1 + ceil(log2(M + 1))
For positive integer N: W = B + ceil(log2(N + 1))
N=16, B=8: 13 internal bits; mathematical sums −2048…+2048.</pre>
<p><strong>Correction to the earlier integration warning:</strong> SPI already sends 16-bit signed words. Increasing the internal lane to 13 bits leaves commands, payload length and response offset unchanged. The internal array bus and sign extension must agree; the decoder does not need a different wire format.</p>
<p>The verifier now always includes both extrema, counts every mismatch and requires all attempted vectors to pass. Historical v1 and v2 remain recognizable and are not silently repaired. A new endpoint probe distinguishes the old 12-bit behavior from behavior compatible with the complete-range candidate; a fingerprint is not proof of the exact bitstream or physical width.</p>
<p><strong>Executed evidence:</strong> 198 Python tests; 24,976 array comparisons; 294 top-level SPI/timing comparisons, including +2048; and 252/252 simulated-driver verification vectors passed. The legacy v2 simulator fails the positive-endpoint test as expected, and the old RTL fails the corrected regression. The <a href="TRITONE_reaudit_2026-10-03/RESULTS.md">check record</a> contains the boundaries and artifacts. These are source/software/RTL simulation results. Synthesis, routing and real-board timing/power remain unverified for the widened candidate.</p>
<p>Invalid weight code 11 still maps to zero in the circuit; the supported host encoder rejects non-ternary inputs. This is a documented interface distinction, not error correction against corrupted wire traffic. Parameter changes outside the fixed 16-lane top-level require a new protocol review.</p>
''' + s[b:]
replace('This revision inspected the v2 array and arithmetic-model sources and executed the documented boundary-case probe. It did not establish equivalence with a remote repository, verify the flashed board, reproduce routed reports or audit the whole codebase.',
        'The re-audit corrected the local arithmetic path and ran software and RTL/SPI regressions, as detailed below. It did not establish equivalence with a remote repository, verify the flashed board, reproduce routed reports or audit the whole codebase.')

needle = '<h3>Images need a cell-count baseline</h3>'
replace(needle, '''<h3 id="batch-controls">Batch controls and a measurable prediction target</h3>
<p>TxPert (May 2026) directly examines batch–perturbation confounding, uses batch-matched controls, and compares prediction with experimental split-half reproducibility. <a href="#s88">[88]</a> For TRITONE, retain contemporaneous vehicle/control samples in each relevant preparation and assay batch. Define transcriptomic effects relative to the appropriate matched control, and compare perturbation-specific changes as well as total-profile agreement. A batch classifier or a model predicting generic stress may look accurate without resolving the requested mechanism.</p>
<p>Controls from an unseen context may be legitimate deployment inputs, but that makes the task context-conditioned. Give all competing models the same permitted controls; keep treated confirmation outcomes hidden. Report reproducibility with uncertainty as a practical comparator, not an absolute accuracy ceiling. Fit no preprocessing to future treated outcomes. If treatment and batch are inseparable, statistical adjustment alone cannot establish the treatment effect; redesign the allocation or narrow the claim.</p>
''' + needle)

replace('Same endpoint and allowed inputs for nominal-dose baseline, calibrated mechanistic model and any empirical candidate.',
        'Use a comparator ladder: nominal dose with the common transport model; a scalar recovery correction; a dynamic delivery-calibrated mechanistic model; then any AI candidate. Calibration candidates use the same earlier calibration runs. State their input differences explicitly. Any claim that AI itself helps must compare it with the strongest competent non-AI calibration model using the same information.')
replace('Analytical and biological QC pass under frozen rules, and the paired benefit\'s lower confidence bound exceeds the predeclared useful margin.',
        'Starting cultures and assay execution satisfy frozen eligibility/technical rules; the paired benefit’s prespecified lower confidence bound exceeds the useful margin, with an absolute error requirement also satisfied. Post-treatment injury remains an outcome, not grounds for removing a difficult result.')
needle = '<h3>A concrete second study: intestinal CYP3A activity</h3>'
replace(needle, '''<h3 id="confirmation-detail">Make the acceptance decision operational</h3>
<p><strong>Primary comparison:</strong> select one compound–dose–condition and one endpoint time in development, based on analytical suitability and the intended decision, then confirm on new independent preparations. The wider panel is a prespecified challenge analysis. Do not pool absolute errors across very different doses or compounds without a fixed weighting/normalization rule; a large-dose compound can otherwise dominate the result. Caffeine is a commissioning reference, not a guarantee that delivery correction will produce a useful gain.</p>
<p>For each independent confirmation unit, save both forecasts before the run, then compute <code>D = |baseline − measured| − |candidate − measured|</code>. Positive D favors the candidate. Proposed decision settings are a one-sided 95% lower confidence bound and 80% planning power; these are design choices, not measured facts. Specify the inferential method before confirmation and account for shared preparation/batch effects. Also require a decision-derived maximum prediction error or failure rate: beating a poor baseline is insufficient.</p>
<p><strong>Planning illustration only:</strong> if independent paired differences had a known SD of 1 nmol, expected improvement of 0.75 nmol and a useful margin of 0.25 nmol, a normal approximation gives 25 complete pairs, or 32 attempts at 20% attrition. This is not the chosen TRITONE sample size: estimated variance, small-sample inference, clustering and informative failure require pilot-based sensitivity analysis/simulation. The calculation companion reproduces the example.</p>
<p><strong>Missing endpoints:</strong> report why each assay is missing. Analyze technical failures separately from measured injury, and give sensitivity bounds for missing outcomes using a prespecified physically/analytically defensible range. If plausible missing-result assignments reverse the conclusion, report it as unresolved. Do not replace missing values with zero or promote only the surviving easy cultures.</p>
<p>For chemical ground truth, keep confirmation samples blinded in analytical batches, use independent QC standards and record calibration uncertainty. If the same calibration error affects both the candidate inputs and the measured endpoint, model the correlation or use an independent check; agreement can otherwise be artificially favorable. All thresholds, compound/time choices, preprocessing versions and failure rules must be recorded before the confirmation outcomes are opened.</p>
''' + needle)

needle = '<h3>D. Advanced CMOS nodes: partner-led process research</h3>'
# Locate the actual heading without assuming its precise editorial wording.
front = s.index('<section id="frontier">')
where = s.index('<h3>D.', front)
s = s[:where] + '''<p><strong>Photonic latency needs the right denominator.</strong> The detailed PACE results distinguish the implemented 5 ns iterative configuration from a discussed future 3 ns improvement. Their reported mean time to solution is 2.7 µs for the particular Ising comparison, with different iteration counts from the A10 comparator. <a href="#s46">[46]</a> An iteration, a converged solution and camera-to-decision latency are different metrics. TRITONE must compare time/energy to an equally qualified answer, including failures and setup; it cannot adopt a paper’s cycle latency as instrument latency.</p>''' + s[where:]

new_refs = [
    dict(id=88, title='Wenkel et al. (1 May 2026). TxPert: using multiple knowledge graphs for prediction of transcriptomic perturbation effects.', url='https://www.nature.com/articles/s41587-026-03113-4', access='Primary results/method discussion inspected: batch-matched controls, confounding and split-half reproducibility. Not a TRITONE benchmark.'),
    dict(id=89, title='Mennella et al. (2025). Flow-induced mechano-modulation of intestinal permeability on chip. Materials Today Bio 33:101951.', url='https://pubmed.ncbi.nlm.nih.gov/40547488/', access='Primary abstract checked; selective paracellular/transcellular shear effects. Full-method retrieval was blocked during this pass; no local shear threshold imported.')
]
for ref in new_refs:
    assert f'id="s{ref["id"]}"' not in s
items = ''.join(f'<li id="s{r["id"]}"><a href="{r["url"]}">{r["title"]}</a><br><span class="source-note">{r["access"]}</span></li>' for r in new_refs)
pos = s.rindex('</ol></section>')
s = s[:pos] + items + s[pos:]
replace('Primary abstract; whole fluid-path sorption and tubing comparison.', 'Primary full-text methods/results inspected on re-audit, including tubing-only controls and limits of device-material inference.')
replace('</style>', '\npre{overflow-x:auto;max-width:100%;padding:14px;background:#eef3f8;border-radius:8px}a{overflow-wrap:anywhere}details{margin:16px 0}summary{cursor:pointer;font-weight:700}\n</style>')

# Put the actual status where readers first see it, with direct artifact links.
body = s.index('<main>') + len('<main>')
s = s[:body] + '''<aside class="callout" aria-label="Revision status"><strong>Second audit · 3 October 2026</strong><p>This version corrects additional accounting and comparison errors and implements the accumulator fix. Read the <a href="TRITONE_reaudit_2026-10-03/RESULTS.md">new findings and executed checks</a> or the <a href="TRITONE_evidence_register_2026-10-03.md">source-access register</a>. Software and circuit simulations passed; biological performance and the rebuilt physical board are not yet validated.</p></aside>''' + s[body:]
p.write_text(s, encoding='utf-8')
(Path(__file__).parent/'new_sources.json').write_text(json.dumps(new_refs, indent=2), encoding='utf-8')
print('Updated the guide in place: accounting, implemented numeric correction, experiment design and evidence; 89 references.')

# TRITONE — New / newly important results, verified pass
**Compiled 29 Oct 2026.** Window of interest: Jul–Oct 2026, plus earlier 2025–2026 items missing from the TRITONE guide (last updated 13–14 Oct 2026).

## How to read this file
- **Every entry below was reached by fetching the paper, preprint server, or publisher page.** Nothing here is from a search snippet alone. Items I could not open are in **§7 Unverified**, with the reason.
- **Evidence level** is stated per entry. Most of the Jul–Oct 2026 material is **preprint**. Treat accordingly.
- **Date caveat (important):** openRxiv (bioRxiv/medRxiv) pages served to me showed only `Published: 2026` without a day. Where the day comes from the DOI string (e.g. `10.64898/2026.09.11.751076` → 11 Sep 2026) I mark it **[date inferred from DOI]**. Do not cite those days as confirmed.
- **Numbers are copied as reported.** Where a paper put its values only in figures, I say so rather than estimating. Several entries therefore have qualitative findings only — that is a property of the sources, not an omission.
- Verification channel was constrained: `nature.com`, `cell.com`, Wiley, RSC, ScienceDirect, PubMed and PMC all refused automated fetches this session. That bias shows up in §7 — the unverified list is disproportionately high-impact journal content, not low-quality work.

---

# 1. Virtual cell / perturbation foundation models; whole-cell & multiscale simulation

### 1.1 VCBench: A Multi-Dimensional Benchmark for Single-Cell Foundation Models
- **Authors/lab:** L. Weidener, M. Brkić, M. Jovanović, E. Ulgac, A. Meduri — Applied Scientific Intelligence, Inc.
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.06.18.733146` — **18 Jun 2026 [date inferred from DOI]**
- **Evidence:** preprint
- **Models tested:** Geneformer V2-316M, scGPT, UCE, TranscriptFormer, Arc **State**
- **Key numbers (as reported) — simple baselines beat the foundation models on 4 of 5 tasks:**
  - Perturbation prediction (Norman CRISPRa, additive-evaluable subset, PRR): **additive baseline 0.890**; Geneformer 0.627; **mean baseline 0.579**; scGPT 0.545; **Arc State 0.402**; TranscriptFormer −0.165
  - Cross-species transfer (common-label-set, aggregate macro F1): **PCA+kNN 0.497**; UCE 0.379; Geneformer 0.171; scGPT 0.123. Single exception: TranscriptFormer on liver 0.495 vs 0.446
  - GRN inference (TRRUST): co-expression AUPRC 0.004; scGPT 0.003; Geneformer 0.001. scGPT EPR 20.05 beat co-expression 15.50, but **no model passed the conjunctive AUPRC+EPR criterion**
  - Temporal ordering (Kendall's τ-b): **PCA+DPT 0.190**; UCE 0.136; TranscriptFormer 0.046; Geneformer −0.017; scGPT −0.057
  - Only win for a foundation model — cross-modal RNA→protein (per-protein Pearson): TranscriptFormer 0.232 vs mean-celltype baseline 0.152 (**+53%**); authors **flag possible contamination**
  - "VC Level" scoring: all five models reach Level 1; only TranscriptFormer reaches Level 2 (cross-modal); **none reaches Level 3**
- **What it changes for TRITONE:** This is the strongest available argument for TRITONE's sealed-prediction design. A virtual-cell model that cannot beat PCA+kNN or an additive baseline cannot be the predictive layer for barrier or CYP3A endpoints. Concretely: **every sealed prediction TRITONE registers should carry a mandatory linear/additive and mean-baseline companion prediction**, scored identically. If the foundation model does not beat both, the entry is a null result, not a success. Also adopt their conjunctive-criterion idea: a model must clear two independent metrics, not its best one.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.06.18.733146v1.full.pdf

### 1.2 Benchmarking virtual cell models for in-the-wild perturbation response
- **Authors/lab:** Xinjie Mao, Songming Zhang, Qianhong Wen, Xiangyu Wen, Kedu Jin, Hao Wu, Shuizhou Chen, Yuqiang Li, Lei Bai, Qi Liu, Ning Ding, Siqi Sun, Zhangyang Gao (affiliations not on the abstract page; code at `github.com/maoxinjie/VCBench`)
- **Venue/date:** arXiv:2604.27646v1, **submitted 30 Apr 2026**
- **Evidence:** preprint
- **Note:** confusingly also called "VCBench" — this is a **different** benchmark from §1.1, different authors and tasks. Keep the two separate when citing.
- **Setup:** 11 methods — linear baselines (Linear Additive, Latent Additive, DecoderOnly); deep models (CPA, BioLORD, SAMS-VAE, GEARS, PRnet, scLAMBDA, GenePert); foundation model **STATE**. 14 metrics across correlation (PCC, PDCorr, LFCSpear, PCA-LFCSpear, LogFC, RLogFC), distribution (RMSE, energy distance, Sinkhorn divergence, PCA-SD) and DEG (DEPrec, DERec, DEOverlap). Splits 8:1:1, 2,000 HVGs.
- **Key findings (the paper puts metric values in Figs 2–5; text-level findings only):**
  - Unseen-cell (scFM-based split): **Linear Additive, BioLORD and scLAMBDA "consistently achieve the strongest overall performance"** — i.e. a linear model is top-tier
  - **STATE "achieves relatively weak results" on Norman**
  - Chemical perturbations (Sciplex3): Linear Additive drops clearly across all 3 cell lines; CPA, BioLORD, Latent Additive top-3 on PDCorr and LFCSpear
  - Combinatorial genetics (Norman): Linear Additive weaker than SAMS-VAE on HVG metrics
  - **Chemical-perturbation DEG-level PCC mostly between −0.1 and +0.1**
  - Models get the *direction* of most top-20 DEGs right but not the magnitude
  - **Naive dataset aggregation can degrade performance**; per-cell-count scaling gives consistent gains
  - PCC is high for nearly all models and has little discriminative power
  - Metric choice changes model rankings substantially
  - Dataset sizes (cells): Norman2019 106,849; ReplogleK562 152,915; Sciplex3 164,771; Adamson10X010 56,380; McFarland2020 48,310; Kang2018 11,238; Adamson10X001 5,752
- **What it changes for TRITONE:** Two direct design rules. (a) **Do not report PCC as a headline metric** — it cannot separate models; pre-register a distribution metric (energy distance or Sinkhorn) plus a DEG-overlap metric. (b) For chemical perturbation — which is TRITONE's actual use case, drugs not CRISPR — **DEG-level correlation near zero is the current state of the art**, so TRITONE should not seal any prediction of per-gene magnitude for a drug response. Seal direction-of-change and barrier/functional endpoints instead.
- **URLs fetched:** https://arxiv.org/abs/2604.27646 · https://arxiv.org/pdf/2604.27646v1

### 1.3 AlphaCell: Towards building a World Model to simulate perturbation-induced cellular dynamics
- **Authors/lab:** Guohui Chuai, Xiaohan Chen, Xingbo Yang, Cheng Zhang, Kairu Qu, Yiheng Wang, Wannian Li, Jingya Yang, Duanmiao Si, Feiyang Xing, Yicheng Gao, Siqi Wu, Shaliu Fu, Bing He, Qi Liu — Tongji University (Shanghai); National Key Laboratory of Autonomous Intelligent Unmanned Systems; Shanghai Qi Zhi Institute
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.03.02.709176` — **2 Mar 2026 [date inferred from DOI]**
- **Evidence:** preprint
- **Architecture/scale:** all **19,253** HGNC protein-coding genes (not 2,000 HVGs); Mamba-Transformer encoder producing 32 coupled state channels (32×128); **1.2-billion-parameter MoE decoder**; flow model using Optimal Transport Conditional Flow Matching. Base model trained on **>220M single cells** (140M CZ CELLxGENE + 80M Tahoe); flow model on **90M perturbed profiles** (~80M Tahoe + ~10M Sciplex/overexpression).
- **Key numbers:** decoder reconstruction ROC-AUC >0.96, Pearson >0.7, MAE <0.25 (no baseline). Cell-type zero-shot vs STATE: **Pearson up 2.5× to >10×** (OTF ~0.02 → ~0.2), **MAE down 30–50%**, **DE-overlap accuracy up 3–6×**, macro-F1 up 20–50%. On Sciplex, VAE-based methods and STATE "struggled to exceed Pearson 0.15".
- **Hype flag / limits:** claims of beating all baselines on all metrics are **asserted in text with values only in Figs 4–5**. The absolute numbers matter more than the fold-changes: **Pearson ~0.2 after a >10× improvement is still a weak correlation.** Authors concede perturbation identities use discrete embeddings, so **unseen-perturbation zero-shot is not supported**, and the model is transcriptome-only.
- **What it changes for TRITONE:** Confirms that "full-transcriptome, massive-scale" models still land at r≈0.2 for unseen contexts. TRITONE's endpoint omics should be used to *measure* this gap, not to assume it is closed. Because unseen-*perturbation* generalization is explicitly unsupported, **any TRITONE sealed prediction involving a drug not present in the training corpus is outside this model class's stated capability** — relevant if TRITONE plans to test novel or less-common compounds.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.03.02.709176v1.full.pdf

### 1.4 pertTF: context-aware AI modeling for genome-scale and cross-system perturbation prediction
- **Authors/lab:** Yangqi Su, Dingyu Liu, Vipin Menon, Bicna Song, Samuel Boccara, Nan Zhang, Huan Zhao, Jiahui Hazel Zhao, Lei Wang, Nan Hu, Mpathi Nzima, Alon Katz, Bharath Kumar Swargam, Seth A. Ament, Yarui Diao, Hanrui Zhang, Lumen Chao, Gary Hon, Danwei Huangfu, Wei Li — U. Maryland Institute for Health Computing; Sloan Kettering; Children's National; Duke; UT Southwestern; Columbia
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.03.12.711379` — **12 Mar 2026 [date inferred from DOI]**
- **Evidence:** preprint
- **Data:** >87,000 cells from **79 mutant hPSC clonal lines** targeting 30 pancreas-lineage regulators and diabetes risk genes, across 14 cell types during differentiation.
- **Key numbers:** best on **8/8 metrics** vs GEARS, scGPT, scFoundation for unseen cell types, unseen genes, and both combined (values in figures only). CRISPRi Perturb-seq validation in iPSCs: 8/8 metrics, with only 2 of 50 perturbed genes in training — **all methods performed worse here**. In-silico PDX1 screen: embedding-based ranking **AUC 0.79 vs 0.66** expression-only. Primary-islet fine-tuning reached near-optimal precision/recall/F1 with **~100–300 primary cells**. KS test on HNF4A targets p = 1.48×10⁻¹¹⁰.
- **What it changes for TRITONE:** The transferable result is **"~100–300 primary cells to fine-tune onto a new biological system."** That is within TRITONE's Live-seq / endpoint-omics sampling budget, and makes a chip-specific fine-tuning step a realistic line item rather than an aspiration. Also note the honest signal: performance dropped on the genuinely held-out CRISPRi set — the right expectation for TRITONE's own prospective runs. Predicting *cell-identity and population-composition shifts* (their lochNESS score), not just expression, is closer to what TEER/imaging actually measure.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.03.12.711379v1.full.pdf

### 1.5 CisTransCell: Single-Cell Perturbation Prediction via Gene Function, Regulatory Control, and Cellular Context
- **Authors/lab:** Wei Zhang, Ming Tang (L3S Research Center, Leibniz Universität Hannover); Xun Jiang (Jiangsu University); Yuesi Xi (Institute for Information Processing, Leibniz Hannover)
- **Venue/date:** arXiv:2606.13713, **preprint dated 15 Jun 2026**
- **Evidence:** preprint
- **Approach:** sequence-derived priors per gene — regulatory prior from DNA windows around the TSS via **DNABERT-2**, coding prior from transcripts via **Nucleotide Transformer** — combined with control-cell expression, then gene-to-gene attention and a latent bottleneck.
- **Key numbers — baselines as printed in their Table 1 (%; r(pred,truth) / r(DEG) / ACC(pred,truth) / ACC(DEG)):**
  - Norman: Linear 37.68 / 55.54 / 26.87 / 61.94 — GEARS-Ens-10% 50.91 / 67.42 / 29.86 / 71.43 — PRESCRIBE-10% 64.32 / 68.61 / 64.73 / 75.93
  - Rep1: Linear 38.01 / 40.70 / 47.65 / 30.15 — GEARS-Ens-10% 48.05 / 50.07 / 51.99 / 34.06 — PRESCRIBE-10% 60.28 / 66.13 / 67.89 / 80.03
  - K562: Linear 25.70 / 32.42 / 52.54 / 52.36 — GEARS-Ens-10% 31.29 / 43.84 / 56.42 / 56.91 — PRESCRIBE-10% 38.58 / 47.52 / 61.04 / 71.21
- **Hype flag:** **CisTransCell's own row is absent from the table in the fetched version.** The text claims it beats PRESCRIBE-10% on all four Norman metrics and is competitive on Rep1/K562 with the best DEG correlation — but I could not verify a single CisTransCell number. **State is not a baseline here**; it appears only in the reference list (Adduri et al. 2025). Cite the baseline table, not the claim.
- **What it changes for TRITONE:** Mainly as a calibration table. It gives concrete 2026 numbers for what "good" looks like on standard perturbation sets (r ≈ 0.4–0.65), useful when judging whether a vendor or collaborator's claimed performance on TRITONE data is actually competitive.
- **URLs fetched:** https://arxiv.org/html/2606.13713 · https://arxiv.org/pdf/2606.13713

---

# 2. Organ-on-chip / organoid: ADME, gut barrier, CYP3A, multi-organ PK, long-term culture

### 2.1 Scalable microvascular networks-on-chip enable 8-week unidirectional perfusion for long-term vascular toxicity screening
- **Authors/lab:** A. Rodrigues, S.P.M. Ruiter, I. Schilt, C. Clavijo, T. Olivier, P. Vulto, T.P. Burton, L.J. van den Broek — **MIMETAS BV** (Oegstgeest) and Leiden Academic Centre for Drug Research
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.06.10.731320` — **10 Jun 2026 [date inferred from DOI]**
- **Evidence:** preprint. Industry-led (MIMETAS sells the platform) — note the commercial interest.
- **Key numbers:**
  - **Functionally perfusable ≥57 days** — authors state this is the longest reported for self-assembled microvascular networks. 32 parallel chips, **gravity-driven, pump-free** unidirectional flow
  - Reproducibility: max deviation from plate-mean perfusable area fraction **8.84%**; CVs **4.776%** and **4.953%** on two plates; area-fraction CVs **3.0–6.5%**; branching-index CVs **6.3–8.9%**; no operator effect across **172 chips** (area fraction P=0.158; branching index P=0.24)
  - Barrier: 150 kDa dextran retention "consistently low" Day 20→57 (**no numeric values given**). Vessel area fraction and width plateau by Day 52
  - Immune: PBMC adhesion ~**3-fold** above vehicle at Day 15 (TNF-α priming + localised CXCL12/TNF-α); at Day 57 recruitment required the localised gradient, only the combined condition significant at 72 h (**P=0.0245**)
  - Acute tox (72 h, Day 15): doxorubicin cut nuclear coverage **>30% at all doses** (low P=0.0123; med/high P<0.0001); lenvatinib reduced perfusability at high dose (P=0.0019), raised Papp at medium (P=0.0393); cabozantinib dose-dependent cytotoxicity (P<0.0001); sorafenib suppressed αSMA at high dose (P=0.0077)
  - **Maturation changes drug response: cabozantinib cytotoxicity was abolished in Day 57 cultures**; doxorubicin attenuated but not abolished
  - Chronic sorafenib (Day 19–40): at 10 µM perfusable area near baseline through Day 35, below baseline by Day 40 (vs vehicle P=0.0019; 1 vs 10 µM P<0.0001); permeability up at 10 µM on Day 22 (P=0.010) and Day 40 (P=0.040); at 1 µM, VE-cadherin imaging showed loss of narrow collateral branches with **no perfusion loss**
- **Limitations (authors'):** HUVECs lack organ-specific endothelial heterogeneity; no dedicated pericytes; maturation-dependent responses inferred phenotypically, not molecularly; gravity rocking includes brief backflow (up to 8 s per 80 s cycle); **chronic study was N=1 experiment across 2 plates (n=6–8 chips/condition)**; data only on request.
- **What it changes for TRITONE:** The single most consequential operational finding for TRITONE's protocol: **the same drug gave a different answer at Day 15 vs Day 57** (cabozantinib cytotoxicity disappeared). TRITONE must therefore **pre-register culture age as a fixed, declared variable in every sealed prediction** — a prediction without a stated chip age is not falsifiable. Second, their pump-free gravity-driven design with CVs of 3–9% across 172 chips is a realistic reproducibility target and a cheaper architecture than syringe pumps. Third, the 1 µM sorafenib result (imaging caught structural damage while perfusion looked normal) is a direct argument for TRITONE's multimodal readout: **imaging detected what the functional barrier metric missed.**
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.06.10.731320v1.full

### 2.2 An in vitro platform with self-sustaining trans-epithelial oxygen gradient to model intestinal barrier function modulation
- **Authors/lab:** Alessandra Maria Anna Rando, Martina Poppa, Chiara Russo, Gianfranco Beniamino Fiore, Monica Soncini — Dept. of Electronics, Information and Bioengineering, **Politecnico di Milano**
- **Venue/date:** openRxiv preprint v2, DOI `10.64898/2026.04.13.718107` — **13 Apr 2026 [date inferred from DOI]**
- **Evidence:** preprint
- **Platform:** "Gradient-on-Platform" (GoP) — an apical deoxygenation module (threaded sealing plug + well) on Tri-TOP inserts. **Caco-2 oxygen consumption itself creates the gradient — no gas perfusion, no pumps.** 575 µm Matrigel stromal layer.
- **Key numbers:**
  - Targets ≈**1% (≈8 mmHg) apical** / ≈**6–12% (≈45–90 mmHg) basolateral**. Measured basal values "aligned with the chosen target" — **exact measured percentages not given**
  - Hypoxic control: both compartments **<5% (≈38 mmHg)**. Hyperoxic control ≈ incubator atmosphere
  - Baseline TEER variability **CV 11.6%** across three groups pre-treatment
  - Physiological TEER benchmark cited: **119 ± 51 Ω·cm²** (ex vivo reference)
  - Physioxia: TEER moved toward the benchmark; **Papp (TMR-40 kDa dextran) up ~3-fold vs hyperoxic**. Exact physioxic TEER value not given
  - Hypoxia: **TEER fell ~70%; Papp up ~6-fold** vs hyperoxic
  - Conditions held **48 h**; Papp at 24 h and 48 h; oxygen profiles recorded to 42 h
- **Limitation:** Caco-2 monoculture — **no microbiota co-culture** despite the oxygen-gradient framing (microbiota appears only in intro/discussion).
- **What it changes for TRITONE:** Directly relevant to epithelial barrier transport, TRITONE's first milestone. It shows **oxygen tension is a first-order determinant of the barrier endpoint**: a 70% TEER swing and a 6-fold Papp swing from oxygen alone, which is larger than many drug effects TRITONE would try to detect. **Apical pO₂ must be measured and declared in every TRITONE barrier run**, or TEER/Papp comparisons across runs are not interpretable. The pump-free self-sustaining design is also directly borrowable. Their cited **119 ± 51 Ω·cm²** is a usable physiological TEER anchor — note the ±43% spread, which bounds how tight TRITONE's own TEER acceptance window can honestly be.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.04.13.718107v2.full

### 2.3 Integration of microphysiological systems with computational and digital twin modeling for pharmaceutical development: a systematic review
- **Authors/lab:** Marzieh Soheili, Behdad Gilzad Kohan, Leila Rastegar, Yousef Moradi, Hamed Gilzad Kohan
- **Venue/date:** *Journal of Pharmacy & Pharmaceutical Sciences*, Vol 29 (2026), DOI 10.3389/jpps.2026.16454 — **published 4 Sep 2026** (page metadata also lists online 5 Aug 2026)
- **Evidence:** **peer-reviewed** systematic review (PRISMA 2020), 123 studies. Not primary research.
- **Key numbers:**
  - Liver-Chip performance as cited from Ewart et al.: **87% sensitivity, 100% specificity across a blinded set of 27 compounds**
  - **ISTAND:** programme introduced 2020, explicitly listed MPS as qualifying; **in Sep 2024 a Liver-Chip for predicting DILI was accepted into the pilot programme**
  - FDA Modernization Act 2.0 (Dec 2022) removed the federal animal-testing mandate and names organ chips/MPS as acceptable nonclinical tests
  - IQ MPS Affiliate (formed 2018) has published organ-specific guidance for liver, kidney, lung
  - Of 123 studies: **95.8% "discussed comparisons with clinical data"; 77.5% "reported average fold error"**
  - Publication output growing at **~35% CAGR**; 38.2% of studies from 2024–2025
  - **Only 10.8% of studies cited dollar amounts; no included study performed a formal cost-effectiveness analysis**
- **Hype flags (the authors' own, worth repeating):** the **>$3 billion/year** figure from routine organ-chip adoption is **a modelled projection, not a realised saving**. And the 95.8%/77.5% figures measure **how often a topic was mentioned in the text, not how rigorously anything was validated** — the authors explicitly acknowledge this. Do not cite 95.8% as "96% of organ-chip studies are clinically validated."
- **What it changes for TRITONE:** Gives TRITONE its regulatory coordinates. The Sep 2024 ISTAND acceptance of a DILI Liver-Chip is the live precedent for the pathway, and 87%/100% on 27 blinded compounds is the de-facto performance bar a new instrument gets compared against. The more useful finding is the gap: **a field where 77.5% of papers mention average fold error but none did a cost-effectiveness analysis is a field without a standard validation protocol** — which is exactly the hole TRITONE's sealed prospective predictions are designed to fill. Position TRITONE as supplying the missing protocol, and adopt "average fold error against clinical data" as a headline metric since the field already reports it.
- **URL fetched:** https://www.frontierspartnerships.org/journals/journal-of-pharmacy-pharmaceutical-sciences/articles/10.3389/jpps.2026.16454/full

### 2.4 Organs-on-Chips in Drug Development: Engineering Foundations, Artificial Intelligence, and Clinical Translation
- **Authors/lab:** Nilanjan Roy (Computer Sciences, University of Wisconsin-Madison); Luca Cucullo (Foundational Medical Studies, Oakland University William Beaumont School of Medicine, corresponding)
- **Venue/date:** *Biosensors* 2026, **16(3), 155**, DOI 10.3390/bios16030155 — **published 11 Mar 2026**
- **Evidence:** **peer-reviewed** review
- **Key numbers:** average cost to bring a therapeutic to market **~USD 2.23 billion per asset (2024)**; **>90% of candidates entering human trials fail**; cardiac chips reported at **AUROC ≥ 0.85** for torsadogenic risk classification in "representative benchmarking studies."
- **Hype flag:** the **AUROC ≥ 0.85** claim appears in the abstract but **the visible text does not name the studies behind it** — chase the primary source before citing. Renal-chip transporter-clearance improvement, heart chips "outperforming hERG," and lung-chip cytokine matching are all asserted **without numbers**. The review makes **no claim that any organ-chip has been FDA-qualified** for a regulatory decision; its framing is "defined contexts of use."
- **What it changes for TRITONE:** Mostly context-setting, plus one concrete transferable: **AUROC for a binary risk call is the metric the chip field reports**, so if TRITONE wants comparability it should seal at least one binary classification endpoint (e.g. barrier-disruptor yes/no, CYP3A inhibitor yes/no) alongside its continuous predictions.
- **URL fetched:** https://www.mdpi.com/2079-6374/16/3/155

---

# 3. Digital twins in pharmacology / medicine, with validation

### 3.1 From Population-Based PBPK to Individualized Virtual Twins: Clinical Validation and Applications in Medicine
- **Authors/lab:** Marta Gonçalves, Pedro Barata, Nuno Vale (corresponding)
- **Venue/date:** *Journal of Clinical Medicine* 2026, **15(3), 1210** — **published 4 Feb 2026** (received 19 Jan, accepted 3 Feb 2026)
- **Evidence:** **peer-reviewed** review. All numbers below are from the primary studies it summarises, not new analyses. The fetched text ends mid-Section 5.2.2, so later results are not captured.
- **Key numbers (as compiled):**
  - **Vancomycin in sepsis** (Radke et al. 2017): adding creatinine clearance gave **88% of observed concentrations within ±30%**; Spearman **rs = 0.96** between models 1b and 2
  - **Caffeine:** base model **45.83% of predictions within 1.25-fold**, rising to **66.15%** after adding CYP1A2 phenotype. Patients improved: 12 (base), 3 (step 1), 10 (step 2), 23 (all steps)
  - **Clozapine** (Mostafa et al. 2023): **R² = 0.07** demographics only; **0.391** with environmental data; **unchanged when genetic data added**. Bland–Altman bias −138.48 ng/mL (medium model), −75 ng/mL (high model)
  - **Apixaban / rivaroxaban:** adding P-gp phenotype gave MFE of AUCtau **1.31** (apixaban) and **1.64** (rivaroxaban) — overestimation, **no improvement in performance**
  - **Olanzapine** (2018, Australia): **R² = 0.833** across 14 patients; **0.884** in a genotyped subset of 7; ~10 µg/L underprediction
  - **Clozapine in treatment-resistant schizophrenia:** dose recommendations appropriate in **~73%** of patients; **R² = 0.29 overall, 0.60** after accounting for CYP1A2 induction in smokers
  - **Morphine in critically ill neonates:** median observed/predicted **~0.99**; **~60% within 2-fold, 85% within 3-fold**
  - **Paliperidone** (mother and neonate): all maternal observed concentrations within the 90% prediction interval
- **What it changes for TRITONE:** This is the realistic accuracy ceiling for the "body" tier of TRITONE's molecule→population stack, and it is sobering: **60% within 2-fold is a *good* result for individualised PK**, and adding genetic data sometimes added nothing (clozapine) or made things worse (apixaban/rivaroxaban P-gp). Two implications. (a) **TRITONE's sealed PK predictions should be scored in fold-error bands (±30%, 2-fold, 3-fold) — the units this field actually uses** — not in R². (b) The negative results are the useful ones: more mechanistic detail does not monotonically improve prediction, so **TRITONE should pre-register whether adding a chip-derived parameter improves fold-error, and be willing to publish that it did not.** The CYP1A2-induction result (R² 0.29→0.60 once a known inducer was modelled) also shows where a CYP3A chip could genuinely contribute.
- **URL fetched:** https://www.mdpi.com/2077-0383/15/3/1210

### 3.2 Probabilistic Cardiac Digital Twins for Robust Patient-Specific Modeling
- **Authors/lab:** Dimitris G. Giovanis, Kelly Zhang, Justin Tso, Mauro Maggioni, Ioannis G. Kevrekidis, **Natalia Trayanova** — Johns Hopkins University (Alliance for Cardiovascular Diagnostic and Treatment Innovation)
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.05.07.723610` — **7 May 2026 [date inferred from DOI]**
- **Evidence:** preprint
- **Method:** learns a joint density over cardiac inputs (**W** ∈ ℝ¹⁶) and outputs (**R** ∈ ℝ⁵⁸²) using Double Diffusion Maps Probabilistic Learning on Manifolds (DD-PLoM), then conditions on observations.
- **Key numbers:** one patient, 3D LGE-CMR, repaired Tetralogy of Fallot, biventricular model. 100 EP parameter sets (six ionic-current conductance scalings on ten Tusscher + tissue conductivities). **VT induction 39/100 sustained (≥2 s)**, 60 non-sustained/non-inducible, 1 excluded. Average **VT cycle length 286 ± 5.4 ms**. **~100 h wall time for 100 simulations.** Augmentation produced **3,900 synthetic VT + 6,100 non-VT = 10,000 samples**.
- **Not reported numerically:** coverage, tail probabilities and RMSE are described only qualitatively — coverage "typically close to or above 0.9," tail probabilities "moderate," RMSE "low." **Calibration is claimed but not quantified**, and the authors note coverage is sometimes reduced with uncertainty bands too narrow. Density and conditional-moment agreement shown visually only.
- **Hype flag:** **no validation against clinical data (no ECG, no electroanatomic mapping)** — this is a method paper validated against its own simulator, on **n = 1 patient**. Also two internal inconsistencies in the fetched text: non-VT count given as 60 in results but 61 in the augmentation section; pacing described as up to three premature stimuli in Methods but four in Results.
- **What it changes for TRITONE:** The transferable idea is the **surrogate-plus-uncertainty pattern**: ~100 h of mechanistic simulation was amplified into 10,000 calibrated samples, which is how TRITONE could turn expensive chip runs into a virtual population without claiming more data than it has. But it is also a cautionary template — **this is what "digital twin" means in practice in 2026: n=1, no clinical validation, uncertainty claimed but unquantified.** TRITONE should quantify coverage explicitly (report empirical coverage vs nominal) precisely because this well-resourced group did not.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.05.07.723610v1.full

### 3.3 HEPATWIN: A Physiology-Informed Digital Twin Framework for Simulating Liver Health Progression
- **Authors/lab:** Sumaiya Afroz Mila, Sandip Ray — Dept. of Electrical and Computer Engineering, University of Florida
- **Venue/date:** arXiv:2608.14969. **Date caveat: the fetched text states no publication date**; the arXiv ID implies Aug 2026, and it cites 2025 works. Treat the date as **unconfirmed**.
- **Evidence:** preprint
- **Validation data (real patients):** NIDDK NAFLD Adult dataset, **825 of 1,410 patients retained** (≥2 visits). Stage-specific biomarker distributions calibrated from the UCI Cirrhosis Patient Survival dataset plus healthy reference ranges; **intermediate-stage (NAFLD, fibrosis) distributions were estimated via regression mapping — modelled, not measured.**
- **Key numbers (MAE / R²):**

  | Biomarker | 2 visits (n=199) | 5 visits (n=772) |
  |---|---|---|
  | AST | 14.91 / 0.13 | 17.38 / **−0.15** |
  | ALT | 21.01 / 0.30 | 22.24 / 0.20 |
  | ALP | 14.81 / 0.52 | 19.79 / 0.18 |
  | Albumin | 0.29 / 0.22 | 0.29 / 0.31 |
  | Total bilirubin | 0.25 / 0.44 | 0.28 / 0.40 |
  | Direct bilirubin | 0.07 / 0.60 | 0.08 / **0.07** |

  NASH detection: ground-truth baseline accuracy 0.76 / precision 0.78 / recall 0.71 / F1 0.75; **HEPATWIN-estimated trajectories accuracy 65%** (precision/recall/F1 not reported).
- **Hype flag:** **several R² values are near zero or negative** (AST −0.15 at 5 visits; direct bilirubin 0.07). A negative R² means the model is worse than predicting the mean. The paper's **"clinically acceptable" claim is not tied to any stated clinical error threshold.** Internal inconsistency: visits are ~48 weeks apart (5 visits ≈ 5 years) but the text also describes predicting "subsequent 4 visits" from one input visit, which does not match the 5-visit table.
- **What it changes for TRITONE:** A useful negative datapoint for the long-range digital-twin goal. A physiology-informed liver twin validated on 825 real patients **degrades to worse-than-mean on some biomarkers as the horizon lengthens.** For TRITONE this argues for **short prediction horizons in sealed predictions** and for reporting R² alongside MAE — MAE alone looked stable (ALT 21.0→22.2) while R² collapsed, so MAE-only reporting would have hidden the failure. Worth citing when scoping how much of the "organ → body" tier TRITONE should claim.
- **URLs fetched:** https://arxiv.org/html/2608.14969 · https://arxiv.org/abs/2608.14969

---

# 4. AI scientist / autonomous labs for biology; AI agents with wet-lab validation

### 4.1 A Closed-Loop Robot Scientist for Autonomous Biological Discovery (MOMbot)
- **Authors/lab:** Kameron Bielawski, Krishna Srinivasan, Nate Gaylinn, Shawn Beaulieu, Robert Brucker, **Michael Levin**, Jeantine Lunshof, **Joshua Bongard**, Douglas Blackiston — University of Vermont; Tufts; Harvard Wyss Institute & Harvard Medical School; Vermont Complex Systems Institute
- **Venue/date:** openRxiv preprint, DOI `10.64898/2026.09.11.751076` — **11 Sep 2026 [date inferred from DOI]**. The page itself names no server and no journal.
- **Evidence:** **preprint** (page does not state peer review)
- **System:** MOMbot, operating on *Xenopus laevis* embryos, mucociliary organoids and disaggregated ectodermal stem cells. Four experiments: vibration-driven aggregation of stem cells into motile organoids; H₂O₂ delivery with velocity readout; temperature control of developmental rate; and a closed-loop active-learning campaign on electrical stimulation.
- **Key numbers:**
  - Electrical stimulation (20 mA DC, 1–300 s): longer exposure reduced motility; **ID50 = 148 s (95% CI 133–170 s)**
  - **121 total interventions: 29 random (warm start), 55 AI-chosen, 37 human-chosen.** **8 rounds** of parallel experimentation, **~12 h over two days**, model updated after each round
  - AI's choices significantly closer to the estimated ID50 than random or human choices (**p < 0.01**, one-sample t-test, per figure caption)
  - Vibration increased aggregate sizes **p = 4.19 × 10⁻⁸**; H₂O₂ effect on velocity two-way ANOVA **p = 0.031, n = 3**; embryos at 22 °C developed **~3× faster** than at 14 °C
- **Hype flag — significant.** Press coverage framed this as an AI scientist that "autonomously generates and validates new biological discoveries" and "makes new discoveries." **The authors themselves describe the active-learning task as a simple, single-modality proof of principle and say performance on more complex targets is future work.** The "discovery" is the ID50 of an electrical-stimulation dose-response curve in organoids — a real but modest result, from 121 interventions over two days, with humans choosing 37 of them. Cite the authors' framing, not the press.
- **What it changes for TRITONE:** This is the closest published analogue to TRITONE's closed-loop ambition on living cells, and it sets a sober baseline: **8 rounds, ~12 h, 121 interventions, one scalar endpoint (ID50) on a single modality.** Concrete implications: (a) TRITONE's closed-loop milestone should target a **single well-defined scalar endpoint first** (e.g. an IC50 for a barrier disruptor), not multimodal joint optimisation; (b) the **29-random warm-start then 8 AI-directed rounds** structure is a directly reusable experimental design; (c) their AI-vs-human-vs-random comparison is the right control structure — TRITONE should likewise log who or what chose each condition, so autonomy can be evaluated rather than asserted.
- **URL fetched:** https://www.biorxiv.org/content/10.64898/2026.09.11.751076v1.full

### 4.2 Aptamers as a sandbox for lab-in-the-loop agentic molecular discovery
- **Authors/lab:** Zachary Cutts, John Coller, Rachel Chen, Hua Tang, Mathias Bellaiche, Ryder Easterlin, Dina Zverinski, Petar Sirkovic, **Avinatan Hassidim, Yossi Matias**, Pooja Rao, Annalisa Pawlosky (Rao and Pawlosky co-senior). **Affiliations are not listed on the fetched abstract page** — the Hassidim/Matias authorship is consistent with Google, and secondary coverage calls this Google "VERID", but **I could not verify the institutional affiliation from a primary source.**
- **Venue/date:** arXiv:2610.24806 (q-bio.BM), **submitted 17 Oct 2026**
- **Evidence:** preprint
- **Setup:** aptamer design as a low-cost testbed (**1–2 week cycles, $1–$3 per candidate**) for a closed loop between LLM-based agents and wet-lab experiments. Targets: **α-thrombin and myoglobin**, over **three design-test-improve cycles**, **~1,000 candidates per round, ~4,400 constructs total.**
- **Key numbers — on-target hit rate by round:**

  | Target | Round 1 | Round 2 | Round 3 |
  |---|---|---|---|
  | α-thrombin | **0.0%** | 26.0% | **42.1%** (37.1% excluding literature-motif descendants) |
  | Myoglobin | 10.2% | 3.7% | **33.5%** |

  - 8 full-length α-thrombin candidates in single-clone bead-binding titrations agreed with pooled sequencing enrichment, **Pearson r = 0.90**
  - Literature-derived motifs engineered to reduce off-target reactivity reached **apparent K_D 24.6–133 nM**
  - **De novo scaffolds only reached low-micromolar binding (K_D > 1 µM)**
  - Myoglobin on-target specificity fell **75.0% → 19.1%** when cross-reactivity emerged, then recovered to **72.4%** after the agents' strategies were applied
  - Hit rates described as statistically significant and bead-corrected
- **Hype flag:** the headline improvement (0% → 42.1%) is real, but **the best affinities came from engineering known literature motifs (24.6–133 nM), while genuinely de novo scaffolds stayed above 1 µM** — roughly 10–100× weaker. The non-monotonic myoglobin trajectory (10.2% → 3.7% → 33.5%) also shows the loop is not reliably improving round-over-round.
- **What it changes for TRITONE:** The most directly transferable methodological result in this set. (a) **It validates the "cheap sandbox" strategy**: pick an assay with 1–2 week cycles and $1–3 per candidate to debug the closed loop *before* applying it to expensive organ-chip runs. TRITONE should name an explicit cheap proxy assay for exactly this. (b) The **r = 0.90 agreement between pooled sequencing enrichment and single-clone titration** is a model for TRITONE's own two-tier readout: a cheap high-throughput proxy validated against a small number of gold-standard measurements. (c) The round-1 0% hit rate is a reminder to budget for a wasted first cycle.
- **URL fetched:** https://arxiv.org/abs/2610.24806

### 4.3 Latent-Y: A Lab-Validated Autonomous Agent for De Novo Drug Design
- **Authors/lab:** Latent Labs Team — 19 named contributors, corresponding author Simon A. A. Kohl. **Latent Labs** (London, UK and San Francisco, USA)
- **Venue/date:** arXiv:2603.29727v2 — text dated **23 Mar 2026**, v2 posted **1 Apr 2026**
- **Evidence:** preprint. **All authors are employees, contractors or advisors of Latent Labs.** Latent-Y is available to selected partners only, so **these results cannot be independently reproduced.**
- **Setup:** agent runs antibody design campaigns from text prompts (literature review → target/epitope analysis → generation via their Latent-X2 model → computational validation → lab-ready sequences). VHH nanobodies made by E. coli cell-free synthesis; primary screen one-point SPR (Carterra LSA, hit = Rmax > 100); affinities by five-point SPR (Biacore 8K).
- **Key numbers:**
  - **Lab-confirmed binders for 6 of 9 targets = 67% target-level success**
  - Per-target hit rates **1–17%** for epitope-discovery campaigns; **1–28%** across all campaigns
  - Affinities: **PRL 5.44 nM; IL-6 12.5 nM; IL-6R 517 nM**
  - Cross-species TNFL9: **3 of 40** designs bound both human and cynomolgus (no affinities given)
  - hTfR1 (blood–brain barrier): **11 of 40 = 28% hit rate** (no affinities given)
  - Literature benchmark, 21 campaigns, **computational only except hTfR1**: correct epitope **21/21 (100%)**; ≥24 passing binders before QA **17/21 (81%)**, after QA **16/21 (76%)**; two campaigns produced no passing binders; median sample use ~**4,600 of a 10,000 budget**
  - Speed: **~56× faster**, ~2 weeks of expert work → ~5 hours
- **Hype flags — several, and they matter:**
  - The abstract's **"single-digit nanomolar" applies only to PRL (5.44 nM)**. IL-6 is 12.5 nM and **IL-6R is 517 nM** — two orders of magnitude apart.
  - The abstract says **"without human filtering or intervention," but the cross-species campaign relied on expert steering**, and the agent first proposed biologically implausible hotspots that a human had to catch.
  - **Only 1 of the 21 literature-benchmark campaigns (hTfR1) was tested in the lab**; the other 20 are computational.
  - The **56× speed figure comes from polling 10 expert designers for baseline estimates and averaging 5 agent runs** — estimates and small samples, not a controlled trial.
  - Authors' own position: lab and clinical validation "remains essential" and Latent-Y "does not replace the experimental, confirmatory stages that must follow."
- **What it changes for TRITONE:** Chiefly a template for how *not* to report, and a benchmark for claim discipline. TRITONE's sealed-prediction protocol is the structural answer to every flag above: **pre-registering which endpoints are measured and which are computational, and logging every human intervention, makes the "autonomous" claim auditable.** Operationally, the **21/21 epitope identification vs 6/9 wet-lab success** gap quantifies how much optimism survives contact with an assay — a useful prior when TRITONE sets expectations for its own model-vs-chip comparisons.
- **URL fetched:** https://arxiv.org/html/2603.29727v2 (note: fetch covered the first 100,000 of 102,680 characters)

---

# 5. Sensing: photonic, live-cell readouts, integrated electrochemical/impedance, in-line MS

### 5.1 Functional material probes and advanced technologies in organ-on-a-chip characterization
- **Authors/lab:** Yanan Wang, Xiao Chang, Shiwen Deng, Shihuan Tang, Peng Chen (Tang and Chen corresponding)
- **Venue/date:** *Theranostics* 2026; **16(5):2488–2516**, DOI 10.7150/thno.122552 — **published 1 Jan 2026** (received 27 Jul 2025, accepted 18 Nov 2025)
- **Evidence:** **peer-reviewed** review. Numbers below are from work it cites, not new measurements.
- **Key numbers (the few the review actually quantifies):**
  - **Oxygen sensing:** PtTFPP-doped PDMS sensor **drift <0.2% over 72 h** — the only stated continuous-monitoring duration in the fetched text. Micron-scale absolute oxygen tension measured under cyclic 10% mechanical stimulation
  - **Photonic biosensor:** a **silicon nitride micro-ring resonator reporting inflammatory protein secretion and barrier leakage approximately every 19 seconds, in a 28-channel parallel system**
  - **Thin-film transistor array:** 97.5% electrode fill factor, **10 ms temporal resolution**, >90% optical transparency
  - **Nanoparticle probe** (GQD-AuNP hydrogel, liver-on-chip): dynamic linear range **20–500 ng/mL for GST-α**
  - Fluorescent probes: pM-level detection claimed only in general terms, no specific probe or chip cited
- **Stated gap:** **most sensors in the literature lack reported detection limits, sensitivity values or monitoring durations.** Integrated multi-sensor platforms (e.g. siChip with TEER + oxygen + pH) are described only qualitatively. Fetched text truncated partway through the offline-detection section.
- **What it changes for TRITONE:** The **~19 s, 28-channel SiN micro-ring resonator reporting both protein secretion and barrier leakage** is the closest published match to TRITONE's label-free sensing requirement, and it suggests label-free photonics can cover secretion *and* barrier in one channel — potentially reducing the sampled-LC-MS burden. **Caveat: this is a secondary citation inside a review; I could not identify or verify the primary paper (see §7).** The review's "most sensors lack reported LODs" finding is itself actionable: **TRITONE should report LOD, drift and continuous-monitoring duration for every integrated sensor as a matter of course**, since that alone would put it ahead of most of the literature. The <0.2%/72 h oxygen-sensor drift is a usable spec target, and given §2.2's finding that oxygen drives a 70% TEER swing, oxygen sensing is not optional for TRITONE.
- **URL fetched:** https://www.thno.org/v16p2488.htm (note: fetch covered the first 100,000 of 114,113 characters)

### 5.2 Toward aptamer-enabled continuous health monitoring: challenges and opportunities
- **Authors/lab:** Nicholas W. Tobin, Javan Surtan, Nishama De Silva Mohotti, Maximillian I. Chibuike, Dingran Chang (corresponding) — all **University of Kansas**
- **Venue/date:** *Frontiers in Lab on a Chip Technologies*, **Vol 5 (2026)**, article 1895151, Micro- and Nano-Total Analysis Systems section — **published 22 Jul 2026** (page metadata lists online 29 Jun 2026)
- **Evidence:** **peer-reviewed Perspective** — not primary research. Reports no performance data of its own.
- **Key numbers (all from cited work):**
  - Literature count from a Web of Science search on **23 May 2026: 193 papers** on aptamers + continuous monitoring since 2020, **60 of them from 2025 onward**
  - Re-selection and sequence optimisation of a SARS-CoV-2 spike aptamer improved binding affinity **~100-fold**, nanomolar → picomolar
  - **Unmodified aptamers often have usable in vivo lifetimes of <24 hours**
  - An **XNA-based aptamer sensor extended in vivo operation in mice from ~half a day to 1 week**
- **What it changes for TRITONE:** Decides a real architectural question. TRITONE's design pairs continuous electrical readout with *sampled* LC-MS chemistry, and the obvious temptation is to replace sampling with continuous aptamer-based molecular sensing. **The <24 h unmodified-aptamer lifetime, and 1 week even with XNA modification, does not support continuous molecular sensing across a multi-week chip run** — and §2.1 shows TRITONE cares about Day 57 behaviour. So: **keep sampled LC-MS as the chemistry backbone; treat continuous aptamer sensing as an add-on for short campaigns only**, and if used, pre-register sensor lifetime and plan in-run recalibration. Topics the Perspective flags — biofouling, nonspecific binding, regeneration — are the right risk register for any TRITONE biosensor line.
- **URL fetched:** https://www.frontiersin.org/journals/lab-on-a-chip-technologies/articles/10.3389/frlct.2026.1895151/full

---

# 6. Protein structure / affinity / ensemble models beyond AlphaFold 3 and Boltz-2

### 6.1 Large scale prospective evaluation of co-folding across hundreds of Mac1-ligand complexes and three virtual screens
- **Authors/lab:** Jongbin Kim, Galen J. Correy and 18 others; corresponding **Brian K. Shoichet** and **James S. Fraser** — UCSF
- **Venue/date:** **eLife Reviewed Preprint, version 2, 24 Sep 2026** (a newer version exists)
- **Evidence:** **reviewed preprint** (eLife peer-review model — assessed but not a conventional accepted article). **Prospective and independent of the model developers.**
- **Scope:** **551 previously unreported SARS-CoV-2 NSP3 Mac1 ligand complexes solved by X-ray crystallography, 489 of sufficient quality for pose evaluation.** Methods: AlphaFold3, Chai-1, Boltz-2, vs physics-based **DOCK3.7**. Plus three docking hit-list screens: σ2 receptor (506 compounds), AmpC β-lactamase (1,293), dopamine D4 (541).
- **Key numbers:**
  - **Pose accuracy (ligand RMSD < 2 Å): AF3 ~70%, Chai-1 ~70%, Boltz-2 53%, DOCK3.7 40%**
  - AF3 **failed on induced conformational change**: twisted-peptide state **4/19** correct; open-loop state **0/20** correct
  - Pose-accuracy discrimination (ROC AUC): AF3 ligand pLDDT **75.6**, Chai-1 ipTM **74.6**, DOCK3.7 energy **67.1**
  - Correlation with measured potency across **202 Mac1 ligands with IC50 data: Boltz-2 predicted pIC50 r = 0.6**; AF3 r = 0.314; DOCK3.7 r = **−0.225**
  - After linear calibration, **Boltz-2 MAE ≈ 0.54 pIC50 units** vs **0.68** for predicting the dataset mean
  - Virtual-screen re-ranking (AUC, true binders vs docking false positives): σ2 — **Boltz-2 83.8**, DOCK3.7 78.8, AF3 56.1; AmpC — **DOCK3.7 76.5**, Boltz-2 68.1, AF3 60.5; D4 — DOCK3.7 ≈ Boltz-2 ≈ 71, **AF3 46.4 (worse than random)**
- **Authors' conclusions / hype correction:** co-folding predicts poses well, **including for ligands unlike the training data**, but **does not reliably capture ligand-induced protein conformational change.** On docking hit lists, **"the co-folding methods did no better than docking and often did worse."** They propose complementary roles: docking to triage diverse libraries, co-folding for ligand geometry and analog ranking during optimisation. Caveats: Mac1 set dominated by a few scaffold clusters; only three docking targets; hit lists already preselected by docking.
- **What it changes for TRITONE:** The best-evidenced result for TRITONE's molecule→protein tier. Three concrete rules. (a) **Boltz-2 affinity is usable for ranking analogs but not for absolute free energies** — calibrated MAE 0.54 vs 0.68 for the mean is a real but modest gain over guessing, so **do not seal predictions that depend on absolute affinity.** (b) **Do not use AF3 to re-rank hit lists** — 46.4 AUC on D4 is worse than random. (c) The induced-fit failure (0/20 open-loop) matters for CYP3A specifically, since **CYP3A4 is notoriously conformationally flexible with a malleable active site**: co-folding should not be trusted for CYP3A substrate-pose or site-of-metabolism prediction, which strengthens the case for measuring CYP3A metabolism on-chip rather than predicting it.
- **URL fetched:** https://elifesciences.org/reviewed-preprints/110475v2

### 6.2 On the Reliability of AI Methods in Drug Discovery: Evaluation of Boltz-2 for Structure and Binding Affinity Prediction
- **Authors/lab:** Shunzhou Wan, Xibei Zhang, Xiao Xue, **Peter V. Coveney** — Centre for Computational Science and Advanced Research Computing Centre, University College London
- **Venue/date:** arXiv:2603.05532v1, **submitted 2 Mar 2026**
- **Evidence:** preprint. **Independent of the Boltz-2 developers** (Passaro et al. 2025 cited). **Conflict to note:** the reference standard is ESMACS, a physics-based protocol developed by these authors' own group, and the ligands came from an earlier study that used ESMACS as its scoring function. No competing interests declared.
- **Key numbers:**
  - Global affinity correlation vs ESMACS: **TNKS2 (21,702 compounds) Pearson r = 0.45, Spearman ρ = 0.46**; **3CLPro (16,780 compounds) r = 0.24, ρ = 0.25**
  - Binding probability vs predicted affinity: r = 0.21 (3CLPro), 0.25 (TNKS2)
  - **Reproducibility across two runs with identical weights:** 3CLPro (793 ligands) r = 0.913, ρ = 0.897; TNKS2 (799 ligands) r = 0.962, ρ = 0.954 — **affinity differences between runs reached ~1.5 kcal/mol**
  - **Top-100 agreement:** only **2 compounds** (3CLPro) and **1 compound** (TNKS2) overlapped with the ESMACS top 100; correlation near zero; Boltz-2 scores for those 100 spanned only **~1.0 kcal/mol**
  - Structure: 3CLPro protein RMSD to X-ray (6W63) ~0.4 Å; TNKS2 (4UI5) dominant peak ~1.0 Å, variants to ~1.8 Å. **~11.3% of 3CLPro ligands had LDDT > 6 Å, i.e. bound at a different site**
  - Confidence scores: mean **0.946** (3CLPro) / **0.944** (TNKS2), **all ligands above 0.80**; >0.95 for 55.35% vs 42.46%; >0.97 for 29.61% vs 4.38%
  - Chemistry: hydrogen-count or saturation mismatches vs input SMILES in **28/100** (3CLPro) and **30/100** (TNKS2)
  - Speed: ~77 s and ~74 s per compound on one GH200 GPU
- **Where it fails (authors'):** many 3CLPro ligands placed at non-native sites; TNKS2 high RMSDs often rotated/flipped poses in the correct pocket; affinity predictions cluster between about −5 and −8 kcal/mol — **"regression to the centre," compressing binder/non-binder differences**; no meaningful agreement with ESMACS on top-ranked compounds; ring/chain saturation altered relative to input SMILES; **confidence scores discriminate poorly because nearly everything scores high.** Conclusion: Boltz-2 "may be effective for classification (identifying binders)" but does not give accurate binding free energies.
- **Not reported:** no affinity RMSE, no pose success rate (e.g. fraction under 2 Å).
- **What it changes for TRITONE:** Reinforces §6.1 from an independent angle and adds two operational findings TRITONE should act on. (a) **Run-to-run nondeterminism of ~1.5 kcal/mol with identical weights** means **any sealed prediction using Boltz-2 must fix and record the random seed and report a run-to-run spread**, or the prediction is not reproducible even in principle. (b) **Boltz-2 confidence scores are not usable as a filter** (mean ~0.945, everything >0.80) — if TRITONE wants to gate on confidence, the threshold must be >0.95 and validated locally. The 28–30% SMILES chemistry mismatches also argue for an automated structure-sanity check on any model-generated ligand before it enters a chip experiment. Note the ESMACS conflict when citing: read this as "Boltz-2 disagrees with a physics-based method," not "Boltz-2 is wrong."
- **URL fetched:** https://arxiv.org/html/2603.05532v1

### 6.3 OpenBind-0 (OB0) — open co-folding model and benchmark dataset
- **Who:** **OpenBind**, the UK open-science initiative. Named researchers include **Frank DiMaio, Mohammed AlQuraishi, Frank von Delft, John Chodera, Karmen Čondić-Jurkić.** Built on **OpenFold3**, trained on PDB data through June 2025.
- **Venue/date:** **Rosetta Commons blog post, 31 Aug 2026** (filed under Blog post / Science Updates / Tool Updates), summarising an OpenBind blog post.
- **Evidence:** **blog / announcement — not a paper, and no preprint is linked.** Lowest evidence level in this file; all numbers are self-reported by the developers.
- **Key numbers (as stated):**
  - Released with a public dataset of **717 new ligand-bound structures**
  - On post-cutoff complexes, OB0 performs "comparably to" AlphaFold3 and Protenix-v1-20250630 — **no numbers given for this comparison**
  - **Chemical steering raised joint success (pose accuracy + PoseBusters physical validity) from 48% to 61%**
  - EV-A71 2A protease: **92.2% top-25 success, 73.8% top-1**
  - FatA thioesterase: OB0 **28.2%** vs OpenFold3-preview2 14.5%; **Protenix-v1-20250630 highest top-25 at 39.4%**
  - RdRp: co-folding top-25 success **below 10%** — **7.7% (DENV-2), 6.7% (ZIKV)**
- **What it changes for TRITONE:** Two things. The **717-structure public benchmark dataset** is a resource TRITONE could use to calibrate any co-folding tool it adopts, independent of vendor claims. And the **target-dependence is the real lesson: 92.2% on one target, 6.7–7.7% on RdRp.** Aggregate co-folding success rates are close to meaningless for TRITONE's purposes — **success must be established per target**, which again supports measuring CYP3A behaviour empirically rather than inheriting a headline benchmark number. Treat all figures as developer-reported pending a paper.
- **URL fetched:** https://rosettacommons.org/2026/08/31/new-openbind-0-model-and-dataset-benchmark-co-folding-tools-in-drug-discovery/

---

# 7. Unverified — could not open or could not confirm

Everything below appeared in search results, and in most cases the citation was consistent across two or more independent indexes, but **I could not open the source this session, so no content, number or date from these should be cited on my authority.** The main cause is automated-fetch blocking at `nature.com`, `cell.com`, Wiley, RSC, ScienceDirect, PubMed and PMC, plus a proxy that refuses non-allowlisted hosts (so DOI resolution via `doi.org` and the Europe PMC / NCBI APIs were unavailable).

**High priority to retrieve manually — these are the gaps that most affect TRITONE:**

1. **Engineering human Gut-on-a-Chip culturomics for predictive pharmacomicrobiomics of first-pass metabolism.** Citation appeared identically across three indexes (`nature.com/articles/s44385-026-00099-1`, PMID **42493595**, PMC **PMC13396778**), so **the paper almost certainly exists**; I verified nothing about its content, drugs tested, numbers, or clinical comparison. This is squarely on TRITONE's critical path (gut barrier + first-pass + microbiota) and should be read first.
2. **Gut–liver-on-a-chip enables mechanistic study and risk assessment of drug-induced liver injury and drug–drug interactions.** *Lab on a Chip* **26(11):3345**. RSC returned a client error. Directly relevant to gut–liver first pass and CYP3A DDI.
3. **Virtual Cell Challenge 2026: Benchmarking zero-shot generalization across cellular contexts.** *Cell* Leading Edge Commentary, `S0092-8674(26)00931-1`. cell.com blocked. The guide already cites the 2026 challenge; **the 2025 results and the 2026 design/metrics remain unverified**, and §1.1's finding that State scored 0.402 vs an additive baseline's 0.890 makes the official framing worth reading directly.
4. **Predicting cellular responses to perturbation across diverse contexts with State.** *Cell*, `S0092-8674(26)00921-9`. Not fetched. The guide lists State as peer-reviewed; **this URL is consistent with that** but I did not confirm it.
5. **Multimodal Multiorgan-on-a-Chip Platform for Probing Liver-Tumor Interactions and Advancing Prodrug Screening.** *Advanced Science*, DOI 10.1002/advs.202600040, PMID **41945883**, PMC **PMC13285169**. Wiley and PMC both blocked. Relevant to multi-organ PK and integrated readouts.
6. **What Is a Digital Twin in QSP, and Are We Doing It Right?** Feigelman et al., *CPT: Pharmacometrics & Systems Pharmacology* 2026, DOI 10.1002/psp4.70229. Wiley blocked. A definitional critique that likely bears directly on how TRITONE should and should not use the phrase "digital twin."
7. **Pilot phase clinical trial of a wearable, electrochemical aptamer-based patch for continuous drug concentration measurement.** `nature.com/articles/s41587-026-03010-w` (*Nature Biotechnology*). Blocked. Would materially update §5.2's pessimistic read on continuous aptamer sensing — **a pilot clinical trial is a much stronger evidence level than the Perspective I did verify.** Secondary coverage exists at bioengineer.org but I did not fetch it and would not cite press for this.
8. **Toward continuous monitoring systems: emerging trends of on-chip sensors in organ-on-a-chip.** `nature.com/articles/s41378-025-01142-8` (*Microsystems & Nanoengineering*). Blocked. The obvious companion review to §5.1.
9. **Primary source for the 28-channel SiN micro-ring resonator with ~19 s reporting of protein secretion and barrier leakage.** Known only as a secondary citation inside §5.1. Searching surfaced related but clearly different work (an **eight**-channel SiNx micro-ring biosensor, EMBC 2023, PMID 38083739; and an 850 nm Si₃N₄ sensor). **I could not identify the primary paper for the 28-channel/19-second figures** — retrieve the Theranostics reference list to find it. This matters because it is the strongest candidate architecture for TRITONE's label-free sensing.
10. **Benchmarking Boltz-2 for relative kinase-inhibitor interaction patterns across conformational states and resistance mutations.** `nature.com/articles/s44386-026-00086-x`. Blocked. Would add a third independent Boltz-2 assessment alongside §6.1 and §6.2, specifically on conformational states — the exact failure mode both found.

**Also unverified (lower priority / peripheral):**

11. **Characterization of human intestinal organoid-derived monolayers under air-liquid interface culture for pharmacokinetics evaluation.** PMID **42190309**. PubMed returned a bot-check page on two attempts.
12. **Genome edited intestine–liver on a chip system for integrated intestinal–hepatic drug absorption and metabolism evaluation.** *Scientific Reports*, `s41598-025-22425-0`, PMC12586667. Both blocked.
13. **Flow-Triggered Regeneration of Electrochemical Aptasensor for Continuous Monitoring of 17β-Estradiol.** openRxiv `10.64898/2026.10.05.755148` — **Oct 2026 and directly on-topic for §5**, but both the `/full` and base URLs failed (client error, then not-on-allowlist). Worth retrying.
14. **Human Intestinal Absorption Revisited: The 1998 Descriptors Survive, and the Method Extends to Permeability.** openRxiv `10.64898/2026.10.03.756481v2`. Client error. Potentially a useful cheap baseline for permeability prediction.
15. **FoldBench: Benchmarking all-atom biomolecular structure prediction.** Seen only as a ResearchGate listing; no primary venue identified or fetched.
16. **The rise of agentic AI in drug discovery from static tools to autonomous virtual scientists.** `nature.com/articles/s44386-026-00075-0`. Blocked.
17. **Microfluidic engineering of immune-competent organs-on-chips and their applications.** PMID 41878418. Not fetched.
18. **Vascularizing organoids-on-chip for perfused and personalized models.** *Lab on a Chip* 26(6):1798. RSC blocked.
19. **Real-time metabolic monitoring on a chip** (medicalxpress, Mar 2026). Press item; fetch failed, **underlying study not identified.** Do not cite.
20. **AI Scientist / yeast discovery coverage** (phys.org, sflorg, bioengineer, Swedish-group items from the first search round). These are **press rewrites and I verified none of them.** Note that several describe a *Swedish* group and yeast, which is **not** the UVM/Tufts *Xenopus* MOMbot work in §4.1 — they appear to be a **separate system I did not verify at all.** Worth a dedicated search; do not conflate the two.

**Claims I specifically declined to carry forward:**
- Any affiliation claim for §4.2 (widely described in secondary coverage as Google "VERID"; **the primary page listed no affiliations**).
- The **>$3 billion/year** organ-chip savings figure — verified as *present in* §2.3, but it is a modelled projection and should never be quoted as a realised saving.
- The **AUROC ≥ 0.85** cardiac-chip figure from §2.4 — present in that abstract, but the review did not name its source studies in the text I could read.
- Exact metric values for §1.2, §1.3, §1.4 and §1.5 (CisTransCell's own row) — these live in figures or were absent, and I did not estimate them.

**Methodological note on dates:** for the six openRxiv preprints (§1.1, §1.3, §1.4, §2.1, §2.2, §3.2, §4.1) the served page showed only `Published: 2026`. The day-level dates are inferred from the DOI string and should be confirmed before publication or external citation. arXiv dates (§1.2, §1.5, §4.2, §4.3, §6.2) and journal dates (§2.3, §2.4, §3.1, §5.1, §5.2) were stated explicitly on the page; §3.3's date is unconfirmed.

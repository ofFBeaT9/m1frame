# TRITONE hardware branch: what's new (research sweep, 29 Oct 2026)

Scope: RRAM/analog in-memory computing (AIMC), ternary hardware, photonic computing, mixed-precision iterative refinement for W5, and the Gowin open-source toolchain.

Evidence labels used below:
- **M**: measured on fabricated hardware
- **M\***: measured on hardware, but only partly (for example, a small array measured and a larger system emulated or modelled)
- **S**: simulation, including SPICE and post-layout
- **P**: projection or estimate
- **C**: company claim with no independent methodology

"Fetched" is the URL that was actually retrieved in this session. Nothing here is copied from memory without a fetch, unless the entry explicitly says so.

---

## 1. RRAM / ReRAM and other analog in-memory computing

### 1.1 Check on an item the guide already cites: Zuo et al., Nature Electronics 2025 (PKU, Sun Zhong group)
- **Fetched:** https://www.rivista.ai/wp-content/uploads/2025/11/s41928-025-01477-0.pdf (copy of the article). Received 23 Dec 2024, accepted 16 Sep 2025.
- **Hardware (M):** two TaOx 1T1R chips on a commercial 40-nm platform, 3 bits per cell (8 states, about 0.5 to 35 µS).
  - An **8×8** array does the closed-loop low-precision inversion (LP-INV).
  - A **1-Mb** chip does the high-precision MVM.
- **How the 16×16 result was reached:** 16 HP-INV solves, one per identity column, with relative error about 1e-7. The 16×16 real case used two-stage BlockAMC with 4×4 arrays.
- **Convergence (M):**
  - A single LP-INV gives about 2.4 bits.
  - Each refinement cycle adds about 3 bits.
  - 24-bit precision needs about 9 cycles (4×4 real) or about 10 (16×16 real).
  - Settling times: LP-INV about 120 ns (4×4), MVM about 60 ns.
- **Throughput and energy (P):** the GPU and ASIC comparisons are modelled from measured timing and power, and the figures label them "projected."
  - The abstract's ~1000× / ~100× is the best case.
  - At N = 128 the paper gives about 10× throughput and 3–5× energy.
  - No 128×128 inversion was measured.
- **Implication for TRITONE:** the guide's numbers are right. One wording fix: say that the analog inversion primitive is 8×8, and that 16×16 is reached by BlockAMC plus 3-bit/cycle refinement. W5 should copy the structure (low-precision analog inner solve, high-precision digital MVM residual), not the headline speedups.

### 1.2 Mannocci et al., "A fully integrated analogue closed-loop in-memory computing accelerator based on SRAM", Nature Electronics 9 (2026), published 14 Jan 2026 (Politecnico di Milano; Sun and Ielmini are co-authors)
- **Fetched:** https://re.public.polimi.it/handle/11311/1303931 (abstract), plus https://sciety.org/articles/activity/10.21203/rs.3.rs-5595805/v1 for the dates.
- **Hardware (M):** 90-nm CMOS with two 64×64 arrays. It is fully integrated, not a PCB with discrete op-amps.
- **Tasks:**
  - inverse MVM
  - solving systems of differential equations by recursive block inversion
  - Kalman-filter rocket trajectory tracking
  - robot-arm inverse kinematics
- **Numbers:** the abstract gives no latency, energy or bit values; they are in the full paper, which was not retrievable here.
- **Implication for TRITONE:** this is the closest *integrated* analogue of W5, a closed-loop analog solve used inside a time-stepping problem. It also shows that the "analog solve" idea does not depend on RRAM; SRAM-based capacitive or charge implementations count too. Get the full paper's numbers before citing.

### 1.3 Wang et al., "In-memory analog computing for non-negative matrix factorization", Nature Communications 17:1881, 19 Jan 2026 (PKU / BAIC-IC, Sun group, with Ielmini)
- **Fetched:** https://www.nature.com/articles/s41467-026-68609-8
- **Hardware (M):**
  - HfO2 RRAM on a PCB with discrete op-amps.
  - The experimental arrays are only **4×3 and 4×5**.
  - Programming takes 9 cycles per device on average, versus 13.3 conventionally.
  - Image-compression NMSE is 3.3e-3, a 1.39 dB PSNR loss.
- **Simulated or estimated (S/P):**
  - 200×66 and 256×66 arrays, with about 76–79 ns convergence (simulated).
  - 212× speed and 4.6e4× energy versus a Zynq-7000, and gains versus an H100, are estimates.
- **Implication for TRITONE:** a generalized-inverse (least-squares) analog primitive. It is relevant if TRITONE parameter fitting, such as non-negative PBPK parameter estimation, ends up in the hardware branch. The measured scale is tiny.

### 1.4 "High-concurrency tri-mode memristor-based ODE solver", Nature Communications, 8 Jan 2026 (DOI 10.1038/s41467-025-68122-4; BAIC-IC / PKU)
- **Fetched:** https://www.nature.com/nature-index/article/10.1038/s41467-025-68122-4 (metadata) and https://scour.ing/@hello/p/https://www.nature.com/articles/s41467-025-68122-4 (abstract mirror). The Nature article page itself failed to load.
- **Method:**
  - three modes: a coarse analog CIM mode, a fine digital CIM mode, and a coarse-to-fine **Parareal** mode
  - history-based programming, up to 3.29× faster, with accuracy preserved
- **Tests:** exponential functions, the Lorenz attractor and the three-body problem. These are non-stiff test problems.
- **Reported gains:** 601× to 6.92e3× speed and 1.71e3× to 3.93e3× energy versus CPU/GPU. The abstract does not separate measured from modelled numbers.
- **Implication for TRITONE:** the coarse-analog / fine-digital Parareal split is a different route to W5. It corrects in time (time-parallel) instead of inside each linear solve. It has not been shown on stiff systems, and the guide should say so.

### 1.5 Yang Yuchao, Song Zhitang et al., "A sub-10-millisecond neural dynamical system based on phase-change memristors", Science, 3 Jul 2026 (DOI 10.1126/science.aee6277; PKU and SIMIT-CAS)
- **Fetched:** https://newsen.pku.edu.cn/news_events/news/research/15620.html (PKU, 20 Jul 2026) and https://www.trendforce.com/news/2026/07/22/news-chinese-researchers-developed-the-worlds-first-phase-change-memristor-based-neural-dynamical-system-chip/
- **Hardware (M):**
  - 40-nm process, 0.28 mm² CIM and drift arrays, 50 MHz
  - a 9-stage pipeline per integration step
  - 2.12 ms latency per iteration (TrendForce)
  - **Adaptive time-step search is mapped onto PCM conductance drift.**
- **Reported results:** 3.82–36.27× faster and 11.75–24.73× lower power than state-of-the-art ASICs. Cortical-surface reconstruction is up to 478.18× faster than an A100. Both are reported as results.
- **Implication for TRITONE:** this is the first high-profile *chip* for neural ODEs, which matter for the digital-twin (surrogate) side of TRITONE. It integrates neural ODEs; it is not a stiff mechanistic PBPK solver.

### 1.6 Luo & Sun, "Solving linear programming in one step with RRAM-based analog matrix computing", Frontiers in Nanotechnology 8 (2026), published 22 Jul 2026 (PKU)
- **Fetched:** https://www.frontiersin.org/journals/nanotechnology/articles/10.3389/fnano.2026.1882288/full
- **Status (S only):** MATLAB and SPICE, with no chip.
- **Results:**
  - 64- and 100-variable problems settle in about 15 µs.
  - About 0.84 µJ per solve (55.94 mW), versus a MATLAB baseline on an i5.
  - Netlib SC50A/B objective errors of about 1–4%.
  - The analog residual floors around 1e-2.
- **Analog as a warm start for a digital solver:** the warm start cuts iterations by 15–54%.
- **Implication for TRITONE:** this gives evidence for the "analog warm start or preconditioner" role, which is weaker than full refinement but more robust. It should be an explicit W5 test arm.

### 1.7 Mannocci, Pedretti, Böhm, Van Vaerenbergh, "Continuous-time nonlinear closed-loop in-memory computing for high-accuracy massive MIMO detection", arXiv 2607.02842 (Jul 2026; Polimi and HPE Labs)
- **Fetched:** https://arxiv.org/abs/2607.02842
- **Status (M\* plus P):**
  - It uses an existing **90-nm 64×64** linear-algebra IMC test chip.
  - The continuous-time dynamics are emulated as measured MVM/IMVM steps and validated up to 16×16.
  - The 64×64 benchmarks are a 14-nm model.
- **Assumptions:** 5-bit memory, 2% variability, an 8-bit residual, and 5 refinement iterations.
- **Projected effect of refinement:** about 3.8× lower throughput (3.8 to 1 Gbps) and about 8× worse energy per bit (32 to 250 pJ/bit), in exchange for BER < 1e-3.
- **Implication for TRITONE:** a useful quantitative warning for W5. In the authors' own projection, refinement uses up most of the analog advantage. The W5 benchmark must charge the cost of the digital residual MVM to the analog side.

### 1.8 Mannocci, Larelli, Bonomi, Ielmini, "Achieving high precision in analog in-memory computing systems", npj Unconventional Computing 3:1 (2026; review, accepted Nov 2025)
- **Fetched:** https://re.public.polimi.it/retrieve/200accb3-ef32-4e8f-a42a-e32706367500/s44335-025-00044-2%20%282%29.pdf
- **Main points:**
  - In iterative refinement, the error falls exponentially per iteration. **Final precision is set by the high-precision residual; the low-precision solver mainly sets the convergence rate.**
  - About log10(κ) digits are lost without mitigation.
  - Bit slicing amplifies noise by 2^16 − 1 for 1-bit slices of 16-bit numbers, and by 2^8 + 1 for 8-bit slices.
- **Table of precision gains:**
  - Le Gallo 2018: 1e-6 from a 4-bit primitive.
  - Li et al. 2025: 1e-10 fully analog (1e-12 in the body text).
  - RNS: FP32-level accuracy from 6-bit primitives.
- **Implication for TRITONE:** the best single citation for W5's design rule. It is also a citable statement that κ, not device bits, decides whether the scheme converges.

### 1.9 Li, Li, Xue, ... Miao, "Fully analog iteration for solving matrix equations with in-memory computing", Science Advances (2025; DOI 10.1126/sciadv.adr6391; HUST group)
- **Fetched:** https://hn.jakechampion.name/reader/https://www.science.org/doi/10.1126/sciadv.adr6391 (reader mirror of the article)
- **Measured (M):**
  - 4×4 systems built from eight 4×2 memristor arrays, using 2-bit binary slicing and no multilevel programming
  - Jacobi convergence in about 30 µs
  - about 1.2e-3 residual fully analog, under 1e-12 with digital refinement
- **Simulated (S):** 1D diffusion on 128 points and a Poisson P–N junction on 64 points, at about 128× and 41× speed versus CPU.
- **Implication for TRITONE:** the PDE demonstration is simulation only. The measured part is 4×4, and the guide should not overstate it.

### 1.10 Le Gallo et al., "Mixed-precision in-memory computing", Nature Electronics 2018 (IBM): baseline missing from the guide
- **Fetched:** https://arxiv.org/abs/1701.04279
- **Measured (M):**
  - about 1M PCM devices (a 512×2048 sub-array)
  - N = 500 and **N = 5,000** systems converged to 1e-5
  - with K = 8 devices per element, 23 high-precision MVMs versus 50 for CG alone
  - 40 real gene-interaction systems
- **Projected (P):** 6.8–24× energy, as an upper bound.
- **Implication for TRITONE:** this is still the largest *measured* AIMC mixed-precision linear solve found in this sweep, by far. It is the right "what has actually been done at scale" anchor for W5, next to Zuo 2025.

### 1.11 Vo et al., "Harnessing the full potential of RRAMs through scalable and distributed in-memory computing with integrated error correction", Communications Engineering 5:116, 22 Apr 2026 (Oklahoma State / Wayne State)
- **Fetched:** https://www.nature.com/articles/s44172-026-00654-z
- **Status (S):** MELISO+, built on NeuroSim+.
- **Results:**
  - SuiteSparse matrices up to 16,129×16,129, virtualized beyond 65k
  - more than 90% error reduction
  - relative error about 4e-2 to 2e-3
- **Claims:** 3–5 orders of magnitude in energy (P). These are single MVMs, not full solves.
- **Implication for TRITONE:** a simulation framework that could model W5 at PBPK-relevant sizes before any hardware exists. The energy claims should not be cited as hardware results.

### 1.12 Xu ... Pedretti, Ignowski, Li, "Fault-free analog computing with imperfect hardware", arXiv 2507.11134 (Jul 2025; HKU, Oxford, HPE Labs; later in Nature Electronics according to a search listing that was not verified)
- **Fetched:** https://semiengineering.com/fault-free-matrix-for-analog-hardware-the-univ-of-hong-kong-univ-of-oxford-hewlett-packard-labs/
- **Method:** the target matrix is factored into two programmable sub-matrices.
- **Experimental results:** works with a 39% stuck-at fault rate, keeping cosine similarity above 99.999% on a DFT matrix. A direct mapping fails at 0.01%.
- **Implication for TRITONE:** relevant to yield and reliability arguments for any RRAM tile. The trick is matrix factorization, so it fits fixed operators (stencils, transforms) better than Jacobians that change every step.

### 1.13 TetraMem: MLX200 (22 nm) silicon and MLX300 (12 nm) tape-out
- **Fetched:**
  - https://www.businesswire.com/news/home/20260516556464/en/TetraMem-Announces-22nm-Multi-Level-RRAM-Analog-In-Memory-Computing-SoC-Milestone (16 May 2026)
  - https://www.rram-info.com/tetramem-tapes-out-its-mlx300-12nm-multi-level-rram-analog-memory-computing-ai-chip (28 Oct 2026)
- **MLX200 (C):** TSMC 22 nm. Tape-out, manufacturing and "initial silicon validation" are claimed, with evaluation kits and sampling in 2H 2026. **No quantitative measurements were published.**
- **MLX300 (C/P):** a 12-nm FinFET tape-out. It holds up to 64M INT4 parameters on-chip, with a target of 50–80+ TOPS/W. The article mentions an SK hynix collaboration in 2026 without linking it to this chip.
- **Implication for TRITONE:** TetraMem is the only commercial multi-level-RRAM AIMC path that could plausibly offer an evaluation kit in the near term. There is no linear-solver mode, so TRITONE would use it as an MVM engine inside refinement. It is worth one inquiry about EVK access.

### 1.14 Mythic: $125M round (15 Jan 2026) and Honda licence (6 Feb 2026)
- **Fetched:**
  - https://www.eetimes.com/mythic-rises-from-the-ashes-with-125-million-funding-round/
  - https://www.mythic.ai/newsroom/blog-post-title-two-t5my5-k4xmd-67jzh-gm32k
- **Funding:** $125M led by DCVC, with Honda and Lockheed Martin.
- **Products:**
  - Past products: M1108, 35 TOPS INT8 at 4 W (shipped in 2020).
  - Next-generation chiplet (C): 120 TOPS INT8 at under 1 W, 8- and 4-bit, flash analog die stacked on digital.
  - A planned 1,024-chiplet LLM board.
- **Honda deal:** Honda R&D licenses the APU for automotive SoCs. Claimed 100× efficiency (C); in-vehicle prototypes in the late 2020s or early 2030s (P).
- **Implication for TRITONE:** flash-based AIMC is commercial again, but it is aimed at inference. It is not relevant to W5 solves.

### 1.15 EnCharge AI EN100 (charge-domain, capacitor-based AIMC)
- **Fetched:** https://www.datacenterdynamics.com/en/news/encharge-ai-launches-its-analog-in-memory-en100-ai-accelerator/ (undated; it refers to the Feb 2025 round as past news)
- **Specs (C):**
  - M.2 card: more than 200 TOPS in 8.25 W
  - PCIe card: 4 NPUs, about 1 POPS
  - up to 128 GB LPDDR, 272 Gbps
  - about 20× performance per watt versus unnamed competitors
- **Shipping:** no ship dates were confirmed in 2026 sources found.
- **Implication for TRITONE:** a capacitor-based charge-domain design avoids RRAM drift and could be the most accessible "real analog" hardware. 2026 availability is unverified.

### 1.16 IBM analog AI: no new 2026 chip was found
- **Fetched:**
  - https://research.ibm.com/publications/analog-in-memory-computing-for-large-language-model-inference-opportunities-and-challenges (Vasilopoulos ... Sebastian, IMW 2026, 10 May 2026; position paper with no numbers)
  - https://pith.science/paper/2606.13179 (Sun, Mannocci, Le Gallo, Sebastian, "Modern analog computing for solving differential and matrix equations", arXiv 2606.13179, 11 Jun 2026; survey, qualitative)
- **A 2026 article that repeats 2023 results:** https://creati.ai/ai-news/2026-01-27/ibm-analog-ai-chip-deep-learning-efficiency/ presents the 64-core PCM chip with 92.81% CIFAR-10 accuracy as news. That matches IBM's 2023 HERMES-class result, so treat it as recycled, not new.
- **Implication for TRITONE:** IBM and PKU jointly wrote a 2026 survey on analog solvers for differential and matrix equations (2606.13179). It is the best entry point to the literature for the guide's W5 section. No 2026 IBM silicon result was found.

### 1.17 Sagence AI
- Search returned only 2024–2025 company profiles. **No verifiable 2026 milestone was found.**

---

## 2. Ternary computing

### 2.1 TernaryCore: an open-source BitNet b1.58 FPGA accelerator that mentions the Tang Nano 9K
- **Fetched:** https://github.com/Ternarycore/ternarycore
- **Design:** {−1, 0, +1} arithmetic using add, subtract and skip, with 0 DSPs.
- **Resources:** a single MAC uses about 81 LUTs and 32 FFs on Artix-7.
- **Hardware results (M\*):**
  - A single MAC runs on the Arty A7-100T, verified with an ILA.
  - Tier-1 benchmark: a 768→768 projection takes 5.32M cycles versus 19.5M on a soft CPU (3.67×). The GEMM array is only about 3% utilized because AXI feed-bound.
- **Tang Nano 9K:** a single MAC cell is said to run on it (a "Track B" design).
- **Not yet done:** tokens/s, power figures, and real checkpoints.
- **Licence:** dual. RTL is under CERN-OHL-S v2 (strongly reciprocal), scripts are MIT, a commercial licence is offered, and contributions need a CLA. The last dated activity is 25 Jul 2026.
- **Implication for TRITONE:** the closest public analogue to TRITONE's 16×16 ternary×INT8 array on the same board. Two practical lessons:
  1. The host feed path, not the array, limits throughput, so W5 benchmarks must report end-to-end time.
  2. CERN-OHL-S reciprocity matters if any of its RTL is reused.
  - Per-MAC LUT counts on Artix-7 LUT6 do not carry over to Gowin LUT4. Re-synthesize to check the fit.

### 2.2 TeLLMe v2: ternary LLM prefill and decode on an edge FPGA (UC Irvine), arXiv 2510.15926
- **Fetched:** https://arxiv.org/html/2510.15926v2
- **Setup:** AMD KV260, BitNet 0.73B (W1.58-A8).
- **Results (M\*):**
  - decode 25 tok/s, prefill 143 tok/s
  - 4.8 W, or 5.2 tok/J for decode
  - 84% of LUTs used
- **Measurement basis:** end-to-end latency is measured on board. The breakdown comes from RTL simulation, the power method is not described, and the LM head runs on the ARM core.
- **Implication for TRITONE:** this is the current measured edge-FPGA reference point for ternary inference.

### 2.3 VitaLLM (Lin & Chang), arXiv 2604.27396, 30 Apr 2026
- **Fetched:** https://arxiv.org/abs/2604.27396 and https://arxiv.org/html/2604.27396v1
- **Status (S, post-layout, not silicon):** TSMC 16 nm, 0.223 mm², 1 GHz at 0.8 V, 65.97 mW.
- **Results:** BitNet b1.58 3B decoding at 70.70 tok/s, or 1098 tok/J.
- **Implication for TRITONE:** shows how much smaller a ternary ASIC is than an FPGA (about 200× better tok/J than TeLLMe v2). The comparison is across models and platforms, and the paper says so.

### 2.4 Microsoft BitNet / bitnet.cpp updates in 2026
- **Fetched:** https://github.com/microsoft/BitNet
- **2026 items (C):**
  - 15 Jan 2026: parallel CPU kernels, a further 1.15–2.1×.
  - 20 Jul 2026: BitNet-embedding-0.6B and -270M, the first 1-bit embedding models.
  - 23 Jul 2026: VibeASR.cpp.
  - The GPU kernel dates from May 2025. NPU support is still "coming next."
- **Implication for TRITONE:** the ternary software stack is growing (embeddings, ASR). A ternary embedding model is a plausible on-instrument workload for the 16×16 array.

### 2.5 Tiny Tapeout ternary silicon (open PDK): two efforts
- **Fetched:**
  - https://github.com/Muhammad-Sohair/tt-ternary-mac (TMAC)
  - https://arxiv.org/html/2608.26206 (Ankhdjet, M. Pai, 26 Aug 2026)
- **TMAC (S):**
  - a 4×5 multiplier-free ternary PE array, SKY130, targeting the TT SKY 26d shuttle
  - signed off at 50 MHz across 9 corners with 0 DRC/LVS errors
  - **not yet submitted**
- **Ankhdjet (S, silicon pending):**
  - a mask-programmed ternary compute-in-ROM macro, 64×32 (2,048 weights), 2.21 µm² per weight
  - 0.98–1.73 pJ per sensed weight from extracted simulation
  - submitted to ttsky26c, with silicon expected in 2027
- **Implication for TRITONE:** a cheap, open path from the FPGA ternary array to real silicon exists. A TRITONE 16×16 ternary tile could go on a Tiny Tapeout shuttle. Measured ternary silicon from these routes is not expected before 2027.

### 2.6 Native multi-valued devices, 2026 (beyond the CNT items already cited)
- **Lee ... Yoo, Im, light-driven multi-state heterojunction transistor for optoelectronic ternary logic**, Nature Communications 17:7736, 19 Jun 2026 (KAIST).
  - Fetched: https://www.nature.com/articles/s41467-026-74238-y
  - Organic (C10-DNTT / C13-PTCDI) devices.
  - Light-tunable intermediate state; ternary inverter, AND/OR gates and a 2×2 in-sensor circuit.
  - Rise and fall times of about 31–34 ms; cutoff from about 10²–10³ Hz down to under 1 Hz (M).
  - Implication: interesting for in-sensor imaging on an organ-chip, but orders of magnitude too slow for computing.
- **Park, Mehmood ... Kim, plateau transistor (MoS2/WSe2/graphene on CoFe2O4 gate)**, Nature Communications 17:5517, 21 Apr 2026.
  - Fetched: https://www.nature.com/articles/s41467-026-71814-0
  - A single device gives ternary operation; quaternary and quinary versions use 2–3 devices (M).
  - Device-level only: 12 devices, stable from −50 to 100 °C.
  - Implication: adds to the 2D-material MVL device list. There is no circuit or system result.
- **Public REBEL-6 ternary CPU:** web search found **no public evidence**. Results were unrelated balanced-ternary hobby projects (for example, t729 on CircuitVerse). Evidence level: none, so list it as an internal project only.

---

## 3. Photonic computing

### 3.1 Meng ... Li Ming, "65 TOPS optoelectronic multi-core computing", Nature Communications 17:9271, 31 Jul 2026 (UCAS / IoS-CAS)
- **Fetched:** https://www.nature.com/articles/s41467-026-76128-9
- **Chip:** an SOI chip from AMF, 12.6 mm², with 4 cores × 31 WDM channels at 29.14 GBaud.
- **Results:**
  - 4.68-bit effective precision (M)
  - 65.04 TOPS, **derived** from per-channel rate × channel count
  - 1.50 pJ/OP; it is unclear whether laser and electronics power are included, since the laser is off-chip and the system is modular
  - the 4,900-TOPS scaling figure is P
- **Implication for TRITONE:** photonic precision is still about 4–5 bits, the same regime as RRAM. Any photonic W5 inner solve would also need refinement.

### 3.2 Zhou ... Hamerly, Yu, Chen, "Homodyne Photonic Tensor Processor exceeds 1,000-TOPS", arXiv 2604.18496, 20 Apr 2026
- **Fetched:** https://arxiv.org/abs/2604.18496
- **Claims:**
  - 1,000–6,000 TOPS aggregate GEMM
  - up to 7-bit computational accuracy (8×8 channels at 120 GBd), 6-bit statistical accuracy
  - 330 TOPS/W
  - benchmarked on Qwen2.5-0.5B
- **Status:** the abstract does not separate measured from projected numbers, and the energy accounting boundary is unknown. Treat it as P/unclear until the full paper is read.

### 3.3 Kalinin et al. (Microsoft Research Cambridge), "Analog optical computer for AI inference and combinatorial optimization", Nature 645:354 (3 Sep 2025)
- **Fetched:**
  - https://www.microsoft.com/en-us/research/publication/analog-optical-computer-for-ai-inference-and-combinatorial-optimization/
  - https://news.microsoft.com/source/?p=21893
  - https://www.hackster.io/news/microsoft-points-to-an-analog-optical-computer-as-a-potential-solution-to-ai-s-energy-crisis-5e9334fb16fc
- **Measured (M):** a 256-weight prototype built from micro-LEDs, lenses and phone-camera sensors. It uses a **fixed-point iteration** with no digital conversion inside the loop. Demonstrations include MRI reconstruction and Barclays settlement (1,800 parties, 28,000 transactions).
- **Projected (P):** about 100× energy efficiency for a future version, as an estimate. A digital twin and a solver are released.
- **Implication for TRITONE:** an analog fixed-point iterative solver is conceptually the same loop as W5. The MRI-reconstruction use and the published digital twin of the hardware are both relevant to the TRITONE narrative. Scale is tiny (256 weights).

### 3.4 Q.ANT (thin-film lithium niobate): NPU 2, LRZ deployment, IONOS cloud (2026)
- **Fetched:**
  - https://www.eetimes.com/q-ant-raises-series-a-debuts-second-gen-tfln-photonic-chip/ (26 Nov 2025)
  - https://www.datacenterdynamics.com/en/news/photonic-chip-company-qant-deploys-second-gen-photonic-processors-at-germanys-lrz/
  - https://thequantuminsider.com/2026/05/21/qant-photonic-ai-computing-commercial-ionos/ (21 May 2026)
- **NPU 2:**
  - 8 GOPS of complex operations (not MACs), 2 GHz, about 150 W per system, 8 optical channels
  - limited by the digital memory, ADCs and DACs, not by the optics
  - total funding $80M; Series A €62M
- **Deployments:** NPU 2 is deployed at LRZ. "Up to 50×" throughput versus gen-1 is from an LRZ evaluation but reported by the company (C), and 30× efficiency comes from internal benchmarks (C). IONOS is the first commercial cloud customer, with rollout later in 2026.
- **Implication for TRITONE:** the only photonic co-processor reachable through a public cloud in 2026. It is small in GOPS and its conversion overhead is the bottleneck, so it is not useful for W5 beyond a demonstration.

### 3.5 Neurophos: $110M Series A (22 Jan 2026)
- **Fetched:** https://siliconangle.com/2026/01/22/chip-startup-neurophos-gets-110m-replace-electrons-photons-accelerate-ai-compute/
- **Funding:** led by Gates Frontier, with M12 and others.
- **Product claims (C):** a metamaterial-modulator OPU with more than 1M elements, more than 100 GHz, over 300 TOPS/W "in early tests", and 100× versus existing processors.
- **Timeline (P):** a 2027 pilot with Terakraft (Norway), first systems in early 2028.
- **Implication for TRITONE:** watch list only.

### 3.6 Lightelligence: Hong Kong IPO (28 Apr 2026)
- **Fetched:** https://www.caixinglobal.com/2026-04-28/lightelligence-sets-record-ipo-gain-with-383-surge-on-hong-kong-debut-102438977.html
- **IPO:** HK$2.4B net proceeds, +383.6% on the first day.
- **Financials:**
  - 2025 revenue 106M yuan, net loss 1.3B yuan
  - top 5 customers make up 78.9% of revenue
  - the split between optical compute and interconnect revenue is not disclosed
- **Products:** a CPO hybrid accelerator card, and a 128-card optical node with ZTE.
- **Implication for TRITONE:** as with Lightmatter, the money in "photonic computing" is mostly going to interconnect.

### 3.7 Lightmatter (2026)
- **Fetched:** https://siliconvalleyinvestclub.com/2026/07/01/exploring-lightmatter-with-nicholas-harris-founder-ceo-powering-ai-at-4-4b-valuation/ (secondary source)
- **2026 events:** joined the NVIDIA NVLink Fusion ecosystem (Jun 2026) and launched GuideDR lasers (Jun 2026).
- **Status:** no new round; the last is the $400M Series D at a $4.4B valuation (Oct 2024). Envise compute is described as de-emphasized since 2021–23. Passage shipping is not confirmed by that source.
- **Implication for TRITONE:** Lightmatter's Nature 2025 photonic processor (already cited) is a research result. Its commercial focus is interconnect.

### 3.8 iPronics: $125M Series B (2 Sep 2026)
- **Fetched:** https://www.globenewswire.com/news-release/2026/09/02/3355203/0/en/ipronics-raises-125-million-to-scale-programmable-optical-networking-for-ai-data-centers.html
- **Funding:** co-led by Maverick Silicon and Light Street, with NVIDIA participating; $177M total.
- **Product:** the iPronics ONE optical circuit switch. It is **networking, not compute.**
- **Implication for TRITONE:** remove iPronics from any "photonic compute" list, or reclassify it as interconnect.

### 3.9 Arago (Paris)
- **Fetched:** none. The Sifted article on a GlobalFoundries tape-out failed to load (search title only: "Nvidia challenger Arago tapes out first chip"). The $26M seed (Jul 2025) is confirmed only by search snippets.
- **Status:** unverified; see the list below.

---

## 4. Low- and mixed-precision iterative refinement and stiff ODEs (W5 numerics)

### 4.1 Oktay & Carson, "Multistage mixed precision iterative refinement" (arXiv 2107.06200; Numer. Linear Algebra Appl. 2022)
- **Fetched:** https://arxiv.org/abs/2107.06200
- **Convergence limits (u_f = factorization or inner-solve precision, u = working precision):**

| Variant | Limit on κ∞(A) |
|---|---|
| SIR (standard IR) | κ∞(A) < u_f⁻¹ |
| SGMRES-IR | κ∞(A) < u^(−1/3) u_f^(−2/3) |
| GMRES-IR | κ∞(A) < u^(−1/2) u_f^(−1) |

- The paper notes these limits are often pessimistic in practice.
- **Implication for TRITONE (inference, not from the paper):**
  - A 3-bit analog inner solve (u_f roughly 2^−3) used as plain SIR is only guaranteed for κ of order 10.
  - GMRES-IR with fp64 working precision raises this by about u^(−1/2) ≈ 1e8, nominally.
  - **So W5 should use the analog or ternary solve as a preconditioner inside (F)GMRES-IR, not as plain SIR.**
  - Stiff implicit-step matrices (I − hγJ) become ill-conditioned as h·‖J‖ grows. Report κ for every PBPK test matrix.

### 4.2 Theo Mary, "In what precision(s) should one precondition?", Preconditioning 2026, Edinburgh, 27 May 2026
- **Fetched:** https://tmary.perso.lip6.fr/doc/Precond2026.pdf
- **Attainable-accuracy bounds:** for left- and right-preconditioned GMRES, the preconditioner-apply precision u_m enters the bound. For **flexible GMRES it does not**: the bound is κ(AM⁻¹)κ(M)u_g + κ(A)u_a.
- **Adaptive-precision storage:** blocks stored at u_i ∝ 1/κ(A_i), demonstrated on a 531M-dof Helmholtz problem with fp32/rp24/rp16.
- **Implication for TRITONE:** supports **FGMRES with a noisy analog or ternary preconditioner** as the W5 architecture. Noise in the preconditioner then affects the iteration count, not the final accuracy.

### 4.3 Driscoll, Gottlieb, Grant et al., "Stable corrections for perturbed diagonally implicit Runge–Kutta methods", arXiv 2603.24451 (Mar 2026)
- **Fetched:** https://arxiv.org/html/2603.24451v1
- **Error bound:** low-precision implicit-stage solves give a final error of O(ε Δt L T_f), which grows linearly, not exponentially, for contractive problems.
- **Stabilized correction:** the explicit corrections become unstable unless αΔtL ≤ 1. A stabilized correction Φ, best with the Jacobian-based choice, extends this.
- **Tests:** Burgers, shallow water and porous medium equations; ε of about 1e-4 for single/double.
- **Implication for TRITONE:** **this is the theory W5 needs.** It shows how large the inner-solve error ε can be per stage, and how to correct DIRK stages cheaply when the stage solve is low precision. Cite it in the W5 design.

### 4.4 Al Sayed Ali, Bernard, Marzorati, Rouzaud-Cornabas, "Mixed precision implicit numerical schemes for solving large systems of ODEs", CANUM 2026 abstract
- **Fetched:** https://canum2026.math.cnrs.fr/programme/soumission/3a6aaedc-3b00-45e0-a7ce-6288aee7c4fa/abstract.pdf
- **Setup:** fp32/fp64 Newton–Krylov inside implicit Euler, Crank–Nicolson and IRK.
- **Tests:** a neural-field model and a **stiff multiscale cell-cycle / circadian-clock model**.
- **Results:** up to about 2× faster than fp64 at similar accuracy. Pure fp32 lost accuracy or diverged, and the mixed schemes always converged.
- **Implication for TRITONE:** the closest biology-relevant evidence. Mixed precision works for stiff biological ODEs at fp32. Going down to 3–8 bits is two to three orders of magnitude coarser, and the risk grows to match.

### 4.5 Zhang, Vieublé, Ge, "Mixed precision GADI for large sparse linear systems", ILAS 2026 (19 May 2026)
- **Fetched:** https://indico.math.vt.edu/event/2/contributions/211/
- **Method:** bf16 or fp32 inner subsystems with high-precision updates, plus a rounding-error analysis.
- **Results:** up to 3.1× on an A100 for convection-diffusion and **reaction-diffusion** problems.
- **Implication for TRITONE:** bf16 inner solves are viable for the transport parts of the model. This is the digital baseline W5 must beat; comparing only against fp64 is not enough.

### 4.6 Kashi et al. (ORNL), "Mixed-precision numerics in scientific applications: survey and perspectives", arXiv 2412.19322
- **Fetched:** https://arxiv.org/abs/2412.19322 (the text was truncated before the ODE section, §3.10, which was not read)
- **Scope:** iterative refinement, Ozaki emulation, adaptive precision. Notes that implicit schemes are easier than explicit ones for lowering precision.
- **Implication for TRITONE:** a general reference. Read §3.10 before citing it for ODE claims.

(Analog solvers for ODEs and PDEs are covered in 1.2, 1.4, 1.5, 1.9 and 3.3.)

---

## 5. Open-source FPGA flow for Gowin GW1NR-9 (Tang Nano 9K)

### 5.1 Apycula (Project Apicula)
- **Fetched:**
  - https://pypi.org/project/Apycula/ (v0.35, 20 Oct 2026)
  - https://github.com/yosysHQ/apicula
  - a shallow git clone (commits through 26 Oct 2026; docs/delay_calculations.md, dsp.md, bsram-fix.md)
- **Support:** the Tang Nano 9K (GW1NR-LV9QN88PC6/I5) is supported. It needs `--vopt family=GW1N-9C` with nextpnr and `-d GW1N-9C` with gowin_pack.
- **Chip database:** generated by fuzzing the **vendor Gowin IDE 1.9.10.03** (GWVERSION file).
- **Recent fixes, Sep–Oct 2026:** DSP bypass-register and sign-register fixes, BSRAM sparse-init and dual-port write-mode fixes, PLL fixes.
- **Timing:**
  - The data comes from Gowin's own `.tm` files; the doc shows the C6/I5 speed grade.
  - `getWireDelay` returns no delay.
  - The code has "TODO: multi corner analysis".
  - The doc's own spot check was 0.240 vs 0.260 ns on a clock path, called "good enough".
  - **There is no published systematic Fmax comparison against Gowin EDA.**
- **BSRAM caveat:** the vendor tool inserts extra "fix" primitives around BSRAM on GW1NR-9C. Apicula replicates these empirically without understanding their purpose.

### 5.2 Yosys synth_gowin
- **Fetched:** a sparse git clone of YosysHQ/yosys techlibs/gowin (commits through 28 Oct 2026)
- **DSP inference:** added for gw1n/gw2a via mul2dsp rules (PR #5670 merged 12 Feb 2026), with a new `-nodsp` flag.
- **Other changes:** hardware latch support (Mar 2026), read-before-write disabled (Mar 2026), classic ABC mapping removed (10 Aug 2026).
- Before Feb 2026, the open flow did not infer MULT blocks at all. **Any open-flow resource numbers for multiply-heavy designs from before Feb 2026 are not comparable to Gowin EDA.**

### 5.3 nextpnr-himbaechel
- **Fetched:** https://github.com/YosysHQ/nextpnr/releases
- **Latest release:** 0.11 "Gartnerwand", 9 Aug (the page did not show the year), with Gowin routing performance improvements.
- **Earlier history:**
  - 0.8 replaced nextpnr-gowin with himbaechel and added hold-time analysis.
  - 0.7 introduced the timing engine.
  - Release notes mention DSP support only for GW5.

### Implications for TRITONE
1. Open-flow LUT, FF and BSRAM counts are a reasonable first estimate.
2. **Open-flow Fmax is an estimate from single-corner vendor data, with zero wire delay in one model path. It is not a sign-off number.**
3. The ternary×INT8 array uses no multipliers, so the Feb 2026 DSP change hardly affects it. Still, record the Yosys and Apycula versions (Yosys 0.70 is bundled with Apycula 0.35, per its commit log).
4. Before publishing timing or power figures, re-run the final design in Gowin EDA, report both flows side by side, and say which one the numbers come from.

---

## Claims that could not be verified (do not cite without a primary source)
1. **Arago tape-out at GlobalFoundries:** only a search headline (Sifted); the page failed to load. No specs or date confirmed. The $26M seed (Jul 2025) is also from snippets only.
2. **EnCharge EN100 2026 shipping and customers:** no dated 2026 source fetched; the DCD article is undated.
3. **Sagence AI 2026 progress:** nothing found beyond profile pages.
4. **IBM "breakthrough analog AI chip" (creati.ai, Jan 2026):** appears to repeat 2023 results. No 2026 IBM silicon paper was confirmed.
5. **"Fault-free analogue computing" in Nature Electronics (s41928-026-01638-9):** the journal listing appeared in search, but the page failed to load. Only the arXiv/SemiEngineering version (Jul 2025) was read.
6. **Peking/Tsinghua "memristor chip cuts AI power by more than half" (TechXplore May 2026) and "breaks capacity limit of associative memory" (TechXplore Sep 2026):** pages failed to load, and the content is unknown.
7. **Nature Materials 2026 review "Strategies of high-accuracy memristor-based analogue computing" (s41563-026-02600-y):** page failed to load.
8. **Nature Communications 2026 "Deep neural network inference on an integrated, reconfigurable photonic tensor processor" (s41467-026-71599-2):** page failed to load, and no numbers were obtained.
9. **Q.ANT "50×" and "30×" figures:** company-reported, with no methodology or baseline published.
10. **Neurophos "300 TOPS/W in early tests" and "100×":** company claims, with no measurement description.
11. **Homodyne photonic processor's 330 TOPS/W and 1,000–6,000 TOPS (arXiv 2604.18496):** whether these are measured or projected, and the energy boundary, are unclear from the abstract.
12. **Mannocci 2026 SRAM closed-loop accelerator:** latency, energy and precision numbers were not obtainable (abstract only).
13. **Tri-mode ODE solver (Nat. Commun. Jan 2026):** which speedup belongs to which benchmark, and whether the numbers are measured or modelled, are not resolved from the abstract.
14. **Public REBEL-6 ternary CPU:** no public repository or paper found.
15. **nextpnr 0.11 release year:** the page showed "09 Aug" without a year.
16. **GW1NR-9 LUT4 count (8,640):** from the Gowin datasheet as I recall it; not re-fetched this session. Check it before using it in fit estimates.

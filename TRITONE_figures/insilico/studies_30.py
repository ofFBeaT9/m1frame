"""TRITONE in-silico planning studies, 30 Oct 2026. numpy + scipy only.  Run: python3 studies_30.py
Writes insilico/studies30_results.json; every number the guide quotes from S6-S9 is read from it.

S6  Sampling design for the first (M0) transport study: which 6 sample times and chambers
    minimise the uncertainty of log P when loss to device material is a nuisance parameter,
    for low-, medium- and high-permeability reference compounds. Fisher information, with
    receiver sampling and replacement modelled as discrete volume changes.
S7  CYP3A induction study (M1): donors x replicate inserts needed to estimate the mean
    induction ratio to a declared precision. Analytic t-interval, checked by simulation.
S8  M0 campaign arithmetic: inserts, LC-MS/MS samples and culture weeks implied by S2 and S6.
S9  Horizon: Monte Carlo schedule over the milestone network under two resourcing scenarios.
    Durations and failure probabilities are SUBJECTIVE planning inputs (stated below); the only
    external anchors are FDA Biomarker Qualification Program stage medians and the Emulate
    Liver-Chip ISTAND dates.
"""
import json, math
import numpy as np
from scipy import stats
from scipy.linalg import expm

RNG = np.random.default_rng(30102026)
OUT = {}

# ============================================================================ S6 sampling design
V_D, V_R, A, C0 = 0.5, 1.5, 1.12, 10.0        # mL, mL, cm2, uM (12-well insert, illustrative; as S3)
K_LOSS = 4e-5                                  # 1/s first-order loss to material, both chambers (as S3)
SIG_REL, SIG_ABS = 0.05, 0.01                  # 5 % proportional + 0.01 uM additive (as S3)
V_SAMP_R, V_SAMP_D = 0.10, 0.02                # mL removed per receiver (replaced) / donor (not replaced) sample
P_CASES = {"low": 5e-7, "medium": 5e-6, "high": 3e-5}   # cm/s, order of magnitude
GRID = np.arange(5, 241, 5) * 60.0             # candidate times, s
NS = 6                                         # LC-MS/MS samples per insert

def observe(P, k, design, removal=True, P_override=None):
    """design: list of (t_s, 'R'|'D'), any order. Returns predicted concentrations in design order."""
    Peff = P if P_override is None else P_override
    M = np.array([[-Peff * A / V_D - k, Peff * A / V_D], [Peff * A / V_R, -Peff * A / V_R - k]])
    order = sorted(range(len(design)), key=lambda i: design[i][0])
    y = np.array([C0, 0.0]); vd, t = V_D, 0.0
    out = np.zeros(len(design))
    for i in order:
        ti, ch = design[i]
        if ti > t:
            # volumes change only by sampling; donor volume affects its rate constant
            Mi = np.array([[-Peff * A / vd - k, Peff * A / vd], [Peff * A / V_R, -Peff * A / V_R - k]])
            y = expm(Mi * (ti - t)) @ y; t = ti
        if ch == "R":
            out[i] = y[1]
            if removal: y = np.array([y[0], y[1] * (V_R - V_SAMP_R) / V_R])   # drug-free replacement
        else:
            out[i] = y[0]
            if removal: vd = vd - V_SAMP_D                                       # concentration unchanged
    return out

def fim(P, k, design, removal=True, acellular=None):
    th = np.log([P, k]); h = 1e-4
    def f(t):
        return observe(math.exp(t[0]), math.exp(t[1]), design, removal)
    base = f(th)
    J = np.column_stack([(f(th + h * e) - f(th - h * e)) / (2 * h) for e in np.eye(2)])
    s2 = (SIG_REL * base) ** 2 + SIG_ABS ** 2
    F = J.T @ (J / s2[:, None])
    if acellular is not None:          # acellular arm: same loss, filter-only P (fixed, known)
        def g(t): return observe(1e-3, math.exp(t[1]), acellular, removal)
        b2 = g(th); J2 = np.column_stack([np.zeros(len(b2)), (g(th + h * np.eye(2)[1]) - g(th - h * np.eye(2)[1])) / (2 * h)])
        F = F + J2.T @ (J2 / ((SIG_REL * b2) ** 2 + SIG_ABS ** 2)[:, None])
    return F

def var_logP(P, design, **kw):
    F = fim(P, K_LOSS, design, **kw)
    try: return float(np.linalg.inv(F)[0, 0])
    except np.linalg.LinAlgError: return float("inf")

def fold95(v): return float(math.exp(1.96 * math.sqrt(v)))   # x/÷ factor of a 95 % interval

STANDARD = [(t * 60.0, "R") for t in (15, 30, 45, 60, 90, 120)]
CANDS = [(t, ch) for t in GRID for ch in ("R", "D")]

def exchange(objective, start, tmax, iters=6):
    cands = [c for c in CANDS if c[0] <= tmax * 60]
    d = list(start); best = objective(d)
    for _ in range(iters):
        improved = False
        for i in range(len(d)):
            for c in cands:
                if c in d: continue
                trial = d[:i] + [c] + d[i + 1:]
                v = objective(trial)
                if v < best - 1e-12: d, best, improved = trial, v, True
        if not improved: break
    return sorted(d), best

def s6():
    res = {}
    # cross-check against S3 (no sample removal, receiver-only standard design, P = 8e-6): S3 profile width 1.35-fold
    v = var_logP(8e-6, STANDARD, removal=False)
    res["crosscheck_S3_fullwidth_fold"] = float(math.exp(2 * 1.96 * math.sqrt(v)))
    start = [(t * 60.0, "R") for t in (15, 30, 60, 90, 105, 120)]
    per = {}
    for name, P in P_CASES.items():
        std = var_logP(P, STANDARD)
        d120, v120 = exchange(lambda d: var_logP(P, d), start, 120)
        d240, v240 = exchange(lambda d: var_logP(P, d), start, 240)
        per[name] = dict(P_cm_s=P, standard_fold=fold95(std), opt120_fold=fold95(v120), opt240_fold=fold95(v240),
                         opt120=[(int(t / 60), c) for t, c in d120], opt240=[(int(t / 60), c) for t, c in d240])
        print("S6", name, round(fold95(std), 3), round(fold95(v120), 3), round(fold95(v240), 3), per[name]["opt120"], per[name]["opt240"])
    # one schedule for the whole panel: minimise mean log-variance across the three compounds (240 min)
    rob = lambda d: float(np.mean([math.log(var_logP(P, d)) for P in P_CASES.values()]))
    drob, _ = exchange(rob, start, 240)
    per_rob = {n: fold95(var_logP(P, drob)) for n, P in P_CASES.items()}
    # what an acellular arm adds to the robust design (6 extra samples: 3 donor + 3 receiver, 30/120/240 min)
    acell = [(t * 60.0, ch) for t in (30, 120, 240) for ch in ("D", "R")]
    per_rob_acell = {n: fold95(1.0 / 1.0 * np.linalg.inv(fim(P, K_LOSS, drob, acellular=acell))[0, 0]) for n, P in P_CASES.items()}
    # same 12 samples spent on the cell insert alone (no acellular arm)
    d12, _ = exchange(rob, drob + [(t * 60.0, "R") for t in (20, 40, 75, 150, 200, 225)], 240, iters=3)
    per_12 = {n: fold95(var_logP(P, d12)) for n, P in P_CASES.items()}
    # rounded, spread schedules a laboratory would actually run (spread keeps a check on the model shape)
    named = {"standard: receiver 15-120 min": STANDARD,
             "receiver 40-240 min": [(t * 60.0, "R") for t in (40, 80, 120, 160, 200, 240)],
             "practical: receiver 60/120/180/240 + donor 120/240": [(t * 60.0, "R") for t in (60, 120, 180, 240)] + [(120 * 60.0, "D"), (240 * 60.0, "D")]}
    practical = {k: {n: fold95(var_logP(P, d)) for n, P in P_CASES.items()} for k, d in named.items()}
    print("S6 practical", practical)
    print("S6 robust", [(int(t / 60), c) for t, c in drob], per_rob, per_rob_acell, per_12)
    OUT["s6"] = dict(cases=per, robust_design=[(int(t / 60), c) for t, c in drob], robust_fold=per_rob, practical=practical,
                     robust_plus_acellular_fold=per_rob_acell, twelve_on_insert_fold=per_12,
                     twelve_on_insert_design=[(int(t / 60), c) for t, c in d12], **res,
                     assumptions=dict(V_D_mL=V_D, V_R_mL=V_R, A_cm2=A, C0_uM=C0, k_loss_per_s=K_LOSS,
                                      noise="5% proportional + 0.01 uM additive", receiver_sample_mL=V_SAMP_R,
                                      donor_sample_mL=V_SAMP_D, samples_per_insert=NS,
                                      note="local Fisher information; P values are order-of-magnitude illustrations, not measured Caco-2 values"))

# ============================================================================ S7 CYP3A induction design
# log(metabolite formation rate) in donor i, arm a, insert j:  mu_i + delta*[a=induced] + b_i*[a=induced] + e_ij
# b_i ~ N(0, tau^2): donor-to-donor difference in induction response;  e_ij ~ N(0, sigma^2): insert + assay error.
TRUE_FOLD = 3.0
SIGMA = 0.25
TAUS = [0.15, 0.35]
TARGET = 1.5          # want the 95 % CI of the mean induction ratio within x/÷1.5

def ci_fold(d, w, tau, sigma=SIGMA):
    if d < 2: return float("inf")
    se = math.sqrt((tau ** 2 + 2 * sigma ** 2 / w) / d)
    return float(math.exp(stats.t.ppf(0.975, d - 1) * se))

def s7():
    tab = {}
    for tau in TAUS:
        rows = {}
        for d in range(2, 11):
            rows[d] = {w: ci_fold(d, w, tau) for w in (1, 2, 3, 4, 6)}
        # cheapest design (inserts = d * w * 3 arms: vehicle, inducer, inhibitor) meeting the target
        best = min(((d * w * 3, d, w) for d in range(2, 21) for w in range(1, 9) if ci_fold(d, w, tau) <= TARGET), default=None)
        # same insert budget concentrated in 2 donors
        two = ci_fold(2, best[1] * best[2] // 2 if best else 6, tau)
        tab[str(tau)] = dict(grid=rows, cheapest=dict(inserts=best[0], donors=best[1], inserts_per_arm_per_donor=best[2]), same_inserts_two_donors_fold=two)
        print("S7 tau", tau, tab[str(tau)]["cheapest"], round(two, 2))
    # Monte Carlo check of one cell of the table
    d, w, tau = 4, 3, 0.35
    reps = 20000; cover = 0; widths = []
    for _ in range(reps):
        b = RNG.normal(0, tau, d)
        ctrl = RNG.normal(0, SIGMA, (d, w)).mean(1); ind = (math.log(TRUE_FOLD) + b[:, None] + RNG.normal(0, SIGMA, (d, w))).mean(1)
        diff = ind - ctrl; m, s = diff.mean(), diff.std(ddof=1) / math.sqrt(d)
        q = stats.t.ppf(0.975, d - 1); lo, hi = m - q * s, m + q * s
        cover += lo <= math.log(TRUE_FOLD) <= hi; widths.append(math.exp(q * s))
    OUT["s7"] = dict(tables=tab, mc_check=dict(d=d, w=w, tau=tau, coverage=cover / reps, median_fold=float(np.median(widths)),
                     analytic_expected_fold=ci_fold(d, w, tau)),
                     assumptions=dict(true_fold=TRUE_FOLD, sigma_insert_log=SIGMA, tau_donor_log=TAUS, target_fold=TARGET,
                                      arms="vehicle, inducer (e.g. rifampicin), inhibitor (e.g. ketoconazole)",
                                      note="variance components are illustrative; estimate them in the pilot"))
    print("S7 mc", OUT["s7"]["mc_check"])

# ============================================================================ S8 M0 campaign arithmetic
def s8(s2_attempts):
    compounds = 4                                  # caffeine, atenolol, cimetidine, propranolol
    acellular = compounds * 2 * 3                  # 2 configurations (insert, perfused path) x 3 replicates
    static_dev = compounds * 3 * 3                 # 3 culture batches x 3 inserts
    flow_dev = compounds * 3 * 3
    samples_per_unit = NS + 2                      # S6 schedule + donor t0 + terminal donor/mass-balance
    out = {}
    for icc, attempts in s2_attempts.items():
        units = acellular + static_dev + flow_dev + attempts
        cell_units = static_dev + flow_dev + attempts
        lcms = units * samples_per_unit
        lcms_qc = int(math.ceil(lcms * 1.25))      # + calibration/QC/repeat allowance 25 %
        plates = int(math.ceil((static_dev + attempts) * 1.25 / 12))   # 12-well insert plates, 25 % TEER/QC spares
        # calendar: one operator seeds 2 plates/week; each needs 21 days to differentiate; chips run in batches of 4/week
        weeks_static = 3 + plates / 2
        weeks_chip = 3 + (flow_dev * 1.25) / 4
        out[icc] = dict(units=units, cell_units=cell_units, lcms_samples=lcms, lcms_with_qc=lcms_qc, insert_plates=plates,
                        weeks_static_min=round(weeks_static, 1), weeks_flow_min=round(weeks_chip, 1))
        print("S8", icc, out[icc])
    OUT["s8"] = dict(by_icc=out, assumptions=dict(compounds=compounds, acellular_units=acellular, static_dev_inserts=static_dev,
                     flow_dev_units=flow_dev, samples_per_unit=samples_per_unit, qc_allowance=0.25, plates_per_week=2,
                     differentiation_days=21, chips_per_week=4,
                     note="minimum culture-limited calendar; excludes analytical method development, failures and holidays"))

# ============================================================================ S9 horizon Monte Carlo
# Each task: (min, mode, max) months, triangular; p_fail at its gate -> rework of 0.3-0.8 x a fresh draw, then retry (max 3 tries).
# Scenario A: current situation (one person, no own wet lab; bench access via a collaborator or CRO; self-funded).
# Scenario B: funded team (4-6 FTE, BSL-2 lab, LC-MS/MS access, ~2-3 years of runway).
T = {
 #  name           deps                      A (min,mode,max)   B (min,mode,max)   p_fail
 "access":   ([],                         (3, 9, 24),        (1, 3, 6),        0.0),   # lab bench, cells, biosafety approval
 "analytic": (["access"],                 (2, 5, 10),        (2, 3, 6),        0.2),   # LC-MS/MS method for 4-compound panel
 "commission":(["analytic"],              (3, 6, 12),        (2, 4, 8),        0.3),   # acellular recovery + static Caco-2
 "proto":    (["access"],                 (6, 12, 24),       (4, 8, 14),       0.25),  # perfused cartridge + controller + sensors
 "M0":       (["commission", "proto"],    (3, 6, 12),        (2, 4, 7),        0.35),  # sealed-prediction confirmation
 "organoid": (["commission"],             (4, 9, 18),        (3, 6, 12),       0.3),   # duodenal organoid monolayers with CYP3A
 "M1":       (["organoid", "M0"],         (4, 8, 15),        (3, 5, 9),        0.4),
 "funding":  (["M0"],                     (6, 15, 36),       (0, 0, 0.01),     0.0),   # seed round / grant after M0 (A only)
 "beta":     (["M0", "funding"],          (8, 14, 24),       (6, 10, 16),      0.3),   # research beta + second-site transfer
 "product":  (["beta"],                   (12, 24, 36),      (10, 18, 30),     0.2),   # IEC 61010-1, QMS, supply, service
 "M2":       (["M1", "beta"],             (10, 18, 36),      (8, 14, 24),      0.5),   # chip-to-human, one organ (gut Fg or liver CL)
 "M3":       (["M2"],                     (12, 24, 48),      (10, 18, 36),     0.5),   # coupled gut-liver first-pass
 "field":    ([],                         (24, 54, 108),     (24, 54, 108),    0.0),   # external: virtual-cell models useful in chip context
 "M4":       (["M1", "field"],            (9, 18, 36),       (6, 12, 24),      0.4),
 "M5":       (["M3", "M4"],               (18, 36, 60),      (12, 24, 48),     0.4),   # donor panel -> virtual population
 # first regulatory qualification of one context of use; anchored on BQP stage medians (6 + 31 + 14 months to an
 # accepted qualification plan) and on Emulate (LOI accepted 24 Sep 2024 -> full package Sep 2026 -> decision pending)
 "qual1":    (["M2"],                     (30, 54, 96),      (24, 42, 84),     0.3),
 "M6":       (["M5", "qual1"],            (24, 48, 84),      (18, 36, 72),     0.4),   # portfolio: >=2 further qualified contexts
}
REPORT = ["M0", "M1", "product", "M2", "qual1", "M3", "M4", "M5", "M6"]

def tri(rng, a, m, b, n): return rng.triangular(a, m, b, n) if b > a else np.full(n, a)

def s9(n=40000):
    res = {}
    order = list(T)  # dependency order as written
    # C = B plus a faster field: qualification, external model readiness and the twin steps 40 % shorter,
    # and their gate-failure probabilities 30 % lower (e.g. ICH M15, ISTAND and NAM policy maturing as hoped).
    FAST = {"qual1", "field", "M4", "M5", "M6", "M3", "M2"}
    for sc, idx in (("A", 1), ("B", 2), ("C", 2)):
        rng = np.random.default_rng(91 + idx + (sc == "C"))
        fin = {}; drawn = {}
        for name in order:
            deps, a, b, p = T[name]
            lo, mo, hi = (a if idx == 1 else b)
            if sc == "C" and name in FAST: lo, mo, hi, p = 0.6 * lo, 0.6 * mo, 0.6 * hi, 0.7 * p
            start = np.max(np.vstack([fin[d] for d in deps]), axis=0) if deps else np.zeros(n)
            dur = tri(rng, lo, mo, hi, n)
            for _ in range(2):                                # up to two retries after a failed gate
                fail = rng.random(n) < p
                dur = dur + fail * (rng.uniform(0.3, 0.8, n) * tri(rng, lo, mo, hi, n))
                p = p * 0.6                                   # retries are better informed
            drawn[name] = dur
            fin[name] = start + dur
        q = lambda x: [float(np.percentile(x, v)) for v in (10, 50, 90)]
        res[sc] = {m: q(fin[m]) for m in REPORT}
        # what drives the end goal (M6) and the product date: rank correlation of each task's duration
        drv = {}
        for target in ("product", "M6"):
            rho = {k: float(stats.spearmanr(drawn[k], fin[target])[0]) for k in order if np.ptp(drawn[k]) > 0}
            drv[target] = dict(sorted(rho.items(), key=lambda kv: -kv[1])[:5])
        res[sc + "_drivers"] = drv
        res[sc + "_by_year"] = {m: {str(y): float(np.mean(fin[m] <= (y - 2026.83) * 12)) for y in (2028, 2030, 2032, 2035, 2040)} for m in ("M0", "product", "qual1", "M6")}
        print("S9", sc, {m: [round(v / 12, 1) for v in res[sc][m]] for m in REPORT})
        print("S9 drivers", sc, {k: {a: round(b, 2) for a, b in v.items()} for k, v in drv.items()})
        print("S9 by year", sc, res[sc + "_by_year"])
    OUT["s9"] = dict(results_months=res, start="November 2026", tasks={k: dict(deps=v[0], A=v[1], B=v[2], p_fail=v[3]) for k, v in T.items()},
                     anchors=dict(bqp_median_months=dict(loi_review=6, qp_development=31, qp_review=14, source="Friends of Cancer Research, 9 Jan 2026; 8 of 61 accepted projects fully qualified by Jul 2025"),
                                  emulate=dict(loi_accepted="2024-09-24", full_package_submitted="2026-09", decision="pending on 30 Oct 2026")),
                     note="Durations and failure probabilities are subjective planning inputs, not data. Use the ordering and the drivers, not the exact dates.")

if __name__ == "__main__":
    s6(); s7()
    prev = json.load(open("studies_results.json"))["s2"]
    att = prev.get("attempts_for_80pct_with_20pct_attrition")
    if att is None:
        att = {"icc0.0": 33, "icc0.1": 48, "icc0.3": 60}
    s8(att); s9()
    json.dump(OUT, open("studies30_results.json", "w"), indent=1, default=float)
    print("wrote studies30_results.json")

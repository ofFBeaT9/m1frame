"""TRITONE in-silico design studies (29 Oct 2026). numpy + scipy only. Run: python3 studies.py
Writes insilico/studies_results.json. Every number quoted in the guide's section 18 comes from it.

S2  Confirmation size by simulation: exact t-based lower bound, attrition, and preparation-batch
    clustering, versus the guide's normal-approximation illustration (25 pairs / 32 attempts).
S3  Identifiability: can receiver-only data separate barrier permeability from loss to device
    material? Profile likelihood with and without an acellular calibration arm.
S4  Value of measuring each handoff: oral bioavailability F = Fa·Fg·Fh (Qgut + well-stirred
    liver models) for two illustrative CYP3A-substrate archetypes; which measured input shrinks
    the 90% prediction interval most.
"""
import json, math
import numpy as np
from scipy import stats, optimize
from scipy.integrate import solve_ivp

RNG = np.random.default_rng(29102026)
OUT = {}

# ============================================================================ S2 power
def power_sim(n_pairs, icc, m=4, mu=0.75, margin=0.25, sd=1.0, attrition=0.0, reps=20000, naive=False):
    """Paired differences D = mu + batch + noise (total SD = sd). Units come in preparation
    batches of m. Valid analysis: one-sided 95% t lower bound on batch means > margin.
    naive=True analyses units as independent (ignores batches)."""
    k = math.ceil(n_pairs / m)
    sb, se = sd * math.sqrt(icc), sd * math.sqrt(1 - icc)
    wins = 0
    for _ in range(reps):
        b = RNG.normal(0, sb, k)
        D = mu + np.repeat(b, m)[:n_pairs] + RNG.normal(0, se, n_pairs)
        bid = np.repeat(np.arange(k), m)[:n_pairs]
        if attrition:
            keep = RNG.random(n_pairs) > attrition
            D, bid = D[keep], bid[keep]
        if naive or icc == 0:
            x = D
        else:
            x = np.array([D[bid == j].mean() for j in np.unique(bid)])
        if len(x) < 3:
            continue
        lb = x.mean() - stats.t.ppf(0.95, len(x) - 1) * x.std(ddof=1) / math.sqrt(len(x))
        wins += lb > margin
    return wins / reps

def s2():
    z = stats.norm.ppf
    n_normal = ((z(0.95) + z(0.80)) * 1.0 / 0.5) ** 2
    grid = list(range(8, 81, 4))
    curves = {}
    for icc in (0.0, 0.1, 0.3):
        curves[str(icc)] = [[n, power_sim(n, icc, reps=6000)] for n in grid]
    def n_for(icc, target=0.8, attr=0.0):
        for n in range(8, 200, 1 if icc == 0 else 4):
            if power_sim(n, icc, attrition=attr, reps=8000) >= target:
                return n
        return None
    need = {f"icc{icc}": n_for(icc) for icc in (0.0, 0.1, 0.3)}
    need_attr = {f"icc{icc}": n_for(icc, attr=0.2) for icc in (0.0, 0.1, 0.3)}
    # type-I error at the margin (true benefit = margin) for valid vs naive analysis, ICC 0.3, n 32
    t1_valid = power_sim(32, 0.3, mu=0.25, reps=20000)
    t1_naive = power_sim(32, 0.3, mu=0.25, reps=20000, naive=True)
    OUT["s2"] = dict(normal_approx_pairs=n_normal, normal_approx_ceil=math.ceil(n_normal), curves=curves,
                     pairs_for_80pct=need, attempts_for_80pct_with_20pct_attrition=need_attr,
                     type1_at_margin_icc03_n32=dict(valid_batch_means=t1_valid, naive_independent=t1_naive),
                     assumptions="paired differences SD 1 nmol (total), true benefit 0.75 nmol, margin 0.25 nmol, one-sided 95% t lower bound, preparation batches of 4 units, attrition at random")
    print("S2", need, need_attr, round(t1_valid, 3), round(t1_naive, 3))

# ============================================================================ S3 identifiability
# Two-compartment Transwell-like model with first-order loss to device material in both chambers.
V_D, V_R, A = 0.5, 1.5, 1.12          # mL, mL, cm² (a 12-well insert geometry, illustrative)
C0 = 10.0                             # µM donor
T_OBS = np.array([15, 30, 45, 60, 90, 120]) * 60.0   # s
P_TRUE, K_TRUE = 8e-6, 4e-5           # cm/s permeability, 1/s loss (≈ 25% of drug lost over 2 h if no transport)
SIG_REL, SIG_ABS = 0.05, 0.01         # 5% proportional + 0.01 µM additive assay error

def model(P, k, t_obs, cells=True, P_filter=1e-3):
    Peff = P if cells else P_filter   # acellular arm: coated filter only (much faster)
    def f(t, y):
        cd, cr = y
        flux = Peff * A * (cd - cr)                 # nmol/s with µM·mL units → nmol
        return [(-flux) / V_D - k * cd, (flux) / V_R - k * cr]
    sol = solve_ivp(f, (0, t_obs[-1]), [C0, 0.0], t_eval=t_obs, rtol=1e-10, atol=1e-12)
    return sol.y

def simulate(design, seed):
    rng = np.random.default_rng(seed)
    data = {}
    cd, cr = model(P_TRUE, K_TRUE, T_OBS)
    noise = lambda c: c + rng.normal(0, 1, c.shape) * np.sqrt((SIG_REL * c) ** 2 + SIG_ABS ** 2)
    data["cr"] = noise(cr)
    if design in ("receiver+donor", "with acellular arm"):
        data["cd_end"] = noise(cd[-1:])
    if design == "with acellular arm":
        cda, cra = model(P_TRUE, K_TRUE, T_OBS, cells=False)
        data["acell_d"] = noise(cda); data["acell_r"] = noise(cra)
    return data

def nll(theta, data):
    P, k = np.exp(theta)
    cd, cr = model(P, k, T_OBS)
    def term(obs, pred):
        s2 = (SIG_REL * np.abs(pred)) ** 2 + SIG_ABS ** 2
        return 0.5 * np.sum((obs - pred) ** 2 / s2 + np.log(s2))
    v = term(data["cr"], cr)
    if "cd_end" in data: v += term(data["cd_end"], cd[-1:])
    if "acell_d" in data:
        cda, cra = model(P, k, T_OBS, cells=False)
        v += term(data["acell_d"], cda) + term(data["acell_r"], cra)
    return v

def profile_P(data, grid):
    prof = []
    for lp in grid:
        r = optimize.minimize_scalar(lambda lk: nll([lp, lk], data), bounds=(math.log(1e-7), math.log(1e-3)), method="bounded", options=dict(xatol=1e-4))
        prof.append(r.fun)
    prof = np.array(prof); return prof - prof.min()

def s3():
    grid = np.log(P_TRUE) + np.linspace(-1.2, 1.2, 49)
    designs = ["receiver only", "receiver+donor", "with acellular arm"]
    res = {}
    for d in designs:
        widths, biasP_noloss, profiles = [], [], None
        for rep in range(12):
            data = simulate(d, 1000 + rep)
            pr = profile_P(data, grid)
            inside = grid[pr < 1.92]                 # 95% profile-likelihood interval (chi2_1/2)
            widths.append(float(np.exp(inside.max() - inside.min())) if len(inside) else float("nan"))
            if rep == 0: profiles = pr.tolist()
            # misspecified fit that ignores loss (k fixed ~0)
            r = optimize.minimize_scalar(lambda lp: nll([lp, math.log(1e-9)], data), bounds=(math.log(1e-7), math.log(1e-3)), method="bounded")
            biasP_noloss.append(float(math.exp(r.x) / P_TRUE - 1))
        res[d] = dict(ci95_fold_width_median=float(np.median(widths)), ci95_fold_width_all=widths,
                      bias_if_loss_ignored_median=float(np.median(biasP_noloss)), profile_rep0=profiles)
        print("S3", d, round(np.median(widths), 2), round(np.median(biasP_noloss), 3))
    OUT["s3"] = dict(grid_log_fold=(grid - math.log(P_TRUE)).tolist(), designs=res,
                     truth=dict(P_cm_s=P_TRUE, k_loss_per_s=K_TRUE), noise=dict(rel=SIG_REL, abs_uM=SIG_ABS),
                     assumptions="first-order loss to device material in both chambers; acellular arm = coated filter with P_filter 1e-3 cm/s; 12 simulated replicate experiments per design")

# ============================================================================ S4 value of information
QH, QVILLI = 90.0, 18.0     # L/h hepatic blood flow, villous blood flow (Qgut model)
ARCHETYPES = {
    # illustrative CYP3A substrates; values chosen to span low and high hepatic extraction
    "high-extraction CYP3A substrate": dict(Fa=0.95, fu=0.03, BP=0.7, CLint_h=4000.0, CLint_g=600.0, CLperm=30.0),
    "low-extraction CYP3A substrate":  dict(Fa=0.95, fu=0.10, BP=1.0, CLint_h=150.0,  CLint_g=40.0,  CLperm=30.0),
}
# Uncertainty as geometric SD (×/÷): "predicted" = from structure/literature scaling; "measured" = in a qualified chip assay.
GSD_PRED = dict(Fa=1.10, fu=2.0, BP=1.25, CLint_h=3.0, CLint_g=3.0, CLperm=2.5, QH=1.2)
GSD_MEAS = dict(Fa=1.05, fu=1.25, BP=1.10, CLint_h=1.5, CLint_g=1.5, CLperm=1.4, QH=1.2)
HANDOFF = dict(fu="unbound fraction (binding assay)", BP="blood:plasma ratio", CLint_h="hepatic intrinsic clearance (liver chip)",
               CLint_g="gut-wall intrinsic clearance (gut chip)", CLperm="enterocyte permeability clearance (barrier chip)", Fa="fraction absorbed")

def F_of(p):
    fu_b = p["fu"] / p["BP"]
    Fh = p["QH"] / (p["QH"] + fu_b * p["CLint_h"])
    Qgut = QVILLI * p["CLperm"] / (QVILLI + p["CLperm"])
    Fg = Qgut / (Qgut + p["fu"] * p["CLint_g"])
    return p["Fa"] * Fg * Fh, Fg, Fh

def sample(base, gsd, n):
    out = {k: base[k] * np.exp(RNG.normal(0, math.log(gsd[k]), n)) for k in base}
    out["Fa"] = np.minimum(out["Fa"], 1.0)
    return out

def s4():
    n = 200000
    res = {}
    for name, base0 in ARCHETYPES.items():
        base = dict(base0, QH=QH)
        p = sample(base, GSD_PRED, n)
        F, Fg, Fh = F_of(p)
        lF = np.log(F); var0 = lF.var()
        fold = lambda v: float(math.exp(stats.norm.ppf(0.95) * math.sqrt(v)))
        Fpt, Fg0, Fh0 = F_of({k: np.array(v) for k, v in base.items()})
        rows = []
        for k in HANDOFF:
            g = dict(GSD_PRED); g[k] = GSD_MEAS[k]
            pk = sample(base, g, n); v = np.log(F_of(pk)[0]).var()
            rows.append(dict(input=k, label=HANDOFF[k], var_share_removed=float((var0 - v) / var0), fold90=fold(v)))
        g_all = {k: GSD_MEAS[k] for k in GSD_PRED}
        v_all = np.log(F_of(sample(base, g_all, n))[0]).var()
        rows.sort(key=lambda r: -r["var_share_removed"])
        res[name] = dict(F_point=float(Fpt), Fg_point=float(Fg0), Fh_point=float(Fh0), fold90_predicted=fold(var0),
                         fold90_all_measured=fold(v_all), median_F=float(np.median(F)), by_input=rows)
        print("S4", name, round(float(Fpt), 3), round(float(Fg0), 3), round(float(Fh0), 3), fold(var0), fold(v_all), [(r['input'], round(r['var_share_removed'], 2)) for r in rows])
    OUT["s4"] = dict(models="F = Fa·Fg·Fh; Fg = Qgut/(Qgut + fu·CLint,g), Qgut = Qvilli·CLperm/(Qvilli + CLperm); Fh = Qh/(Qh + (fu/BP)·CLint,h)",
                     QH=QH, QVILLI=QVILLI, gsd_predicted=GSD_PRED, gsd_measured=GSD_MEAS, archetypes=res,
                     assumptions="illustrative archetypes and uncertainty levels; independent log-normal inputs; 200,000 Monte Carlo draws")

if __name__ == "__main__":
    s2(); s3(); s4()
    json.dump(OUT, open(__file__.replace("studies.py", "studies_results.json"), "w"), indent=1)
    print("done")

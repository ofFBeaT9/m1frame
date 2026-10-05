"""W5 in-silico study: can a low-precision (analog RRAM-like or trit-sliced) inner solver plus digital
iterative refinement carry the implicit linear solves inside TRITONE-type models?

Two workloads, both stiff:
  A. A whole-body PBPK model (15 states) for an ILLUSTRATIVE oral CYP3A substrate with saturable
     (Michaelis-Menten) gut-wall and hepatic metabolism, integrated by backward Euler + Newton.
     Physiology: rounded reference-adult values (70 kg); drug parameters are illustrative, not a
     validated drug model. The point is the numerical workload, not a PK prediction.
  B. A 2-D advection-diffusion model of a two-channel barrier chip (donor channel / membrane /
     receiver channel), implicit Euler, n = 1,600 unknowns, sparse.

Inner solver emulation (idealised analog inversion, after Zuo et al. 2025): the Jacobi-scaled
iteration matrix M' = S M S is quantised to a few levels, the quantised system is solved exactly
(optionally with multiplicative analog noise), and the residual is recomputed in float64.
Refinement stops at relative residual 1e-12 or after 200 sweeps.

Output: insilico/w5_results.json (all numbers quoted in the guide come from this file).
Standard library + numpy + scipy only.  Run: python3 w5_solver.py
"""
import json, math, time
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla

RNG = np.random.default_rng(20261029)
TOL, MAXIT = 1e-12, 200

# ----------------------------------------------------------------------------- quantisers
def levels_bits(b):        # b-bit cell magnitude, sign by differential pair: 2^b - 1 levels per sign
    return 2 ** b - 1
def levels_trits(K):       # K balanced-ternary planes: (3^K - 1)/2 levels per sign
    return (3 ** K - 1) // 2

def quantise(Mp, L):
    """Uniform symmetric quantisation of a matrix to L levels per sign (per-matrix max scale)."""
    if sp.issparse(Mp):
        Mp = Mp.tocsr(copy=True)
        s = np.abs(Mp.data).max()
        Mp.data = np.round(Mp.data / s * L) / L * s
        Mp.eliminate_zeros()
        return Mp
    s = np.abs(Mp).max()
    return np.round(Mp / s * L) / L * s

class Inner:
    """Approximate solver for M x = r using a quantised, Jacobi-scaled copy of M."""
    def __init__(self, M, L, noise=0.0):
        d = np.abs(M.diagonal())
        self.S = 1.0 / np.sqrt(d)
        Sd = sp.diags(self.S) if sp.issparse(M) else np.diag(self.S)
        Mp = Sd @ M @ Sd
        self.Mq = quantise(Mp, L)
        self.noise = noise
        if sp.issparse(self.Mq):
            self.lu = spla.splu(self.Mq.tocsc())
            self.solve = self.lu.solve
        else:
            import scipy.linalg as sla
            self.lu = sla.lu_factor(self.Mq)
            self.solve = lambda v: sla.lu_solve(self.lu, v)
        # contraction factor of refinement (spectral radius of I - S Mq^-1 S M), dense only
        self.rho = None
    def __call__(self, r):
        z = self.solve(self.S * r)
        if self.noise:
            z = z * (1 + self.noise * RNG.standard_normal(z.shape))
        return self.S * z

def refine(M, b, inner, x0=None):
    x = np.zeros_like(b) if x0 is None else x0.copy()
    nb = np.linalg.norm(b) or 1.0
    for it in range(1, MAXIT + 1):
        r = b - M @ x
        if np.linalg.norm(r) / nb < TOL:
            return x, it - 1, True
        x = x + inner(r)
    r = b - M @ x
    return x, MAXIT, np.linalg.norm(r) / nb < TOL

def rho_of(M, inner):
    n = M.shape[0]
    Md = M.toarray() if sp.issparse(M) else M
    E = np.eye(n) - np.column_stack([inner.S * inner.solve(inner.S * Md[:, j]) for j in range(n)])
    return float(np.max(np.abs(np.linalg.eigvals(E))))

# ----------------------------------------------------------------------------- A. PBPK
# Rounded reference-adult physiology (70 kg). Flows L/h, volumes L.
QCO = 390.0
TIS = {  # name: (volume L, fraction of cardiac output, Kp tissue:plasma [illustrative])
    "brain": (1.45, 0.12, 2.0), "heart": (0.33, 0.04, 2.0), "kidney": (0.31, 0.19, 2.0),
    "muscle": (29.0, 0.17, 1.5), "adipose": (14.5, 0.05, 8.0), "skin": (3.3, 0.05, 2.0),
    "bone": (10.5, 0.05, 1.5), "rest": (3.0, 0.0, 2.0),   # 'rest' takes the remaining flow
}
QGUT, QHA = 0.15 * QCO, 0.065 * QCO
TIS["rest"] = (3.0, 1 - sum(v[1] for k, v in TIS.items() if k != "rest") - 0.15 - 0.065, 2.0)
V_ART, V_VEN, V_LUNG, V_GUT, V_ENT, V_LIV = 1.7, 3.4, 0.5, 1.2, 0.3, 1.8
KP_LUNG, KP_GUT, KP_LIV = 1.5, 2.0, 3.0
BP, FU = 0.66, 0.03
KA = 2.0                      # 1/h absorption from lumen to enterocytes
Q_ENT = 18.0                  # L/h villous blood flow through the enterocyte compartment
VMAX_G, KM_G = 30.0, 2.5      # µmol/h, µM unbound (illustrative saturable gut CYP3A)
VMAX_H, KM_H = 600.0, 2.5     # µmol/h, µM unbound (illustrative hepatic CYP3A)
DOSE = 23.0                   # µmol oral (≈7.5 mg of a 326 g/mol drug)
NAMES = ["lumen", "ent", "gut", "liver", "lung", "art", "ven"] + list(TIS)

def pbpk_rhs(y):
    a = dict(zip(NAMES, y))
    c_art, c_ven = a["art"] / V_ART, a["ven"] / V_VEN
    c_lung = a["lung"] / V_LUNG
    cout = lambda amt, V, Kp: amt / V / Kp * BP      # blood concentration leaving a tissue
    d = dict.fromkeys(NAMES, 0.0)
    # gut lumen -> enterocyte (gut wall) with saturable metabolism -> portal
    absorb = KA * a["lumen"]
    d["lumen"] = -absorb
    c_ent_u = a["ent"] / V_ENT * FU / BP
    met_g = VMAX_G * c_ent_u / (KM_G + c_ent_u)
    ent_out = Q_ENT * a["ent"] / V_ENT                 # enterocytes drain to portal blood (well-stirred)
    d["ent"] = absorb - met_g - ent_out
    d["gut"] = QGUT * (c_art - cout(a["gut"], V_GUT, KP_GUT))
    # liver: hepatic artery + gut venous outflow + enterocyte outflow; saturable metabolism
    c_liv_out = cout(a["liver"], V_LIV, KP_LIV)
    c_liv_u = a["liver"] / V_LIV / KP_LIV * FU
    met_h = VMAX_H * c_liv_u / (KM_H + c_liv_u)
    d["liver"] = QHA * c_art + QGUT * cout(a["gut"], V_GUT, KP_GUT) + ent_out - (QHA + QGUT) * c_liv_out - met_h
    ven_in = (QHA + QGUT) * c_liv_out
    for k, (V, f, Kp) in TIS.items():
        q = f * QCO
        d[k] = q * (c_art - cout(a[k], V, Kp))
        ven_in += q * cout(a[k], V, Kp)
    d["ven"] = ven_in - QCO * c_ven
    d["lung"] = QCO * (c_ven - cout(a["lung"], V_LUNG, KP_LUNG))
    d["art"] = QCO * (cout(a["lung"], V_LUNG, KP_LUNG) - c_art)
    return np.array([d[k] for k in NAMES]), met_g, met_h

def jac(f, y, eps=1e-7):
    f0 = f(y)[0]
    J = np.empty((len(y), len(y)))
    for j in range(len(y)):
        yp = y.copy(); h = eps * max(1.0, abs(y[j])); yp[j] += h
        J[:, j] = (f(yp)[0] - f0) / h
    return J

def run_pbpk(h, T, inner_spec=None, noise=0.0):
    y = np.zeros(len(NAMES)); y[0] = DOSE
    n_steps = int(round(T / h))
    cp, iters, solves, fails, newton = [0.0], [], 0, 0, 0
    for s in range(n_steps):
        yn = y.copy()
        for k in range(20):                         # Newton on G(yn) = yn - y - h f(yn) = 0
            fn = pbpk_rhs(yn)[0]
            G = yn - y - h * fn
            if np.linalg.norm(G) < 1e-11 * max(1.0, np.linalg.norm(yn)):
                break
            M = np.eye(len(y)) - h * jac(pbpk_rhs, yn)
            if inner_spec is None:
                dy = np.linalg.solve(M, -G); it, ok = 1, True
            else:
                inner = Inner(M, inner_spec, noise)
                dy, it, ok = refine(M, -G, inner)
            solves += 1; iters.append(it); fails += (not ok); newton += 1
            yn = yn + dy
        y = yn
        cp.append(y[NAMES.index("ven")] / V_VEN / BP)
    t = np.arange(n_steps + 1) * h
    return t, np.array(cp), dict(solves=solves, iters=iters, fails=fails)

def pbpk_study():
    h, T = 0.02, 24.0
    t, ref, st = run_pbpk(h, T)
    auc_ref = np.trapezoid(ref, t); cmax_ref = ref.max()
    # stiffness of the linearised system at t = 0.5 h
    y = np.zeros(len(NAMES)); y[0] = DOSE
    J0 = jac(pbpk_rhs, y)
    ev = np.linalg.eigvals(J0); ev = ev[np.abs(ev) > 1e-9]
    M0 = np.eye(len(NAMES)) - h * J0
    schemes = [("ternary, 1 trit plane", levels_trits(1)), ("2 trit planes", levels_trits(2)), ("3 trit planes", levels_trits(3)),
               ("2-bit cells", levels_bits(2)), ("3-bit cells (Zuo et al.)", levels_bits(3)), ("4-bit cells", levels_bits(4)), ("6-bit cells", levels_bits(6))]
    out = []
    for name, L in schemes:
        for noise in (0.0, 0.01):
            tt, cp, s = run_pbpk(h, T, L, noise)
            it = np.array(s["iters"])
            inner0 = Inner(M0, L, 0.0)
            out.append(dict(scheme=name, levels_per_sign=L, noise=noise, rho=rho_of(M0, inner0),
                            mean_iters=float(it.mean()), max_iters=int(it.max()), fails=s["fails"], solves=s["solves"],
                            auc_rel_err=float(abs(np.trapezoid(cp, tt) - auc_ref) / auc_ref),
                            cmax_rel_err=float(abs(cp.max() - cmax_ref) / cmax_ref)))
            print(f"PBPK {name:28s} noise {noise:4.2f}  rho {out[-1]['rho']:.3f}  iters {it.mean():5.1f} (max {it.max():3d})  fails {s['fails']}  AUC err {out[-1]['auc_rel_err']:.1e}")
    # down-sampled reference curve for plotting
    curve = [[float(a), float(b)] for a, b in zip(t[::25], ref[::25])]
    return dict(n=len(NAMES), h_hours=h, T_hours=T, solves_per_simulated_day=st["solves"],
                stiffness_ratio=float(np.abs(ev).max() / np.abs(ev).min()), fastest_tau_s=float(3600 / np.abs(ev).max()),
                slowest_tau_h=float(1 / np.abs(ev).min()), auc_ref=float(auc_ref), cmax_ref=float(cmax_ref),
                tmax_ref=float(t[ref.argmax()]), schemes=out, curve=curve)

# ----------------------------------------------------------------------------- B. barrier chip PDE
def chip_matrix(nx=80, ny=20, h=1.0):
    """Implicit-Euler matrix for 2-D advection-diffusion in donor (top) and receiver (bottom)
    channels separated by a 1-cell barrier row with low diffusivity. Units: mm, s."""
    Lx, Ly = 10.0, 1.0                       # mm channel length, total height
    dx, dy = Lx / nx, Ly / ny
    D_med, D_bar = 6e-4, 6e-6                # mm^2/s (≈6e-10 m^2/s small molecule; barrier 100× lower)
    u = 0.2                                  # mm/s mean flow in both channels
    bar = ny // 2
    N = nx * ny
    idx = lambda i, j: j * nx + i
    rows, cols, vals = [], [], []
    for j in range(ny):
        Dj = D_bar if j == bar else D_med
        uj = 0.0 if j == bar else u
        for i in range(nx):
            p = idx(i, j); diag = 0.0
            for (ii, jj, dd) in ((i - 1, j, dx), (i + 1, j, dx), (i, j - 1, dy), (i, j + 1, dy)):
                if 0 <= ii < nx and 0 <= jj < ny:
                    Dn = D_bar if jj == bar else D_med
                    Df = 2 * Dj * Dn / (Dj + Dn)      # harmonic mean at the face
                    c = Df / dd ** 2
                    rows.append(p); cols.append(idx(ii, jj)); vals.append(-h * c); diag += h * c
            if uj and i > 0:                           # first-order upwind advection (+x)
                rows.append(p); cols.append(idx(i - 1, j)); vals.append(-h * uj / dx); diag += h * uj / dx
            elif uj and i == 0:
                diag += h * uj / dx                    # inflow boundary (value on rhs)
            rows.append(p); cols.append(p); vals.append(1.0 + diag)
    return sp.csr_matrix((vals, (rows, cols)), shape=(N, N))

def chip_study():
    res = []
    for (nx, ny) in ((40, 10), (80, 20), (160, 40)):
        M = chip_matrix(nx, ny)
        b = RNG.random(M.shape[0])
        x_ref = spla.spsolve(M.tocsc(), b)
        cond = None
        if M.shape[0] <= 1600:
            sv = np.linalg.svd(M.toarray(), compute_uv=False); cond = float(sv[0] / sv[-1])
        for name, L in (("1 trit plane", levels_trits(1)), ("2 trit planes", levels_trits(2)), ("3-bit cells", levels_bits(3)), ("4-bit cells", levels_bits(4))):
            inner = Inner(M, L)
            x, it, ok = refine(M, b, inner)
            res.append(dict(n=M.shape[0], grid=f"{nx}x{ny}", nnz=int(M.nnz), cond=cond, scheme=name, iters=it, converged=bool(ok),
                            err=float(np.linalg.norm(x - x_ref) / np.linalg.norm(x_ref))))
            print(f"chip n={M.shape[0]:5d} {name:14s} iters {it:3d} ok {ok} err {res[-1]['err']:.1e}")
    return res

# ----------------------------------------------------------------------------- CPU cost of the reference
def cpu_timing():
    import scipy.linalg as sla
    out = {}
    for n in (17, 128, 1024):
        A = RNG.random((n, n)) + n * np.eye(n); b = RNG.random(n)
        reps = 2000 if n == 17 else (200 if n == 128 else 5)
        t0 = time.perf_counter()
        for _ in range(reps): sla.lu_solve(sla.lu_factor(A), b)
        out[str(n)] = (time.perf_counter() - t0) / reps * 1e6
    return out   # microseconds per factor+solve on this sandbox CPU (single process)

if __name__ == "__main__":
    t0 = time.time()
    R = dict(pbpk=pbpk_study(), chip=chip_study(), cpu_us_per_dense_solve=cpu_timing(),
             settings=dict(tol=TOL, maxit=MAXIT, seed=20261029))
    R["runtime_s"] = time.time() - t0
    json.dump(R, open(__file__.replace("w5_solver.py", "w5_results.json"), "w"), indent=1)
    print("stiffness ratio", R["pbpk"]["stiffness_ratio"], "solves/day", R["pbpk"]["solves_per_simulated_day"], "cpu us", R["cpu_us_per_dense_solve"])

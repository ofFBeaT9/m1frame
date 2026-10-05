"""Recompute every worked number in the TRITONE guide and its figures.
Run: python3 verify_numbers.py  -> prints a table and writes verify_numbers.json.
Each row: claim as printed, recomputed value, PASS/FAIL. Standard library only."""
import json, math
from statistics import NormalDist

rows = []
def check(section, claim, printed, value, tol, fmt="{:.6g}"):
    ok = abs(value - printed) <= tol
    rows.append({"section": section, "claim": claim, "printed": printed, "recomputed": float(fmt.format(value)), "pass": ok})

# --- Section 6: closed two-compartment transport (synthetic) ---
V_D = V_R = 1e-6           # m^3 (1 mL)
A = 1e-4                   # m^2 (1 cm^2)
P = 1e-6                   # m/s
C0 = 10e-3                 # mol/m^3 (10 µM)
t = 3600.0                 # s
k = A * P * (1 / V_D + 1 / V_R)
C_eq = V_D * C0 / (V_D + V_R)
C_R = C_eq * (1 - math.exp(-k * t)); C_D = C_eq + (C0 - C_eq) * math.exp(-k * t)
n_R = C_R * V_R * 1e9; n_D = C_D * V_D * 1e9   # nmol
check("6", "receiver amount at 1 h (nmol)", 2.56624, n_R, 5e-6)
check("6", "donor amount at 1 h (nmol)", 7.43376, n_D, 5e-6)
check("6", "total amount (nmol)", 10.0, n_R + n_D, 1e-9)
P_whole = (n_R * 1e-9) / (A * C0 * t)
check("6", "whole-interval sink estimate of P (×1e-7 m/s)", 7.12844, P_whole * 1e7, 5e-6)
check("6", "underestimate vs input P (%)", 28.7, (1 - P_whole / P) * 100, 0.05)
check("Fig 4", "rate constant k (×1e-4 s⁻¹)", 2.0, k * 1e4, 1e-12)
check("Fig 4", "half-time to equilibrium (min)", 57.8, math.log(2) / k / 60, 0.05)
check("Fig 4", "equilibrium amount per side (nmol)", 5.0, C_eq * V_R * 1e9, 1e-9)

# --- Section 6: sampling correction check ---
check("6", "1 mL receiver at 3 µM (nmol)", 3.0, 1.0 * 3.0, 1e-12)
check("6", "with 0.1 mL @ 2 µM removed, replaced (nmol)", 3.2, 1.0 * 3.0 + 0.1 * 2.0, 1e-12)
check("6", "without replacement, final 0.9 mL (nmol)", 2.9, 0.9 * 3.0 + 0.1 * 2.0, 1e-12)

# --- Section 7: accumulator width ---
N, B = 16, 8
M = N * 2 ** (B - 1)
check("7", "worst-case sum M = N·2^(B−1)", 2048, M, 0)
check("7", "W = 1 + ceil(log2(M+1))", 13, 1 + math.ceil(math.log2(M + 1)), 0)
check("7", "W = B + ceil(log2(N+1))", 13, B + math.ceil(math.log2(N + 1)), 0)
wrap12 = ((M + 2048) % 4096) - 2048
check("7 / Fig 5", "12-bit two's-complement reading of +2048", -2048, wrap12, 0)
# Equivalence of the two width formulas for all N up to 4096 and B in 2..16
eq = all(1 + math.ceil(math.log2(n * 2 ** (b - 1) + 1)) == b + math.ceil(math.log2(n + 1)) for n in range(1, 4097) for b in range(2, 17))
rows.append({"section": "7", "claim": "the two width formulas agree for N ≤ 4096, B = 2…16", "printed": True, "recomputed": eq, "pass": eq})

# --- Section 10/11: planning sample size (normal approximation, one-sided 95%, 80% power) ---
z = NormalDist().inv_cdf
sd, delta, margin = 1.0, 0.75, 0.25
n = ((z(0.95) + z(0.80)) * sd / (delta - margin)) ** 2
check("11", "complete pairs (ceil)", 25, math.ceil(n), 0)
check("11", "attempts at 20% attrition (ceil)", 32, math.ceil(math.ceil(n) / 0.8), 0)

# --- Fig 3: boundary worked example (1 mL @ 10 µM; feed/effluent 2 µL/min @ 10 µM; loop 50 µL/min) ---
feed = 2e-3 * 10      # mL/min × µM = nmol/min
loop = 50e-3 * 10
check("Fig 3", "feed input rate (nmol/min)", 0.02, feed, 1e-12)
check("Fig 3", "loop circulation rate (nmol/min, not input)", 0.5, loop, 1e-12)
check("Fig 3", "introduced after 60 min (nmol)", 11.2, 10 + feed * 60, 1e-9)
check("Fig 3", "loop-passed after 60 min (nmol)", 30.0, loop * 60, 1e-9)
check("Fig 3", "introduced after 180 min (nmol)", 13.6, 10 + feed * 180, 1e-9)
check("Fig 3", "loop-passed after 180 min (nmol, if wrongly counted)", 90.0, loop * 180, 1e-9)

# --- Fig 1: sealed prediction values at sample times ---
for m, pr in [(15, 0.824), (30, 1.512), (45, 2.086), (60, 2.566)]:
    check("Fig 1", f"predicted receiver at {m} min (nmol)", pr, 5 * (1 - math.exp(-k * m * 60)), 5e-4)

# --- Fig 7: toy uncertainty model (independent log-normal factors) ---
fold = lambda s: math.exp(z(0.95) * s)
check("Fig 7", "measured handoff 90% factor", 1.39, fold(0.2), 0.005)
check("Fig 7", "assumed handoff 90% factor", 3.16, fold(0.7), 0.005)
check("Fig 7", "output, all measured", 2.09, fold(0.2 * math.sqrt(5)), 0.005)
check("Fig 7", "output, one assumed", 3.77, fold(math.sqrt(4 * 0.04 + 0.49)), 0.005)
check("Fig 7", "output, three assumed", 7.75, fold(math.sqrt(2 * 0.04 + 3 * 0.49)), 0.005)

if __name__ == "__main__":
    w = max(len(r["claim"]) for r in rows)
    for r in rows:
        print(f'{r["section"]:>10}  {r["claim"]:<{w}}  printed {str(r["printed"]):>9}  got {str(r["recomputed"]):>12}  {"PASS" if r["pass"] else "FAIL"}')
    print(sum(r["pass"] for r in rows), "of", len(rows), "pass")
    json.dump(rows, open(__file__.replace(".py", ".json"), "w"), indent=1, ensure_ascii=False)

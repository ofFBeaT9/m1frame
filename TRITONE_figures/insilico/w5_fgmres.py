"""W5 add-on: the same quantised inner solves used as a PRECONDITIONER inside flexible GMRES
(FGMRES, restart 60, tolerance 1e-12), versus plain iterative refinement. Includes 1% multiplicative
noise on every preconditioner application (analog non-ideality). Updates w5_results.json."""
import json, numpy as np, importlib.util
spec = importlib.util.spec_from_file_location("w5", __file__.replace("w5_fgmres.py", "w5_solver.py"))
w5 = importlib.util.module_from_spec(spec); spec.loader.exec_module(w5)
rng = np.random.default_rng(7)

def fgmres(A, b, Minv, tol=1e-12, restart=60, maxit=600):
    n = len(b); x = np.zeros(n); nb = np.linalg.norm(b); total = 0
    while total < maxit:
        r = b - A @ x; beta = np.linalg.norm(r)
        if beta / nb < tol: return x, total, True
        V = np.zeros((n, restart + 1)); Z = np.zeros((n, restart)); H = np.zeros((restart + 1, restart))
        V[:, 0] = r / beta
        for j in range(restart):
            Z[:, j] = Minv(V[:, j]); w = A @ Z[:, j]; total += 1
            for i in range(j + 1):
                H[i, j] = w @ V[:, i]; w -= H[i, j] * V[:, i]
            H[j + 1, j] = np.linalg.norm(w)
            if H[j + 1, j] > 0: V[:, j + 1] = w / H[j + 1, j]
            e1 = np.zeros(j + 2); e1[0] = beta
            y, *_ = np.linalg.lstsq(H[:j + 2, :j + 1], e1, rcond=None)
            res = np.linalg.norm(H[:j + 2, :j + 1] @ y - e1)
            if res / nb < tol or total >= maxit: break
        x = x + Z[:, :j + 1] @ y
    r = b - A @ x
    return x, total, np.linalg.norm(r) / nb < tol

out = []
for (nx, ny) in ((40, 10), (80, 20), (160, 40)):
    M = w5.chip_matrix(nx, ny); b = rng.random(M.shape[0])
    for name, L in (("1 trit plane", w5.levels_trits(1)), ("2 trit planes", w5.levels_trits(2)), ("3-bit cells", w5.levels_bits(3))):
        for noise in (0.0, 0.01):
            inner = w5.Inner(M, L, noise)
            x, it, ok = fgmres(M, b, inner)
            xs, its, oks = w5.refine(M, b, w5.Inner(M, L, noise))
            out.append(dict(n=M.shape[0], scheme=name, noise=noise, fgmres_iters=it, fgmres_ok=bool(ok), ir_iters=its, ir_ok=bool(oks)))
            print(f"n={M.shape[0]:5d} {name:14s} noise {noise:.2f}  FGMRES {it:3d} {'ok' if ok else 'FAIL'}   IR {its:3d} {'ok' if oks else 'FAIL'}")
R = json.load(open("w5_results.json")); R["chip_fgmres"] = out; json.dump(R, open("w5_results.json", "w"), indent=1)

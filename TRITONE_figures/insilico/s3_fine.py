"""Finer profile-likelihood curves (rep 0 only) for plotting Fig 13; same data and model as studies.py."""
import json, math, numpy as np, importlib.util
spec = importlib.util.spec_from_file_location("st", __file__.replace("s3_fine.py", "studies.py")); st = importlib.util.module_from_spec(spec); spec.loader.exec_module(st)
grid = math.log(st.P_TRUE) + np.linspace(-0.45, 0.45, 61)
R = json.load(open("studies_results.json"))
for d in ["receiver only", "receiver+donor", "with acellular arm"]:
    data = st.simulate(d, 1000)
    R["s3"]["designs"][d]["profile_fine"] = st.profile_P(data, grid).tolist()
R["s3"]["grid_fine"] = (grid - math.log(st.P_TRUE)).tolist()
json.dump(R, open("studies_results.json", "w"), indent=1); print("ok")

"""14 October 2026 text pass: plain-language aims, verification status, two tightened claims and
a verification record (section 17). Input: the 13 October guide without Anatomy figures.
Every replacement must hit exactly once, or the script stops."""
import json, html, sys

SRC, OUT = sys.argv[1], sys.argv[2]
s = open(SRC, encoding="utf-8").read()

def sub(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f"expected {count} hit(s), found {n}: {old[:80]!r}")
    s = s.replace(old, new)

# 1. Edition line and status note.
sub("TRITONE / Research design / 13 October 2026 (revision of 4 October)",
    "TRITONE / Research design / 13 October 2026 (revision of 4 October) · figures and verification updated 14 October 2026")
sub("its investigation method was applied manually and is labelled as such.</p>",
    "its investigation method was applied manually and is labelled as such.</p>"
    "<p class=\"status\"><strong>14 October update:</strong> the seven figures are now colour-coded 3D models you can turn, query and drive, each with a live chart computed from the model or example schedule in its caption. The text was re-checked: every worked number was recomputed (33 of 33 match) and 11 factual claims were re-read against their sources (all supported; two wordings tightened). See <a href=\"#aims\">At a glance</a> and <a href=\"#verification\">section 17</a>.</p>")
sub('<nav aria-label="Guide sections"><a href="#product">Product</a>',
    '<nav aria-label="Guide sections"><a href="#aims">At a glance</a><a href="#product">Product</a>')
sub('<a href="#sources">108 sources</a></nav>', '<a href="#sources">108 sources</a><a href="#verification">Verification</a></nav>')

# 2. Plain-language aims and verification status, before section 1.
AIMS = """<section id="aims"><h2>At a glance: what we want to do</h2>
<p class="lead">In one sentence: build a benchtop instrument that gives living human cells a controlled dose of a drug, measures what happens to the drug and to the cells, and checks, before looking at the result, whether a computer model predicted it.</p>
<ol class="aims">
<li><strong>Know the real exposure.</strong> Measure how much drug actually reached the cells, not only what was loaded into the pump. Count drug once, where it crosses the system boundary. <span class="where">Sections 6 and 11 · Figs 1, 3, 4</span></li>
<li><strong>Measure several layers of the same experiment.</strong> Live imaging and barrier impedance over time, sampled medium chemistry, and endpoint molecular assays, all joined by culture ID, intervention and timestamp. Endpoint assays end a culture, so their time courses use sister wells. <span class="where">Section 5 · Fig 2</span></li>
<li><strong>Predict before you look.</strong> Seal each model forecast before the run, and let a forecast use only results that already existed when it was made. <span class="where">Sections 10 and 11 · Figs 1, 6</span></li>
<li><strong>Start with one narrow, testable use.</strong> First release: drug transport across a qualified Caco-2 barrier, with the delivery-calibrated model tested against nominal dose (milestone M0, about 0–6 months). Second: intestinal CYP3A metabolism (M1). <span class="where">Sections 11 and 13</span></li>
<li><strong>Add special hardware only when it earns its place.</strong> Ternary, ReRAM, photonic or carbon-nanotube compute is tested on recorded TRITONE workloads with whole-system energy measured. The corrected 13-bit accumulator is verified in software and RTL simulation only. <span class="where">Sections 7–9 · Fig 5</span></li>
<li><strong>Grow towards a qualified multiscale twin.</strong> Molecule → cell → tissue → organ → body → population, joined by handoffs that are measured rather than assumed. Each milestone must beat the strongest non-twin comparator on untouched data. A “perfect” whole-body twin is not a testable target; a portfolio of qualified twins, each for a declared use, is. <span class="where">Section 13 · Fig 7</span></li>
</ol>
<h3>Is it verified?</h3>
<p>Short answer: the arithmetic is verified, the key literature claims were re-checked and hold, and the instrument itself is still a proposal. There are no TRITONE experimental data yet.</p>
<div class="tablewrap"><table><thead><tr><th>What</th><th>Status on 14 October 2026</th><th>How it was checked</th></tr></thead><tbody>
<tr><td>Worked numbers in the text and figures: transport example, sampling correction, accumulator width, sample-size illustration, figure models</td><td><span class="vs ok">Verified</span> 33 of 33 recomputed values match</td><td>Independent script; table in <a href="#verification">section 17</a></td></tr>
<tr><td>Literature claims added on 13 October (section 13)</td><td><span class="vs ok">Re-checked</span> 7 claims, all supported; two wordings tightened</td><td>Primary pages, abstracts or the publisher's notice re-read on 14 October</td></tr>
<tr><td>Literature claims from the 4 October pass (sections 1–12, 14–15)</td><td><span class="vs part">Spot-checked</span> 4 claims re-read, all supported; the rest not re-read</td><td>The others rest on the 4 October source-access register</td></tr>
<tr><td>Accumulator fix: 204 Python tests, 24,976 array comparisons, 252/252 driver vectors</td><td><span class="vs part">Reported, not re-run</span></td><td>Executed on 3–4 October in the project environment; re-run before relying on it</td></tr>
<tr><td>Synthesis, routing, board timing and power of the widened design</td><td><span class="vs no">Not verified</span></td><td>Not yet attempted</td></tr>
<tr><td>TRITONE wet-lab performance</td><td><span class="vs no">No data yet</span></td><td>Every biological number here is a literature value or a labelled synthetic example</td></tr>
<tr><td>Milestone horizons, sample sizes, decision thresholds, Fig 7 uncertainty values</td><td><span class="vs na">Design choices</span></td><td>Planning estimates and stated assumptions, not measured facts</td></tr>
</tbody></table></div>
<p class="source-note">Figures: colour means the same thing in all seven. <span class="sw" style="background:#2a78d6"></span>blue, drug or exposure path; <span class="sw" style="background:#008300"></span>green, living culture or tissue; <span class="sw" style="background:#eda100"></span>yellow, measurement; <span class="sw" style="background:#e87ba4"></span>pink, model or prediction; <span class="sw" style="background:#d03b3b"></span>red, a boundary, limit or ended state. Drag a figure to turn it, hover or tap a part to name it, and use its slider or arrow keys to run it.</p>
</section>"""
sub('<section id="search">', AIMS + '<section id="search">')

# 3. Tightened claims.
sub("the mean simulated cycle time was within about two minutes of experiment. Each cycle took roughly six days on two GPUs,",
    "a secondary report gives the mean simulated cycle as about two minutes longer than the measured one. Each cycle took four to six days on two GPUs,")
sub("On 7 October 2026 it was reported as expanded to a coalition of nearly US$1.8B with DOE, NIH, Google DeepMind, Isomorphic Labs, Meta and NVIDIA.",
    "On 7 October 2026 it was reported as expanded to a coalition of nearly US$1.8B with DOE, NIH, Google DeepMind, Isomorphic Labs, Meta and NVIDIA. New money itemized in reports totals about US$1.3B (Biohub $500M, DOE more than $500M over five years, Google DeepMind, Isomorphic Labs and Meta $300M); NIH's part is coordination of more than $500M of earlier federal data investment.")
sub("the coalition report read here itemizes about US$1.3B of the ~US$1.8B total <a href=\"#s100\">[100]</a>;",
    "reports itemize about US$1.3B of new money in the ~US$1.8B total; the balance appears to be NIH coordination of earlier federal data investment <a href=\"#s100\">[100]</a>;")

# 4. Section 17: verification record.
rows = json.load(open(__file__.replace("text_edits.py", "verify_numbers.json"), encoding="utf-8"))
def fmt(v):
    if isinstance(v, bool): return "yes" if v else "no"
    if isinstance(v, float) and v.is_integer() and abs(v) >= 1: return f"{int(v)}".replace("-", "−")
    return f"{v:g}"
num = "".join(f"<tr><td>{html.escape(r['section'])}</td><td>{html.escape(r['claim'])}</td><td>{fmt(r['printed'])}</td><td>{fmt(r['recomputed'])}</td><td>{'match' if r['pass'] else 'MISMATCH'}</td></tr>" for r in rows)
npass = sum(r["pass"] for r in rows)

CHECKS = [
    ("13", "JCVI-syn3A 4D whole-cell model: 105-minute cycle, about 500 genes, two GPUs per cycle, 15,000 GPU hours for 50 simulations", "Supported. Compute time is four to six days per cycle, not “roughly six”: wording tightened. The two-minute agreement figure comes from a secondary report; the abstract says only that doubling time is recovered.", "https://qcb.illinois.edu/qcb-team-simulates-a-living-cell-that-grows-and-divides/", "University of Illinois release"),
    ("13", "DigiLoCS: 32 drugs; predicted/observed clearance 1.04 ± 0.31 versus 0.56 ± 0.44; propranolol AUC still over-predicted about 1.5-fold", "Supported (full text). Most sensitive inputs: on-chip intrinsic clearance, endothelial permeability, sinusoidal area and unbound fraction.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC11717216", "PLOS ONE 2025, PMC full text"),
    ("13", "Boltz-2: Pearson 0.66 on a four-target FEP+ subset, more than 1,000× cheaper than FEP, above 0.55 on 3 of 8 blinded industrial assays", "Supported (preprint). The product page quotes 0.62 on a different FEP+/OpenFE benchmark; the guide's figure is the preprint's four-target subset.", "https://www.biorxiv.org/content/10.1101/2025.06.14.659707", "bioRxiv preprint"),
    ("13", "Virtual Cell Challenge 2025: over 1,200 teams; pure end-to-end networks did not beat hybrid models; one metric lost influence", "Supported. More than 1,200 teams submitted; organizers say pure end-to-end learning “is yet to solve this problem”; the MAE metric stopped affecting rankings.", "https://arcinstitute.org/news/virtual-cell-challenge-2025-wrap-up", "Arc Institute wrap-up"),
    ("3, 13", "Biohub-led coalition of about US$1.8B (7 October 2026)", "Supported, with a clarification now in the text: itemized new money is about US$1.3B; NIH coordinates more than $500M of earlier federal data investment.", "https://pulse2.com/biohub-doe-nih-and-partners-commit-1-8-billion-to-build-ai-ready-biology-data/", "Pulse 2.0 report"),
    ("13", "RRAM analog solver: 3-bit cells, 40 nm, 16 × 16 inversion to 24-bit fixed point; 1,000×/100× gains projected; N = 128 estimate about 10× throughput and 3–5× energy", "Supported. The article itself calls the headline gains best-case projections from a model built on measured circuit data.", "https://www.nature.com/articles/s41928-025-01477-0", "Nature Electronics 2025 (Zuo et al., Peking University)"),
    ("13", "Monolithic 7,378-neuron photonic in-memory chip: 61.87 aJ per operation at system level, 7.45 s retention (27 August 2026)", "Supported by the abstract. Methods remain unread.", "https://www.nature.com/articles/s44460-026-00123-2", "Nature Sensors abstract"),
    ("15", "Ewart 2023 correction: spheroid specificity in Table 5 changed from 100% to 67%", "Supported by the correction notice.", "https://www.nature.com/articles/s43856-023-00235-7", "Communications Medicine correction"),
    ("3", "Emulate AVA: up to 96 organ-chip samples per run, with environmental control and automated microscopy", "Supported (manufacturer claim, 10 June 2025).", "https://emulatebio.com/press/emulate-launches-ava-emulation-system-to-accelerate-drug-development-with-first-of-its-kind-high-throughput-organ-chip-platform/", "Emulate press release"),
    ("13, 15", "Emulate submitted the full Liver-Chip qualification package to FDA ISTAND on 9 September 2026; the decision is pending", "Supported. No qualification decision was found in a search on 14 October 2026.", "https://emulatebio.com/press/emulate-enters-final-stage-of-fda-istand-program/", "Emulate press release"),
    ("9", "Hua et al. 2025, Nature 640:361–367: a 64 × 64 photonic matrix-vector accelerator", "Supported (bibliographic record and publisher summary).", "https://www.natureasia.com/ja-jp/research/highlight/15210", "Nature Asia research highlight"),
]
chk = "".join(f"<tr><td>{a}</td><td>{html.escape(b)}</td><td>{html.escape(c)}</td><td><a href=\"{d}\">{html.escape(e)}</a></td></tr>" for a, b, c, d, e in CHECKS)

SEC17 = f"""<section id="verification"><h2>17. Verification record, 14 October 2026</h2>
<p>This pass asked two questions: are the numbers right, and do the sources say what the guide says they say? It did not re-run the hardware tests and it produced no laboratory data.</p>
<h3>Recomputed numbers</h3>
<p>Every worked number in the text and every figure readout was recomputed from its stated inputs by an independent script (Python standard library only), not copied from the guide's own companion. <strong>{npass} of {len(rows)}</strong> match to the precision printed.</p>
<div class="tablewrap"><table class="vtable"><thead><tr><th>Section</th><th>Quantity</th><th>Printed</th><th>Recomputed</th><th>Result</th></tr></thead><tbody>{num}</tbody></table></div>
<h3>Literature claims re-read</h3>
<p>Seven claims added on 13 October and four from the earlier pass were re-read against a primary or official page. All are supported. Two wordings were tightened in the text above.</p>
<div class="tablewrap"><table class="vtable"><thead><tr><th>Section</th><th>Claim in the guide</th><th>Finding</th><th>Checked against</th></tr></thead><tbody>{chk}</tbody></table></div>
<h3>What this pass did not verify</h3>
<ul><li>The remaining references from the 4 October pass were not re-read; their reading depth is recorded in the source-access register.</li><li>The accumulator test counts (204 tests; 24,976 array comparisons; 294 SPI/timing comparisons; 252/252 driver vectors) are reported from the 3–4 October executed checks and were not re-run here.</li><li>Synthesis, routing, board timing and power of the widened design remain unverified.</li><li>No TRITONE experiment has been run. Figure values are synthetic examples or stated toy models; Fig 7's uncertainty factors assume independent log-normal handoffs with log-SD 0.2 if measured and 0.7 if assumed.</li></ul>
</section>"""
end = s.find("</section>", s.find('<section id="sources">'))
s = s[: end + len("</section>")] + SEC17 + s[end + len("</section>"):]

CSS = """.aims{padding-left:1.3em}.aims li{margin:0 0 10px}.aims .where{display:block;font-size:.85rem;color:var(--soft)}.vs{display:inline-block;font-size:.78rem;font-weight:600;padding:1px 7px;border-radius:9px;margin-right:6px;white-space:nowrap}.vs.ok{background:#e3f4e3;color:#0b5e0b}.vs.part{background:#fdf1d6;color:#7a5600}.vs.no{background:#fbe3e3;color:#9c2424}.vs.na{background:#eceae6;color:#4a4946}.sw{display:inline-block;width:.8em;height:.8em;border-radius:2px;margin:0 4px 0 8px;vertical-align:-1px}.vtable td{min-width:0;font-size:.88rem}"""
i = s.find("</style>"); assert i < s.find("</head>"); s = s[:i] + CSS + s[i:]
open(OUT, "w", encoding="utf-8").write(s)
print("wrote", OUT, len(s))

// 2-D figures for the 29 Oct 2026 update: landscape matrix, full-stack map, milestone ladder and the
// in-silico result charts. Each figure is plain HTML + inline SVG drawn at the container's real width,
// so text stays legible on a phone. Data come from insilico/*.json and research/*.md (cited per item).
import { readFileSync } from "node:fs";

const J = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));

export const CSS2D = `
.t2{max-width:820px;margin:34px auto;position:relative;--ink:#1b1b1d;--ink2:#52514e;--ink3:#8a8986;--grid:#e7e6e2;--line:#e3e2de;--surf:#fcfcfb;
  --c-blue:#2a78d6;--c-green:#008300;--c-yellow:#eda100;--c-yellow-ink:#a87300;--c-pink:#e87ba4;--c-red:#d03b3b;--c-ok:#0ca30c;--c-grey:#b9b8b3}
.t2>h3.figure-title{margin:0 0 10px}
.t2 .t2-card{border:1px solid var(--line);border-radius:10px;background:var(--surf);padding:14px 14px 10px}
.t2 .t2-head{display:flex;justify-content:space-between;gap:10px;align-items:baseline;font:600 .72rem/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3);margin-bottom:8px}
.t2 .t2-lede{font-size:.95rem;line-height:1.5;color:var(--ink);margin:0 0 10px}
.t2 .t2-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.t2 .t2-tabs button{font:inherit;font-size:.85rem;border:1px solid #d6d5d1;background:#fff;color:var(--ink);border-radius:999px;padding:5px 12px;cursor:pointer;min-height:34px}
.t2 .t2-tabs button[aria-pressed="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}
.t2 .t2-plot svg{display:block;width:100%;height:auto;overflow:visible}
.t2 .t2-plot text{font:11.5px system-ui,Segoe UI,Arial,sans-serif;fill:var(--ink3)}
.t2 .t2-plot text.lab{fill:var(--ink);font-weight:600;font-size:12px}
.t2 .t2-plot text.val{fill:var(--ink);font-size:11.5px}
.t2 .t2-plot .g{stroke:var(--grid);stroke-width:1}
.t2 .t2-plot .base{stroke:#c9c8c4;stroke-width:1}
.t2 .t2-plot .s{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.t2 .t2-plot [data-tip]{cursor:pointer}
.t2 .t2-legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.84rem;color:var(--ink2);margin:6px 0 2px}
.t2 .t2-legend i{display:inline-block;width:14px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
.t2 .t2-legend i.ln{height:3px;vertical-align:3px}
.t2 .t2-note{font-size:.88rem;line-height:1.5;color:var(--ink2);margin:8px 0 0}
.t2 .t2-note b{color:var(--ink)}
.t2 .t2-tip{position:absolute;display:none;pointer-events:none;max-width:290px;background:#fff;border:1px solid #d6d5d1;border-left:4px solid var(--tt,#8a8986);box-shadow:0 4px 14px #0000001f;padding:7px 10px;font-size:.84rem;line-height:1.45;color:var(--ink);z-index:6}
.t2 .t2-detail{border:1px solid var(--line);border-left:4px solid var(--tt,#c9c8c4);border-radius:6px;padding:9px 12px;margin:10px 0 0;font-size:.9rem;line-height:1.5;color:var(--ink);background:#fff;min-height:2.4em}
.t2 .t2-detail .muted{color:var(--ink3)}
.t2 .t2-detail a{word-break:break-word}
.t2 figcaption{font-size:.88rem;line-height:1.5;color:var(--ink2);margin-top:10px;max-width:none}
/* landscape matrix */
.t2 .t2-mx{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:8px;background:#fff}
.t2 .t2-mx table{border-collapse:separate;border-spacing:0;font-size:.82rem;min-width:780px;width:100%;table-layout:fixed}
.t2 .t2-mx th,.t2 .t2-mx td{border:0;border-bottom:1px solid #eeede9;padding:6px 6px;text-align:center;min-width:0;background:#fff}
.t2 .t2-mx thead th{font-weight:600;color:var(--ink2);vertical-align:bottom;line-height:1.2;font-size:.7rem;background:#f7f6f3;hyphens:manual}
.t2 .t2-mx th.ent{position:sticky;left:0;z-index:1;text-align:left;font-weight:600;color:var(--ink);width:128px;background:#fff;box-shadow:1px 0 0 #eeede9}
.t2 .t2-mx thead th.ent{background:#f7f6f3}
.t2 .t2-mx tr.us th.ent,.t2 .t2-mx tr.us td{background:#fdf3f7}
.t2 .t2-mx td button{all:unset;cursor:pointer;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%}
.t2 .t2-mx td button:focus-visible{outline:2px solid var(--c-blue)}
.t2 .t2-mx td button.on{box-shadow:0 0 0 2px var(--ink)}
.t2 .dot{display:inline-block;width:14px;height:14px;border-radius:50%;border:2px solid var(--c-ok);box-sizing:border-box}
.t2 .dot.y{background:var(--c-ok)}
.t2 .dot.p{background:linear-gradient(90deg,var(--c-ok) 50%,#fff 50%)}
.t2 .dot.n{border-color:#c9c8c4;background:#fff}
.t2 .dot.t{border-color:var(--c-pink);background:repeating-linear-gradient(45deg,var(--c-pink) 0 3px,#fff 3px 6px)}
.t2 .t2-sub{font-weight:400;color:var(--ink3);font-size:.72rem;display:block}
/* stack */
.t2 .t2-stack{display:grid;gap:6px}
.t2 .t2-layer{all:unset;box-sizing:border-box;display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:10px;border:1px solid var(--line);border-left:6px solid var(--lc);border-radius:8px;padding:9px 11px;background:#fff;cursor:pointer}
.t2 .t2-layer:hover,.t2 .t2-layer.on{background:#f6f5f2}
.t2 .t2-layer:focus-visible{outline:2px solid var(--c-blue)}
.t2 .t2-layer .n{font:700 .8rem/1 system-ui;color:var(--ink3)}
.t2 .t2-layer b{display:block;font-size:.95rem;color:var(--ink)}
.t2 .t2-layer span.d{display:block;font-size:.84rem;color:var(--ink2);line-height:1.4}
.t2 .chip{font:600 .7rem/1 system-ui;padding:4px 8px;border-radius:999px;white-space:nowrap}
.t2 .chip.est{background:#e3f4e3;color:#0b5e0b}.t2 .chip.pro{background:#e6f0fb;color:#1d5aa6}.t2 .chip.pla{background:#fdf1d6;color:#7a5600}.t2 .chip.res{background:#fbe7ef;color:#9c2f5b}
.t2 .t2-arrow{text-align:center;color:var(--ink3);font-size:.8rem;line-height:1}
@media (max-width:560px){.t2 .t2-layer{grid-template-columns:22px 1fr}.t2 .t2-layer .chip{grid-column:2;justify-self:start}}
`;

// --------------------------------------------------------------------------------------------- library
export const T2LIB = `
const T2 = (() => {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function responsive(host, draw) {
    let w0 = 0;
    const go = () => { const w = host.clientWidth; if (Math.abs(w - w0) < 16) return; w0 = w; draw(Math.max(290, Math.min(820, w))); };
    go(); if (window.ResizeObserver) new ResizeObserver(go).observe(host);
    return () => { w0 = 0; go(); };
  }
  function tips(root) {
    const tip = root.querySelector(".t2-tip");
    const show = (el, e) => {
      tip.innerHTML = el.getAttribute("data-tip"); tip.style.setProperty("--tt", el.getAttribute("data-col") || "#8a8986"); tip.style.display = "block";
      const rb = root.getBoundingClientRect(), r = el.getBoundingClientRect();
      const x = (e && e.clientX != null ? e.clientX : r.left + r.width / 2) - rb.left, y = (e && e.clientY != null ? e.clientY : r.top) - rb.top;
      tip.style.left = Math.min(rb.width - tip.offsetWidth - 4, Math.max(4, x + 12)) + "px";
      tip.style.top = Math.max(4, y - tip.offsetHeight - 12) + "px";
    };
    root.addEventListener("pointermove", (e) => { const el = e.target.closest && e.target.closest("[data-tip]"); if (el && e.pointerType === "mouse") show(el, e); else if (!el) tip.style.display = "none"; });
    root.addEventListener("click", (e) => { const el = e.target.closest && e.target.closest("[data-tip]"); if (el) show(el, e); else tip.style.display = "none"; });
    root.addEventListener("pointerleave", () => (tip.style.display = "none"));
  }
  // Linear axes frame. o: {W,H,m,x:[a,b],y:[a,b],xt,yt,xf,yf,xl,yl,log}
  function frame(o) {
    const iw = o.W - o.m.l - o.m.r, ih = o.H - o.m.t - o.m.b;
    const sx = (v) => o.m.l + ((v - o.x[0]) / (o.x[1] - o.x[0])) * iw;
    const sy = o.ylog ? (v) => o.m.t + ih - ((Math.log10(v) - Math.log10(o.y[0])) / (Math.log10(o.y[1]) - Math.log10(o.y[0]))) * ih : (v) => o.m.t + ih - ((v - o.y[0]) / (o.y[1] - o.y[0])) * ih;
    let s = "";
    for (const t of o.yt || []) s += '<line class="g" x1="' + o.m.l + '" x2="' + (o.W - o.m.r) + '" y1="' + sy(t) + '" y2="' + sy(t) + '"/><text x="' + (o.m.l - 6) + '" y="' + (sy(t) + 4) + '" text-anchor="end">' + (o.yf ? o.yf(t) : t) + "</text>";
    for (const t of o.xt || []) s += '<text x="' + sx(t) + '" y="' + (o.H - o.m.b + 16) + '" text-anchor="middle">' + (o.xf ? o.xf(t) : t) + "</text>";
    if (o.xl) s += '<text x="' + (o.m.l + iw / 2) + '" y="' + (o.H - 4) + '" text-anchor="middle">' + o.xl + "</text>";
    if (o.yl) s += '<text x="' + o.m.l + '" y="' + (o.m.t - 7) + '" text-anchor="start">' + o.yl + "</text>";
    s += '<line class="base" x1="' + o.m.l + '" x2="' + (o.W - o.m.r) + '" y1="' + (o.m.t + ih) + '" y2="' + (o.m.t + ih) + '"/>';
    return { sx, sy, iw, ih, s };
  }
  const path = (pts, sx, sy) => pts.map((p, i) => (i ? "L" : "M") + sx(p[0]).toFixed(1) + " " + sy(p[1]).toFixed(1)).join("");
  const svg = (W, H, body, label) => '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(label || "") + '">' + body + "</svg>";
  function tabs(root, onPick) {
    const bs = [...root.querySelectorAll(".t2-tabs button")];
    bs.forEach((b) => b.addEventListener("click", () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false")); onPick(b.dataset.k); }));
  }
  return { responsive, tips, frame, path, svg, tabs, esc };
})();
`;

const wrap = (id, fig, title, head, inner, caption) =>
  `<figure class="t2" id="${id}"><h3 class="figure-title">${title}</h3><div class="t2-card"><div class="t2-head"><span>${fig}</span><span>${head}</span></div>${inner}</div><figcaption>${caption}</figcaption><div class="t2-tip" role="status"></div></figure>`;
const legend = (items) => `<div class="t2-legend">${items.map(([c, l, line]) => `<span><i class="${line ? "ln" : ""}" style="background:${c}"></i>${l}</span>`).join("")}</div>`;

// ============================================================================================ F8 landscape
const CAPS = [
  ["tissue", "Human tissue / organ chip"],
  ["exposure", "Controlled exposure, measured delivery"],
  ["sensing", "Integrated live sensing"],
  ["gutcyp", "Gut barrier → CYP3A"],
  ["model", "Model / AI layer"],
  ["pbpk", "Scales to body (PBPK)"],
  ["sealed", "Public sealed (prospective) predictions"],
  ["instrument", "Sells an instrument"],
  ["reg", "Regulatory or qualification track"],
  ["compute", "Purpose-built compute"],
];
// y = documented, p = partial / in progress / company claim only, n = no evidence found, t = TRITONE plan
const ENT = [
  { name: "Emulate", kind: "OoC vendor", v: "y p y p p n n y y n", note: { tissue: "AVA runs up to 96 Organ-Chips per run (manufacturer, 10 Jun 2025).", sensing: "Automated imaging built into AVA (manufacturer).", gutcyp: "Duodenum-chip CYP3A4 work published with Emulate chips (Kasendra et al.).", model: "Markets 'AI-ready' data; no model ships with the instrument.", reg: "Full Liver-Chip qualification package submitted to FDA ISTAND on 9 Sep 2026; no decision as of 29 Oct.", instrument: "Zoë and AVA instruments." }, src: "https://emulatebio.com/press/emulate-enters-final-stage-of-fda-istand-program/" },
  { name: "CN Bio", kind: "OoC vendor + CRO", v: "y p n y y p n y p n", note: { gutcyp: "PhysioMimix Gut/Liver model with Altis RepliGut jejunum, for oral bioavailability.", model: "In-silico ADME/IVIVE modelling added to its services (2 Sep 2025).", pbpk: "£180k Innovate UK grant (12 Aug 2026) to link Gut/Liver MPS data with PBPK — in progress.", reg: "Founding member of the C-Path NAMs Developer Coalition (19 May 2026)." }, src: "https://www.news-medical.net/news/20260812/CN-Bio-awarded-Innovate-UK-grant-to-reduce-animal-use-in-pharmacokinetic-studies.aspx" },
  { name: "Roche Institute of Human Biology", kind: "Pharma institute", v: "y p n y y p n n n n", note: { gutcyp: "Bioengineered intestinal epithelium (Lab on a Chip, Nov 2025): CYP3A4 induction and inhibition; midazolam Fg 0.52 (0.43–0.67) vs primary-mucosa reference 0.55 ± 0.04.", model: "Compartmental modelling (Qgut) of chip data.", instrument: "Internal; not sold." }, src: "https://pubs.rsc.org/en/content/articlehtml/2025/lc/d5lc00626k" },
  { name: "MIMETAS (Bruker majority)", kind: "OoC vendor", v: "y p y n n n n y n n", note: { sensing: "OrganoTEER barrier impedance.", instrument: "OrganoPlate and readers; Bruker took a majority stake on 10 Aug 2026." }, src: "https://mimetas.com/news/bruker-announces-majority-investment-in-mimetas-to-advance-human-physiology-relevant-drug-discovery-and-development" },
  { name: "Dynamic42", kind: "OoC vendor", v: "y p y p p n n y n n", note: { sensing: "TEER and oxygen sensor kits.", gutcyp: "Gut-on-chip case studies (Aug–Sep 2026); CYP3A kinetics not documented.", model: "'Digital twinning' appears as a case-study topic (20 Jul 2026)." }, src: "https://dynamic42.com/" },
  { name: "Hesperos", kind: "Multi-organ chip + PK/PD", v: "y y n n y y n n p n", note: { model: "Malaria 'digital twin of human disease' (Advanced Science, 2025): chip data + population PK/PD + IVIVE.", pbpk: "PK/PD and IVIVE built into its Human-on-a-Chip work.", reg: "CEO states the platform supported INDs (company statement)." }, src: "https://www.businesswire.com/news/home/20250722297482/en/Hesperos-Demonstrates-First-Digital-Twin-of-Human-Disease-Using-Organ-on-a-Chip-Platform" },
  { name: "Vivodyne", kind: "AI-first tissue factory", v: "y p p n y n n n n n", note: { tissue: "'Human Datacenter' of 12 robotic labs, claimed 3.1M tissues/year (12 Aug 2026; company claim).", model: "Per-organ causal AI models linked into a 'whole-body' world model; no public prospective accuracy data found." }, src: "https://www.genengnews.com/topics/translational-medicine/human-biological-datacenter-to-launch-to-train-world-model-of-human-biology/" },
  { name: "Draper + Revalia (ARPA-H CATALYST)", kind: "MPS → AI physiology", v: "y p p n y p n n y n", note: { model: "'Human Data Stack' feeding AI for patient-specific ADME-Tox (liver, kidney first).", reg: "ARPA-H CATALYST award up to $26.7M; Phase II includes FDA feedback." }, src: "https://arpa-h.gov/news-and-events/catalyst-program-fast-track-safer-medicines-lab-patients" },
  { name: "Deep Origin PREDICTS (CATALYST)", kind: "In-silico 'virtual human'", v: "p n n n y p n n y n", note: { model: "ADMET models leading to a composite 'virtual human' for safety.", reg: "ARPA-H CATALYST award up to $31.7M (4 Dec 2025)." }, src: "https://deeporigin.com/news/arpa-h-award-to-replace-animal-testing" },
  { name: "Quris-AI", kind: "Chip data + AI safety", v: "y p n n y n n n n n", note: { model: "AI trained on stem-cell multi-organ chip data; Merck KGaA adopted the platform (Jan 2025; accuracy claims are the company's)." }, src: "https://www.biopharmatrend.com/news/merck-kgaa-adopts-quris-ais-organ-on-chip-platform-for-preclinical-drug-safety-testing-1099/" },
  { name: "PBPK software (Certara Simcyp, Simulations Plus)", kind: "Body / population models", v: "n n n p y y n n p n", note: { gutcyp: "In-silico gut/CYP3A modelling only; no tissue data generation of their own.", pbpk: "Established PBPK platforms.", reg: "Used in regulatory submissions (general practice; not a TRITONE-specific finding)." }, src: "https://www.businesswire.com/news/home/20260709321948/en" },
  { name: "Arc / Biohub / Tahoe (virtual cell)", kind: "Cell-level models + data", v: "n n n n y n p n n n", note: { model: "State model; >120M-cell perturbation dataset (12 Jan 2026); ~US$1.8B Biohub-led coalition (7 Oct 2026).", sealed: "Arc's Virtual Cell Challenge scores models on a held-out test set — but for genetic perturbations in cell lines, not drugs in tissue." }, src: "https://arcinstitute.org/news/virtual-cell-challenge-2026" },
  { name: "TRITONE (proposed)", kind: "This guide", us: true, v: "t t t t t t t t t t", note: {}, src: "#product" },
];

function landscape() {
  const rows = ENT.map((e, i) => {
    const vals = e.v.split(" ");
    return `<tr class="${e.us ? "us" : ""}"><th class="ent" scope="row">${e.name}<span class="t2-sub">${e.kind}</span></th>${CAPS.map(([k], j) => `<td><button type="button" data-e="${i}" data-c="${j}" aria-label="${e.name}: ${CAPS[j][1]}: ${{ y: "documented", p: "partial or claimed", n: "no evidence found", t: "TRITONE plan" }[vals[j]]}"><span class="dot ${vals[j]}"></span></button></td>`).join("")}</tr>`;
  }).join("");
  const inner = `<p class="t2-lede">Who already does each part of TRITONE, as of 29 October 2026. Tap a circle for the evidence.</p>
<div class="t2-mx"><table><thead><tr><th class="ent" scope="col">Entity</th>${CAPS.map(([, l]) => `<th scope="col">${l}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
<div class="t2-legend"><span><span class="dot y"></span>&nbsp;documented</span><span><span class="dot p"></span>&nbsp;partial, in progress or company claim</span><span><span class="dot n"></span>&nbsp;no evidence found</span><span><span class="dot t"></span>&nbsp;TRITONE plan (not yet built)</span></div>
<div class="t2-detail" aria-live="polite"><span class="muted">Every capability TRITONE plans already exists somewhere — except one: no company was found publishing predictions sealed before a tissue experiment and then scored. Tap any circle.</span></div>`;
  const data = { caps: CAPS, ent: ENT };
  const script = `(() => { const R = document.getElementById("fig-landscape"); if (!R) return; const D = ${JSON.stringify(data)};
  const det = R.querySelector(".t2-detail"); const L = { y: "Documented", p: "Partial, in progress or company claim", n: "No evidence found in this search", t: "TRITONE plan — not yet built" };
  R.querySelectorAll(".t2-mx td button").forEach((b) => b.addEventListener("click", () => {
    R.querySelectorAll(".t2-mx td button.on").forEach((x) => x.classList.remove("on")); b.classList.add("on");
    const e = D.ent[+b.dataset.e], c = D.caps[+b.dataset.c], v = e.v.split(" ")[+b.dataset.c];
    const note = e.note[c[0]] || (v === "n" ? "Nothing found for this capability in the 29 Oct 2026 search; absence of evidence is not proof of absence." : v === "t" ? "Planned in this guide; see the milestone ladder." : "");
    det.style.setProperty("--tt", v === "y" ? "var(--c-ok)" : v === "p" ? "var(--c-yellow)" : v === "t" ? "var(--c-pink)" : "#c9c8c4");
    det.innerHTML = "<b>" + e.name + " · " + c[1] + "</b> — " + L[v] + ". " + note + (e.us ? "" : ' <a href="' + e.src + '" target="_blank" rel="noopener">Source</a>');
  })); })();`;
  return { html: wrap("fig-landscape", "Fig 8", "Who is building what (October 2026)", "landscape · 12 entities", inner,
    "Evidence-graded from fetched company, agency and journal pages (search run 29 Oct 2026). 'Partial' includes company claims without independent data. The matrix records what was found, not market share or quality. Gut barrier → CYP3A is not new as an assay (CN Bio, Roche IHB); TRITONE's claimable gap is the protocol that seals predictions before exposure and scores them."), script };
}

// ============================================================================================ F9 full stack
const LAYERS = [
  ["Decision and report", "Prediction vs outcome, uncertainty, flagged unsupported conclusions", "pla", "Planned", "var(--c-grey)", "Section 12: end-to-end acceptance demonstration. The report compares sealed predictions with measured outcomes and exports the full provenance."],
  ["Twin layer (PBPK / QSP)", "Body and population scaling through measured handoffs", "res", "Research", "var(--c-pink)", "Section 13 and Fig 7. In-silico result (section 13B, Fig 14): for two illustrative CYP3A substrates, measuring the unbound fraction is the most valuable single handoff (~37–39% of the uncertainty in oral F), followed by gut-wall and hepatic intrinsic clearance; measuring all inputs shrinks the 90% interval of F from ×/÷9.3 to ×/÷2.2 (high extraction)."],
  ["Models and sealed predictions", "Mechanistic transport first, AI only against a competent non-AI baseline", "pla", "Planned", "var(--c-pink)", "Sections 10–11. Every sealed prediction carries mean and additive baseline companions (2026 benchmarks show simple baselines often win)."],
  ["Data contract", "Culture ID, intervention, observed_at / available_at / forecast_at, model and bitstream versions", "pla", "Planned", "var(--c-grey)", "Section 6 data contract and Fig 6 prediction clocks. Add chip age and apical oxygen as mandatory fields (section 13A)."],
  ["Compute", "Host CPU → FPGA ternary array → analog / photonic research", "pro", "Prototype", "var(--c-blue)", "Section 7. The 16×16 ternary × INT8 array passes 204 Python tests and 24,976 RTL comparisons (re-run 29 Oct 2026). Open-flow routing on the Tang Nano 9K needs the carry-chain rewrite described in section 13B."],
  ["Acquisition and control", "Timestamps, bounded jitter, fault detection (W0)", "pla", "Planned", "var(--c-blue)", "Section 7 workloads. Determinism, not speed, is the first reason for an FPGA here."],
  ["Sensing", "Imaging, TEER / impedance, oxygen, sampled LC-MS; photonic biosensing later", "est", "Established in field", "var(--c-yellow)", "Section 5 and 6. Oxygen alone can move TEER by ~70% and Papp ~6-fold in a Caco-2 platform (2026 preprint), so apical pO₂ becomes a required measurement."],
  ["Fluidics and exposure", "Pump, wetted path, boundary ledger, recovery", "est", "Established in field", "var(--c-blue)", "Section 6 and Figs 3–4. Count drug once at the boundary; calibrate material loss in an acellular arm (section 13B shows that a model omitting device loss biases permeability by about 17%)."],
  ["Biology", "Caco-2 barrier → organoid duodenum (CYP3A) → gut–liver", "est", "Established in field", "var(--c-green)", "Section 11. Peer-reviewed chips already measure intestinal CYP3A4 (Roche IHB, Kasendra/Emulate); TRITONE's contribution is prospective prediction around them, not the assay itself."],
];
function stack() {
  const inner = `<p class="t2-lede">The full stack, top to bottom, with what exists today. Tap a layer.</p><div class="t2-stack">${LAYERS.map((l, i) => `${i ? '<div class="t2-arrow" aria-hidden="true">▲</div>' : ""}<button type="button" class="t2-layer" data-i="${i}" style="--lc:${l[4]}"><span class="n">${LAYERS.length - i}</span><span><b>${l[0]}</b><span class="d">${l[1]}</span></span><span class="chip ${l[2]}">${l[3]}</span></button>`).join("")}</div><div class="t2-detail" aria-live="polite"><span class="muted">Data flow upward; sealed predictions and the next experiment flow back down.</span></div>`;
  const script = `(() => { const R = document.getElementById("fig-stack"); if (!R) return; const L = ${JSON.stringify(LAYERS)}; const det = R.querySelector(".t2-detail");
  R.querySelectorAll(".t2-layer").forEach((b) => b.addEventListener("click", () => { R.querySelectorAll(".t2-layer.on").forEach((x) => x.classList.remove("on")); b.classList.add("on"); const l = L[+b.dataset.i]; det.style.setProperty("--tt", l[4]); det.innerHTML = "<b>" + l[0] + "</b> — " + l[5]; })); })();`;
  return { html: wrap("fig-stack", "Fig 9", "The full stack and where each layer stands", "architecture · 9 layers", inner,
    "Status chips: Established in field = demonstrated by others in peer-reviewed or commercial systems; Prototype = exists in TRITONE as tested source/RTL; Planned = specified in this guide; Research = depends on open scientific questions. Nothing here is a TRITONE wet-lab result."), script };
}

// ============================================================================================ F10 ladder
const MS = [
  ["M0", "Barrier exposure twin", 0, 0.5, "Predict net recovered receiver-side parent drug in a qualified barrier; delivery-calibrated model vs nominal dose.", "var(--c-blue)"],
  ["M1", "Mechanistic tissue twin", 0.5, 1, "Predict how CYP3A induction changes metabolite formation, with exposure and barrier state interpretable.", "var(--c-green)"],
  ["M2", "Chip-to-human, one organ", 1, 2, "Predict human clearance or gut extraction for held-out reference drugs vs conventional IVIVE and a DigiLoCS-type model.", "var(--c-green)"],
  ["M3", "Coupled first-pass twin", 3, 5, "Gut–liver(–kidney) circuit predicts oral bioavailability and plasma-curve shape vs standard PBPK.", "var(--c-yellow)"],
  ["M4", "Cell-state layer joined", 3, 6, "Virtual-cell model adapted with TRITONE data, scored against linear/additive and count baselines.", "var(--c-pink)"],
  ["M5", "Virtual population", 5, 8, "Donor panel maps tissue variability onto between-person PK or toxicity spread.", "var(--c-pink)"],
  ["M6", "Body-system twin portfolio", 7, 10, "Separate qualified contexts (oral PK, DILI, barrier toxicity), each with its own coverage statement.", "var(--c-red)"],
];
function ladder() {
  const inner = `<p class="t2-lede">Each rung is a twin claim with a decisive test. Bars are indicative planning windows from project start, not promises.</p><div class="t2-plot" data-plot></div><div class="t2-detail" aria-live="polite"><span class="muted">Tap a bar for its claim and decisive test.</span></div>`;
  const script = `(() => { const R = document.getElementById("fig-ladder"); if (!R) return; const M = ${JSON.stringify(MS)}; const host = R.querySelector("[data-plot]"), det = R.querySelector(".t2-detail");
  T2.tips(R);
  T2.responsive(host, (W) => {
    const narrow = W < 520, rowH = narrow ? 34 : 30, lw = narrow ? 92 : 190, H = 30 + M.length * rowH + 30;
    const f = T2.frame({ W, H, m: { l: lw, r: 14, t: 20, b: 30 }, x: [0, 10], y: [0, 1], xt: [0, 1, 2, 3, 4, 5, 6, 8, 10].filter((t) => !narrow || t % 2 === 0), xf: (t) => t + (t === 10 ? "+ y" : " y"), xl: "" });
    let s = f.s.replace(/<line class="base"[^>]*>/, "");
    for (const t of [1, 2, 3, 4, 5, 6, 7, 8, 9]) s += '<line class="g" x1="' + f.sx(t) + '" x2="' + f.sx(t) + '" y1="20" y2="' + (H - 30) + '"/>';
    M.forEach((m, i) => { const y = 24 + i * rowH; s += '<text class="lab" x="6" y="' + (y + rowH / 2) + '">' + m[0] + (narrow ? "" : " · " + m[1]) + '</text><rect data-i="' + i + '" data-tip="<b>' + m[0] + ' · ' + m[1] + '</b><br>' + m[4] + '" data-col="' + m[5] + '" x="' + f.sx(m[2]) + '" y="' + (y + 5) + '" width="' + Math.max(8, f.sx(m[3]) - f.sx(m[2])) + '" height="' + (rowH - 12) + '" rx="4" style="fill:' + m[5] + '"/>'; });
    s += '<text x="' + f.sx(0) + '" y="12">we are here: before M0 (no wet-lab data yet)</text><line x1="' + f.sx(0) + '" x2="' + f.sx(0) + '" y1="16" y2="' + (H - 30) + '" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:3 3"/>';
    host.innerHTML = T2.svg(W, H, s, "Milestone ladder M0 to M6 on a ten-year planning axis");
    host.querySelectorAll("rect[data-i]").forEach((r) => r.addEventListener("click", () => { const m = M[+r.dataset.i]; det.style.setProperty("--tt", m[5]); det.innerHTML = "<b>" + m[0] + " · " + m[1] + "</b> (" + m[2] + "–" + m[3] + " years) — " + m[4]; }));
  }); })();`;
  return { html: wrap("fig-ladder", "Fig 10", "The milestone ladder on a time axis", "planning · M0–M6", inner,
    "Windows follow section 13; M4–M6 depend on progress across the field. A milestone passes only when the twin beats the strongest competent non-twin comparator on untouched data."), script };
}

// ============================================================================================ F11 W5 solver
function w5fig() {
  const R = J("../insilico/w5_results.json");
  const pb = R.pbpk.schemes.filter((s) => s.noise === 0).map((s) => ({ name: s.scheme, it: s.mean_iters, rho: s.rho, L: s.levels_per_sign }));
  const chip = R.chip_fgmres;
  const data = { pb, chip, n: R.pbpk.n, solves: R.pbpk.solves_per_simulated_day, stiff: R.pbpk.stiffness_ratio, cpu: R.cpu_us_per_dense_solve, sparse: R.cpu_sparse_chip };
  const inner = `<p class="t2-lede">Can a few-level analog or ternary solver do the implicit solves inside a stiff model, if digital arithmetic cleans up after it?</p>
<div class="t2-tabs"><button type="button" data-k="pbpk" aria-pressed="true">Whole-body PBPK (15 states)</button><button type="button" data-k="chip" aria-pressed="false">Barrier-chip transport (400–6,400 unknowns)</button></div>
<div class="t2-plot" data-plot></div><div data-legend></div><p class="t2-note" data-note></p>`;
  const script = `(() => { const R = document.getElementById("fig-w5"); if (!R) return; const D = ${JSON.stringify(data)}; const host = R.querySelector("[data-plot]"), note = R.querySelector("[data-note]"), leg = R.querySelector("[data-legend]");
  let mode = "pbpk"; T2.tips(R);
  const draw = (W) => {
    const narrow = W < 520;
    if (mode === "pbpk") {
      const rows = D.pb, rowH = 30, lw = narrow ? 118 : 190, H = 26 + rows.length * rowH + 36;
      const f = T2.frame({ W, H, m: { l: lw, r: 40, t: 22, b: 34 }, x: [0, 26], y: [0, 1], xt: [0, 5, 10, 15, 20, 25], xl: "refinement sweeps per implicit solve (to 10⁻¹² residual)" });
      let s = f.s;
      rows.forEach((r, i) => { const y = 24 + i * rowH; const col = r.name.includes("trit") ? "var(--c-pink)" : "var(--c-blue)";
        s += '<text class="lab" x="' + (lw - 8) + '" y="' + (y + 17) + '" text-anchor="end">' + r.name.replace(" (Zuo et al.)", "*") + '</text><rect data-tip="<b>' + r.name + '</b><br>' + r.L + ' levels per sign<br>contraction ρ = ' + r.rho.toFixed(3) + '<br>' + r.it.toFixed(1) + ' sweeps per solve, all converged" data-col="' + col + '" x="' + f.sx(0) + '" y="' + (y + 5) + '" width="' + (f.sx(r.it) - f.sx(0)) + '" height="18" rx="3" style="fill:' + col + '"/><text class="val" x="' + (f.sx(r.it) + 5) + '" y="' + (y + 18) + '">' + r.it.toFixed(1) + '</text>'; });
      host.innerHTML = T2.svg(W, H, s, "Refinement sweeps per solve by precision scheme for the PBPK model");
      leg.innerHTML = '<div class="t2-legend"><span><i style="background:var(--c-pink)"></i>trit-sliced (balanced ternary planes)</span><span><i style="background:var(--c-blue)"></i>binary multi-level cells</span><span>* the 3-bit cells of Zuo et al. 2025</span></div>';
      note.innerHTML = "<b>Every scheme converged to the float64 answer</b> (plasma AUC error ≤ 5×10⁻¹² in all 14 runs, with or without 1% analog noise). One trit plane needs ~24 sweeps; two trit planes match 3-bit cells (~12). But the model has only " + D.n + " states: a CPU factor-and-solve takes about " + D.cpu["17"].toFixed(0) + " µs here (Python), and a simulated day needs " + D.solves.toLocaleString("en-US") + " solves — there is no speed case for analog hardware at this size.";
    } else {
      const ns = [400, 1600, 6400], sch = ["1 trit plane", "2 trit planes", "3-bit cells"], gw = narrow ? 1 : 1;
      const H = 300, f = T2.frame({ W, H, m: { l: narrow ? 46 : 60, r: 12, t: 26, b: 52 }, x: [0, 3], y: [0, 260], yt: [0, 50, 100, 150, 200, 250], xt: [], yl: "sweeps or FGMRES iterations to 10⁻¹²" });
      let s = f.s; const bw = (f.sx(1) - f.sx(0)) / (sch.length * 2 + 1.5);
      ns.forEach((n, gi) => { s += '<text class="lab" x="' + f.sx(gi + 0.5) + '" y="' + (H - 30) + '" text-anchor="middle">n = ' + n.toLocaleString("en-US") + '</text>';
        sch.forEach((name, si) => { const r = D.chip.find((c) => c.n === n && c.scheme === name && c.noise === 0); if (!r) return;
          const x0 = f.sx(gi) + bw * 0.75 + si * 2 * bw, col = name.includes("trit") ? "var(--c-pink)" : "var(--c-blue)";
          const ir = Math.min(r.ir_iters, 255), fg = r.fgmres_iters;
          s += '<rect data-tip="<b>n = ' + n + ', ' + name + '</b><br>plain refinement: ' + (r.ir_ok ? r.ir_iters + ' sweeps' : 'did not converge in 200') + '" data-col="' + col + '" x="' + x0 + '" y="' + f.sy(ir) + '" width="' + (bw * 0.9) + '" height="' + (f.sy(0) - f.sy(ir)) + '" style="fill:none;stroke:' + col + ';stroke-width:1.5;stroke-dasharray:' + (r.ir_ok ? '0' : '3 2') + '"/>';
          if (!r.ir_ok) s += '<text x="' + (x0 + bw * 0.45) + '" y="' + (f.sy(ir) - 4) + '" text-anchor="middle" style="fill:var(--c-red);font-weight:700">✕</text>';
          s += '<rect data-tip="<b>n = ' + n + ', ' + name + '</b><br>FGMRES with this preconditioner: ' + fg + ' iterations, converged" data-col="' + col + '" x="' + (x0 + bw) + '" y="' + f.sy(fg) + '" width="' + (bw * 0.9) + '" height="' + (f.sy(0) - f.sy(fg)) + '" rx="2" style="fill:' + col + '"/>';
        }); });
      host.innerHTML = T2.svg(W, H, s, "Plain refinement versus FGMRES iterations for the chip transport model");
      leg.innerHTML = '<div class="t2-legend"><span><i style="background:#fff;border:1.5px solid var(--ink2)"></i>plain refinement (✕ = failed)</span><span><i style="background:var(--ink2)"></i>same solver as an FGMRES preconditioner</span><span><i style="background:var(--c-pink)"></i>trit planes</span><span><i style="background:var(--c-blue)"></i>3-bit cells</span></div>';
      note.innerHTML = "<b>Plain refinement breaks as the grid grows</b>: one trit plane fails from n = 1,600 and two trit planes at n = 6,400. Used instead as a preconditioner inside flexible GMRES, <b>every scheme converged</b> to 10⁻¹², also with 1% noise per application. The CPU baseline is strong: a sparse LU of the n = 6,400 matrix is factored once in ~" + (D.sparse["6400"].factor_us / 1000).toFixed(0) + " ms and then solves in ~" + (D.sparse["6400"].solve_us / 1000).toFixed(1) + " ms per step (Python).";
    }
  };
  const redo = T2.responsive(host, draw); T2.tabs(R, (k) => { mode = k; redo(); }); })();`;
  return { html: wrap("fig-w5", "Fig 11", "Workload W5: low-precision implicit solves", "in silico · 29 Oct 2026", inner,
    "Emulated hardware: the Jacobi-scaled matrix is quantised to the stated levels and solved exactly (idealised analog inversion, after Zuo et al. 2025); residuals are recomputed in float64. PBPK physiology uses rounded reference-adult values; drug parameters are illustrative. Code: TRITONE_figures/insilico/w5_solver.py and w5_fgmres.py."), script };
}

// ============================================================================================ F12 power
function powerfig() {
  const S = J("../insilico/studies_results.json").s2;
  const inner = `<p class="t2-lede">How many independent paired runs does the first study need, once preparation batches and a proper t-interval are included?</p><div class="t2-plot" data-plot></div>${legend([["var(--c-blue)", "ICC 0 (independent runs)", 1], ["#6aa2e8", "ICC 0.1", 1], ["#a9c8f0", "ICC 0.3", 1], ["var(--ink)", "80% power", 1]])}<p class="t2-note" data-note></p>`;
  const script = `(() => { const R = document.getElementById("fig-power"); if (!R) return; const S = ${JSON.stringify(S)}; const host = R.querySelector("[data-plot]"), note = R.querySelector("[data-note]"); T2.tips(R);
  const COL = { "0.0": "var(--c-blue)", "0.1": "#6aa2e8", "0.3": "#a9c8f0" };
  T2.responsive(host, (W) => { const H = 270, f = T2.frame({ W, H, m: { l: 46, r: 14, t: 24, b: 40 }, x: [12, 80], y: [0, 1], yt: [0, 0.2, 0.4, 0.6, 0.8, 1], yf: (v) => Math.round(v * 100) + "%", xt: [12, 20, 32, 44, 56, 68, 80], xl: "complete paired units", yl: "power" });
    let s = f.s + '<line x1="' + f.sx(12) + '" x2="' + f.sx(80) + '" y1="' + f.sy(0.8) + '" y2="' + f.sy(0.8) + '" style="stroke:var(--ink);stroke-width:1;stroke-dasharray:4 3"/>';
    for (const k of ["0.3", "0.1", "0.0"]) { const pts = S.curves[k].filter((p) => p[0] >= 12); s += '<path class="s" d="' + T2.path(pts, f.sx, f.sy) + '" style="stroke:' + COL[k] + ';stroke-width:2.5"/>'; pts.forEach((p) => (s += '<circle cx="' + f.sx(p[0]) + '" cy="' + f.sy(p[1]) + '" r="6" style="fill:transparent" data-tip="<b>ICC ' + k + ', ' + p[0] + ' units</b><br>power ' + Math.round(p[1] * 100) + '%" data-col="' + COL[k] + '"/>')); }
    s += '<line x1="' + f.sx(S.normal_approx_ceil) + '" x2="' + f.sx(S.normal_approx_ceil) + '" y1="' + f.sy(0) + '" y2="' + f.sy(0.8) + '" style="stroke:var(--c-yellow-ink);stroke-width:1.5"/><text x="' + (f.sx(S.normal_approx_ceil) + 4) + '" y="' + (f.sy(0.06)) + '" style="fill:var(--c-yellow-ink)">guide\\u2019s normal approx. (' + S.normal_approx_ceil + ')</text>';
    host.innerHTML = T2.svg(W, H, s, "Simulated power against number of paired units for three intraclass correlations"); });
  const p = S.pairs_for_80pct, a = S.attempts_for_80pct_with_20pct_attrition, t = S.type1_at_margin_icc03_n32;
  note.innerHTML = "<b>Pairs for 80% power:</b> " + p["icc0.0"] + " (independent), " + p["icc0.1"] + " (ICC 0.1), " + p["icc0.3"] + " (ICC 0.3); with 20% attrition " + a["icc0.0"] + ", " + a["icc0.1"] + " and " + a["icc0.3"] + " attempted. <b>Ignoring the batches is worse than inefficient:</b> at ICC 0.3 and 32 units, a naive analysis declares success " + Math.round(t.naive_independent * 100) + "% of the time when the true benefit equals the margin, against " + Math.round(t.valid_batch_means * 100) + "% for the batch-level analysis (nominal 5%).";
  })();`;
  return { html: wrap("fig-power", "Fig 12", "How many runs the first study needs", "in silico · 29 Oct 2026", inner,
    "Monte Carlo (6,000–20,000 trials per point): paired differences with total SD 1 nmol, true benefit 0.75 nmol, useful margin 0.25 nmol, one-sided 95% t lower bound on batch means, preparation batches of four units. Planning illustration, not the chosen TRITONE sample size. Code: insilico/studies.py."), script };
}

// ============================================================================================ F13 identifiability
function identfig() {
  const S = J("../insilico/studies_results.json").s3;
  const inner = `<p class="t2-lede">Can the barrier's permeability be separated from drug lost to the device itself?</p><div class="t2-plot" data-plot></div>${legend([["var(--c-red)", "receiver samples only", 1], ["var(--c-yellow)", "+ final donor sample", 1], ["var(--c-green)", "+ acellular calibration arm", 1]])}<p class="t2-note" data-note></p>`;
  const script = `(() => { const R = document.getElementById("fig-ident"); if (!R) return; const S = ${JSON.stringify(S)}; const host = R.querySelector("[data-plot]"), note = R.querySelector("[data-note]"); T2.tips(R);
  const DS = [["receiver only", "var(--c-red)"], ["receiver+donor", "var(--c-yellow)"], ["with acellular arm", "var(--c-green)"]];
  T2.responsive(host, (W) => { const H = 270, xs = S.grid_log_fold.map((v) => Math.exp(v));
    const f = T2.frame({ W, H, m: { l: 46, r: 14, t: 24, b: 40 }, x: [-0.45, 0.45], y: [0, 6], yt: [0, 2, 4, 6], xt: [0.67, 0.8, 1, 1.25, 1.5].map(Math.log), xf: (v) => "×" + (+Math.exp(v).toFixed(2)), xl: "permeability relative to the true value", yl: "−Δ log-likelihood" });
    let s = f.s + '<line x1="' + f.sx(-0.45) + '" x2="' + f.sx(0.45) + '" y1="' + f.sy(1.92) + '" y2="' + f.sy(1.92) + '" style="stroke:var(--ink);stroke-dasharray:4 3"/><text x="' + (f.sx(0.45) - 4) + '" y="' + (f.sy(1.92) - 5) + '" text-anchor="end">95% interval threshold</text><line x1="' + f.sx(0) + '" x2="' + f.sx(0) + '" y1="' + f.sy(0) + '" y2="' + f.sy(6) + '" style="stroke:var(--grid)"/>';
    for (const [d, c] of DS) { const pr = S.designs[d].profile_fine; const pts = S.grid_fine.map((g, i) => [g, Math.min(6, pr[i])]); s += '<path class="s" d="' + T2.path(pts, f.sx, f.sy) + '" style="stroke:' + c + ';stroke-width:2.5"/>'; }
    const bx = f.sx(Math.log(1 + S.designs["receiver only"].bias_if_loss_ignored_median));
    s += '<line x1="' + bx + '" x2="' + bx + '" y1="' + f.sy(0) + '" y2="' + f.sy(5.2) + '" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:2 3"/><text x="' + (bx - 4) + '" y="' + f.sy(5.4) + '" text-anchor="end" class="val">fit that ignores loss</text><text x="' + (f.sx(0) + 4) + '" y="' + f.sy(5.4) + '" class="val">truth</text>';
    host.innerHTML = T2.svg(W, H, s, "Profile likelihood of permeability under three experimental designs"); });
  const d = S.designs;
  note.innerHTML = "<b>The dangerous error is the silent one.</b> A model that leaves out loss to the device still fits, but its permeability is " + Math.abs(Math.round(d["receiver only"].bias_if_loss_ignored_median * 100)) + "% too low — outside the 95% interval of a correctly specified fit once a donor sample or an acellular arm is added. With loss in the model, receiver samples alone give a 95% interval spanning a " + d["receiver only"].ci95_fold_width_median.toFixed(2) + "-fold range (median of 12 simulated experiments); a final donor sample narrows it to " + d["receiver+donor"].ci95_fold_width_median.toFixed(2) + "-fold, and an acellular calibration arm to " + d["with acellular arm"].ci95_fold_width_median.toFixed(2) + "-fold.";
  })();`;
  return { html: wrap("fig-ident", "Fig 13", "Separating barrier permeability from loss to the device", "in silico · 29 Oct 2026", inner,
    "Synthetic Transwell-style experiment: 0.5 mL donor at 10 µM, 1.5 mL receiver, 1.12 cm², true P = 8×10⁻⁶ cm/s, first-order loss to device material 4×10⁻⁵ s⁻¹ in both chambers, samples at 15–120 min with 5% + 0.01 µM assay error. Curves show one representative replicate. Code: insilico/studies.py."), script };
}

// ============================================================================================ F14 value of information
function voifig() {
  const S = J("../insilico/studies_results.json").s4;
  const names = Object.keys(S.archetypes);
  const inner = `<p class="t2-lede">Which single measurement shrinks the uncertainty of predicted oral bioavailability the most?</p><div class="t2-tabs">${names.map((n, i) => `<button type="button" data-k="${i}" aria-pressed="${i ? "false" : "true"}">${n.replace(" CYP3A substrate", "")}</button>`).join("")}</div><div class="t2-plot" data-plot></div><p class="t2-note" data-note></p>`;
  const script = `(() => { const R = document.getElementById("fig-voi"); if (!R) return; const S = ${JSON.stringify(S)}; const N = Object.keys(S.archetypes); const host = R.querySelector("[data-plot]"), note = R.querySelector("[data-note]"); T2.tips(R); let k = 0;
  const COL = { CLint_h: "var(--c-green)", CLint_g: "var(--c-green)", CLperm: "var(--c-blue)", fu: "var(--c-yellow)", BP: "var(--c-yellow)", Fa: "var(--c-blue)" };
  const draw = (W) => { const A = S.archetypes[N[k]], rows = A.by_input, narrow = W < 520, rowH = 32, lw = narrow ? 128 : 250, H = 24 + rows.length * rowH + 36;
    const f = T2.frame({ W, H, m: { l: lw, r: 44, t: 22, b: 34 }, x: [0, 1], y: [0, 1], xt: [0, 0.25, 0.5, 0.75, 1], xf: (v) => Math.round(v * 100) + "%", xl: narrow ? "share of uncertainty removed" : "share of the uncertainty (variance of log F) removed by measuring it" });
    let s = f.s; rows.forEach((r, i) => { const y = 24 + i * rowH, v = Math.max(0, r.var_share_removed);
      s += '<text class="lab" x="' + (lw - 8) + '" y="' + (y + 18) + '" text-anchor="end">' + (narrow ? r.input.replace("CLint_h", "CLint liver").replace("CLint_g", "CLint gut").replace("CLperm", "permeability") : r.label) + '</text><rect data-tip="<b>' + r.label + '</b><br>measured: 90% interval of F becomes ×/÷' + r.fold90.toFixed(2) + '" data-col="' + COL[r.input] + '" x="' + f.sx(0) + '" y="' + (y + 6) + '" width="' + (f.sx(v) - f.sx(0)) + '" height="18" rx="3" style="fill:' + COL[r.input] + '"/><text class="val" x="' + (f.sx(v) + 5) + '" y="' + (y + 19) + '">' + Math.round(v * 100) + '%</text>'; });
    host.innerHTML = T2.svg(W, H, s, "Share of uncertainty in oral bioavailability removed by measuring each input");
    note.innerHTML = "<b>" + N[k] + "</b>: F ≈ " + A.F_point.toFixed(2) + " (Fg " + A.Fg_point.toFixed(2) + ", Fh " + A.Fh_point.toFixed(2) + "). With every input predicted, the 90% interval of F is ×/÷" + A.fold90_predicted.toFixed(2) + "; with every input measured on chips, ×/÷" + A.fold90_all_measured.toFixed(2) + ". For both drugs the unbound fraction is the most valuable single measurement; gut-wall and hepatic clearance swap places between them, so the measurement plan should be chosen per drug."; };
  const redo = T2.responsive(host, draw); T2.tabs(R, (x) => { k = +x; redo(); }); })();`;
  return { html: wrap("fig-voi", "Fig 14", "Which handoff is worth measuring", "in silico · 29 Oct 2026", inner,
    "F = Fa·Fg·Fh with the Qgut model for the gut wall and the well-stirred model for the liver (Qh 90 L/h, Qvilli 18 L/h). Inputs are log-normal: 'predicted' uncertainty ×/÷2–3 for clearances, ×/÷2 for unbound fraction; 'measured' ×/÷1.25–1.5. Archetypes and uncertainty levels are illustrative. 200,000 Monte Carlo draws. Code: insilico/studies.py."), script };
}

// ============================================================================================ F15 FPGA fit
function fpgafig() {
  const H = J("../insilico/fpga_results.json");
  const inner = `<p class="t2-lede">Does the corrected 13-bit array fit the Tang Nano 9K with the open toolchain?</p><div class="t2-plot" data-plot></div>${legend([["var(--c-blue)", "LUT4 logic cells"], ["var(--c-green)", "ALU (carry-chain) cells"], ["var(--ink)", "device capacity", 1]])}<p class="t2-note" data-note></p>`;
  const script = `(() => { const R = document.getElementById("fig-fpga"); if (!R) return; const D = ${JSON.stringify(H)}; const host = R.querySelector("[data-plot]"), note = R.querySelector("[data-note]"); T2.tips(R);
  T2.responsive(host, (W) => { const rows = D.designs, narrow = W < 520, rowH = 50, lw = narrow ? 118 : 250, Ht = 24 + rows.length * rowH + 40;
    const f = T2.frame({ W, H: Ht, m: { l: lw, r: 50, t: 22, b: 36 }, x: [0, 1.5], y: [0, 1], xt: [0, 0.5, 1, 1.5], xf: (v) => Math.round(v * 100) + "%", xl: "share of GW1NR-9 capacity (8,640 LUT4 · 6,480 ALU)" });
    let s = f.s + '<line x1="' + f.sx(1) + '" x2="' + f.sx(1) + '" y1="18" y2="' + (Ht - 36) + '" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 3"/>';
    rows.forEach((r, i) => { const y = 24 + i * rowH, lu = r.lut4 / D.cap.lut4, al = r.alu / D.cap.alu;
      s += '<text class="lab" x="' + (lw - 8) + '" y="' + (y + 18) + '" text-anchor="end">' + r.name + '</text><text x="' + (lw - 8) + '" y="' + (y + 34) + '" text-anchor="end">' + (narrow ? "" : r.status) + '</text>';
      s += '<rect data-tip="<b>' + r.name + '</b><br>' + r.lut4.toLocaleString("en-US") + ' LUT4 (' + Math.round(lu * 100) + '%)<br>' + r.status + '" data-col="var(--c-blue)" x="' + f.sx(0) + '" y="' + (y + 4) + '" width="' + (f.sx(Math.min(1.5, lu)) - f.sx(0)) + '" height="16" rx="3" style="fill:var(--c-blue)"/><text class="val" x="' + (f.sx(Math.min(1.5, lu)) + 4) + '" y="' + (y + 16) + '">' + Math.round(lu * 100) + '%</text>';
      s += '<rect data-tip="<b>' + r.name + '</b><br>' + r.alu.toLocaleString("en-US") + ' ALU (' + Math.round(al * 100) + '%)" data-col="var(--c-green)" x="' + f.sx(0) + '" y="' + (y + 23) + '" width="' + (f.sx(al) - f.sx(0)) + '" height="12" rx="3" style="fill:var(--c-green)"/><text class="val" x="' + (f.sx(al) + 4) + '" y="' + (y + 33) + '">' + Math.round(al * 100) + '%</text>'; });
    host.innerHTML = T2.svg(W, Ht, s, "FPGA resource use for three versions of the array"); });
  note.innerHTML = D.note; })();`;
  return { html: wrap("fig-fpga", "Fig 15", "Fitting the corrected array on the Tang Nano 9K", "open toolchain · 29 Oct 2026", inner,
    "Yosys " + H.tools.yosys + " (synth_gowin) and nextpnr-himbaechel with Apycula " + H.tools.apycula + ", device GW1NR-LV9QN88PC6/I5. Open-flow counts are estimates; the bitstream on the board was built with Gowin EDA, which maps adders differently. Timing from the open flow is not sign-off. Code and logs: TRITONE_figures/hardware/."), script };
}

export function build2d() {
  const figs = { landscape: landscape(), stack: stack(), ladder: ladder(), w5: w5fig(), power: powerfig(), ident: identfig(), voi: voifig(), fpga: fpgafig() };
  const script = T2LIB + Object.values(figs).map((f) => f.script).join("\n");
  return { figs, script, css: CSS2D };
}

// Fig: a twin is a chain of measured handoffs — six scale stations piped in a cascade.
// Each handoff carries an inline meter. Take a meter out and the line is joined by a plain spool:
// nothing measured there, and the output dial's prediction band widens. The widening is computed
// from a stated toy assumption (independent log-normal factors), not from any real twin.
import { k, G, A, S, L, D, frame, makeFigure, basePlate, needleD } from "./core.mjs";

const PLATE = { x: -116, y: -50, w: 186, d: 104, r: 8 };
const BW = 24, BD = 20, BH = 18, PZ = 10, PR = 1.8, FL = 3.2;
const ST = [
  { n: "molecule", x: -44, y: -24 }, { n: "cell", x: 0, y: -24 }, { n: "tissue", x: 44, y: -24 },
  { n: "organ", x: 44, y: 24 }, { n: "body", x: 0, y: 24 }, { n: "population", x: -44, y: 24 },
];
const OUT = [-90, 24], OUT_R = 15, OUT_Z = 16, OUT_H = 6;
const MB = 9; // meter box size
const LINKS = [[0, 1, "x"], [1, 2, "x"], [2, 3, "y"], [3, 4, "x"], [4, 5, "x"]];
// Toy uncertainty model: output = product of five handed-on factors, each log-normal and independent.
// Measured handoff: log-SD 0.2 (90% ×/÷1.39). Assumed (scaled from another system): log-SD 0.7 (×/÷3.2).
const SIG = { measured: 0.2, assumed: 0.7 };

const planOf = (s) => ({ x: s.x - BW / 2, y: s.y - BD / 2, w: BW, d: BD, r: 2 });
const BOUNDS = [...k.boxCorners(PLATE, -15, 0), [-44, -24, BH + 16], [0, 24, BH + 22], [-90, 24, 24]];

function linkGeom([a, b, axis]) {
  const sa = ST[a], sb = ST[b];
  const dir = axis === "x" ? [Math.sign(sb.x - sa.x), 0, 0] : [0, Math.sign(sb.y - sa.y), 0];
  const pa = axis === "x" ? [sa.x + dir[0] * BW / 2, sa.y, PZ] : [sa.x, sa.y + dir[1] * BD / 2, PZ];
  const pb = axis === "x" ? [sb.x - dir[0] * BW / 2, sb.y, PZ] : [sb.x, sb.y - dir[1] * BD / 2, PZ];
  return { dir, pa, pb, mid: [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, PZ], u: axis === "x" ? [0, 1, 0] : [1, 0, 0] };
}
const MIDS = LINKS.map((l) => linkGeom(l).mid);

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -108, y: -42, w: 28, d: 11, r: 1 } });

  // Stations: a block each (green: biological scale), with a top that says what scale it is.
  ST.forEach((s, i) => {
    const plan = planOf(s);
    sc.slab(`st${i}.block`, plan, 0, BH, { tone: "mid" }, { steps: 3, bevel: 0.6, tint: "bio", extra: L(k.sideSeam(plan, 5, P, 3), { tone: "faint" }) + D(k.corners(plan, 2.4).map(([x, y]) => at([x, y, BH])), { size: 0.4 }) });
  });
  const top = BH;
  // 1 molecule: a ball on a pin (blue: the drug itself).
  sc.cyl("st0.pin", ST[0].x, ST[0].y, 1.2, top, 6, { tone: "mid" }, { steps: 14 });
  sc.ball("st0.ball", [ST[0].x, ST[0].y, top + 6 + 5.4], 5.6, { tone: "hi" }, { tint: "drug" });
  // 2 cell: a well plate.
  const WP = { x: ST[1].x - 9, y: ST[1].y - 6.5, w: 18, d: 13, r: 1.2 };
  sc.slab("st1.plate", WP, top, 3, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.3, extra: L([-6, 0, 6].flatMap((dx) => [-3, 3].map((dy) => k.ring(ST[1].x + dx, ST[1].y + dy, 2, top + 3, P, 18))).join(""), { tone: "lo" }) });
  // 3 tissue: a chip with a channel.
  const CH = { x: ST[2].x - 9, y: ST[2].y - 5, w: 18, d: 10, r: 1 };
  sc.slab("st2.chip", CH, top, 2.6, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.3, extra: L(k.onTop([[CH.x + 4.2, ST[2].y], [CH.x + 7, ST[2].y], [CH.x + 7, ST[2].y - 2.4], [CH.x + 11, ST[2].y - 2.4], [CH.x + 11, ST[2].y], [CH.x + 13.8, ST[2].y]], top + 2.6, P), { tone: "lo" }) + L(k.ring(CH.x + 3, ST[2].y, 1.2, top + 2.6, P, 12) + k.ring(CH.x + 15, ST[2].y, 1.2, top + 2.6, P, 12), { tone: "lo" }) });
  // 4 organ circuit: two chips bridged.
  for (const dx of [-5.5, 5.5]) sc.slab(`st3.chip${dx}`, { x: ST[3].x + dx - 4, y: ST[3].y - 6, w: 8, d: 12, r: 1 }, top, 2.6, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.3, extra: L(k.ring(ST[3].x + dx, ST[3].y, 2, top + 2.6, P, 16), { tone: "lo" }) });
  sc.slab("st3.bridge", { x: ST[3].x - 1.5, y: ST[3].y - 1.5, w: 3, d: 3, r: 0.6 }, top + 2.6, 1.6, { tone: "mid" }, { steps: 2, bevel: 0 });
  // 5 body: a tank with a cap.
  sc.cyl("st4.tank", ST[4].x, ST[4].y, 7.4, top, 15, { tone: "hi", crease: "lo" }, { steps: 40, extra: L(k.sideArc(ST[4].x, ST[4].y, 7.4, top + 5, P, 30) + k.sideArc(ST[4].x, ST[4].y, 7.4, top + 10, P, 30), { tone: "faint" }) });
  sc.cyl("st4.cap", ST[4].x, ST[4].y, 4, top + 15, 2.4, { tone: "mid" }, { steps: 24 });
  // 6 population: a row of five vials of different fill (variability between individuals).
  [-8, -4, 0, 4, 8].forEach((dx, j) => sc.cyl(`st5.vial${j}`, ST[5].x + dx, ST[5].y, 1.7, top, 9 + (j % 2) * 2, { tone: "hi", crease: "lo" }, { steps: 14 }));

  // Handoff pipes (magenta: each pipe is a model) with inline meters (yellow) over a plain spool (red when exposed).
  LINKS.forEach((l, i) => {
    const { dir, pa, pb, mid, u } = linkGeom(l);
    const Fa = frame(pa, dir, u, [0, 0, 1]);
    const Fb = frame(pb, dir.map((v) => -v), u, [0, 0, 1]);
    sc.disc(`h${i}.flA`, Fa, 0, 1.4, FL, { tone: "mid" }, { tint: "model" });
    sc.disc(`h${i}.flB`, Fb, 0, 1.4, FL, { tone: "mid" }, { tint: "model" });
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    const g0 = len / 2 - MB / 2, g1 = len / 2 + MB / 2;
    sc.route(`h${i}.pipe`, [G.add3(pa, G.mul3(dir, 1.4)), G.add3(pb, G.mul3(dir, -1.4))], PR, { gaps: [[g0 - 1.4, g1 - 1.4]], maxLength: 30, tint: "model" });
    const Fm = frame(G.add3(pa, G.mul3(dir, g0)), dir, Fa.u, Fa.v);
    const spool = S(G.disc(0, 0.8, PR + 1.2, Fm, P), { tone: "mid" }) + S(G.disc(0.8, MB - 0.8, PR, Fm, P), { tone: "hi", crease: "lo" }) + S(G.disc(MB - 0.8, MB, PR + 1.2, Fm, P), { tone: "mid" });
    const box = { x: mid[0] - MB / 2, y: mid[1] - MB / 2, w: MB, d: MB, r: 1 };
    const rt = k.radialTicks(mid[0], mid[1], 3.2, 8, 4, PZ + 6.6, [0.7, 1.2], P, -0.75 * Math.PI, 1.5 * Math.PI);
    const meter = S(k.slabOf(box, 0, PZ + 5, P, 2, 0.4), { tone: "mid" })
      + S(k.cylinder(mid[0], mid[1], 3.6, PZ + 5, 1.6, P, 28, 0.3), { tone: "hi", crease: "lo" })
      + L(rt.minor + rt.major, { tone: "lo" })
      + `<path class="iso-line" data-tone="hi" data-free="" d="${needleD(mid[0], mid[1], 2.4, 0.8, 0.2, PZ + 6.8, P)}"/>`;
    sc.put(`h${i}.meter`, [mid[0], mid[1], PZ], `<g data-part="h${i}"><g class="t-limit">${spool}</g><g class="tw-meter t-meas" style="transition:opacity 300ms">${meter}</g></g>`, [A.slab(box, 0, PZ + 6.6, { name: `h${i}.meter`, owner: `h${i}.pipe` }, 2)]);
  });

  // Output dial on a pedestal (magenta: the twin's prediction) with the prediction band edges.
  sc.slab("out.ped", { x: OUT[0] - 10, y: OUT[1] - 10, w: 20, d: 20, r: 2 }, 0, OUT_Z, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam({ x: OUT[0] - 10, y: OUT[1] - 10, w: 20, d: 20, r: 2 }, 5, P, 3), { tone: "faint" }) });
  const t = k.radialTicks(OUT[0], OUT[1], OUT_R - 2, 30, 5, OUT_Z + OUT_H, [1.2, 2.6], P, -0.75 * Math.PI, 1.5 * Math.PI);
  sc.cyl("out.dial", OUT[0], OUT[1], OUT_R, OUT_Z, OUT_H, { tone: "hi", crease: "lo" }, { steps: 64, bevel: 0.8, tint: "model", extra: L(k.knurl(OUT[0], OUT[1], OUT_R, OUT_Z + OUT_H - 3, OUT_Z + OUT_H, 60, P, 0.3), { tone: "lo" }) + L(k.sideArc(OUT[0], OUT[1], OUT_R, OUT_Z + OUT_H - 3, P, 40), { tone: "faint" }) + L(k.ring(OUT[0], OUT[1], OUT_R - 2, OUT_Z + OUT_H, P, 64), { tone: "lo" }) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) + L(k.ring(OUT[0], OUT[1], 1.4, OUT_Z + OUT_H, P, 16), { tone: "mid" }) });

  const z = OUT_Z + OUT_H + 0.2;
  return `<g data-n="out.band"><path data-part="band" class="iso-line" data-free="" d="${band(OUT[0], OUT[1], OUT_R - 4.2, z, 0.16, P)}" style="stroke:var(--role-model);stroke-width:2"/><path class="iso-line" data-tone="hi" data-free="" data-part="needle" d="${needleD(OUT[0], OUT[1], OUT_R - 4.2, 2.6, 0, z, P)}" style="stroke-width:1.1"/></g>`;
}

// Two band edges on the output dial, at ±w radians around the central estimate (angle 0).
function band(x, y, r, z, w, P) {
  const edge = (a) => lineOnTop([x + Math.sin(a) * r * 0.35, y - Math.cos(a) * r * 0.35], [x + Math.sin(a) * r, y - Math.cos(a) * r], z, P);
  return edge(-w) + edge(w);
}

const LIVE = `
const NAMES = ["molecule→cell", "cell→tissue", "tissue→organ", "organ→body", "body→population"];
const WHAT = ["unbound intracellular concentration", "pathway activity / response", "clearance and permeability", "organ CL, F and Kp (declared scaling)", "parameter distributions across people"];
const present = [true, true, true, true, true];
let wv = { x: 0, v: 0 }, last$ = "", shownKey = "";
const box = ROOT.querySelector(".tri-chartbox");
const sigma = () => Math.sqrt(present.reduce((s, p) => s + (p ? SIG.measured : SIG.assumed) ** 2, 0));
const fold = (s) => Math.exp(1.645 * s);
const angleOf = (s) => 0.35 * s;
legend(box, [{ color: "var(--role-meas)", label: "handoff measured (×/÷" + fold(SIG.measured).toFixed(2) + ")" }, { color: "var(--role-limit)", label: "handoff assumed (×/÷" + fold(SIG.assumed).toFixed(2) + ")" }, { color: "var(--role-model)", label: "twin output, 90% interval" }, { color: "#c9c8c4", label: "output if all five measured" }]);
function drawChart() {
  const rects = [];
  present.forEach((p, i) => { const s = p ? SIG.measured : SIG.assumed; rects.push({ x0: i + 0.18, x1: i + 0.82, y0: 1, y1: fold(s), color: p ? "var(--role-meas)" : "var(--role-limit)", title: NAMES[i] + ": " + (p ? "measured" : "assumed") + " — 90% factor ×/÷" + fold(s).toFixed(2) }); });
  const all = fold(SIG.measured * Math.sqrt(5)), now = fold(sigma());
  rects.push({ x0: 5.18, x1: 5.5, y0: 1, y1: all, color: "#c9c8c4", title: "output with all five measured: ×/÷" + all.toFixed(2) });
  rects.push({ x0: 5.5, x1: 5.82, y0: 1, y1: now, color: "var(--role-model)", title: "output now: ×/÷" + now.toFixed(2) });
  chart(box, {
    x: [0, 6], y: [1, 14], xTicks: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], xFmt: (v) => ["mol→cell", "cell→tis", "tis→org", "org→body", "body→pop", "OUTPUT"][Math.floor(v)],
    yTicks: [1, 2, 4, 6, 8, 10, 12, 14], yFmt: (v) => "×" + v, xLabel: "handoff (toy model: independent log-normal factors)", yLabel: "90% interval (×/÷)", rects,
    aria: "Bars: the 90% uncertainty factor for each of five handoffs, and for the twin's output. Measured handoffs are ×/÷1.39; assumed ones ×/÷3.16. The output factor combines them in quadrature on the log scale.",
    tip: (x) => { const i = Math.max(0, Math.min(5, Math.floor(x))); if (i === 5) return "<b>Twin output</b><br>now ×/÷" + fold(sigma()).toFixed(2) + "<br>all measured ×/÷" + fold(SIG.measured * Math.sqrt(5)).toFixed(2); return "<b>" + NAMES[i] + "</b><br>hands on: " + WHAT[i] + "<br>" + (present[i] ? "measured" : "assumed") + " · ×/÷" + fold(present[i] ? SIG.measured : SIG.assumed).toFixed(2); },
  });
}
function redraw() {
  present.forEach((p, i) => { const g = part("h" + i); const m = g && g.querySelector(".tw-meter"); if (m) m.style.opacity = p ? "1" : "0"; });
  const b = part("band"); if (b) b.setAttribute("d", band(OUT[0], OUT[1], R, Z, wv.x, P));
  const miss = present.map((p, i) => (p ? null : NAMES[i])).filter(Boolean);
  const f = fold(sigma());
  say((5 - miss.length) + " of 5 handoffs measured · output ×/÷" + f.toFixed(2),
    miss.length === 0 ? "Every handoff is measured, so the output's 90% interval is ×/÷" + f.toFixed(2) + " (toy numbers). Click a yellow meter, or press 1–5, to take one out."
    : "Unmeasured: " + miss.join(", ") + ". Those joins rest on assumption (red spool), and the output interval widens to ×/÷" + f.toFixed(2) + ". One assumed handoff costs more than all five measured ones together.");
  syncSlider(miss.length, String(miss.length));
  const key = present.join();
  if (key !== shownKey) { shownKey = key; drawChart(); }
  const text = miss.length ? "Unmeasured: " + miss.join(", ") : "All five handoffs measured";
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuetext", text); }
}
function step(dt, calm) {
  if (touring) {
    clock += dt;
    const c = clock % 9, want = [true, true, true, true, true];
    if (c > 1.2) want[2] = false;
    if (c > 2.6) want[4] = false;
    if (c > 4.0) want[0] = false;
    if (c > 7.2) want.fill(true);
    want.forEach((v, i) => (present[i] = v));
  }
  const target = angleOf(sigma());
  if (calm) { wv.x = target; wv.v = 0; } else { const om = 1 / 0.3; wv.v += (om * om * (target - wv.x) - 2 * om * wv.v) * dt; wv.x += wv.v * dt; if (Math.abs(target - wv.x) < 1e-4 && Math.abs(wv.v) < 1e-4) { wv.x = target; wv.v = 0; } }
  redraw();
  return wv.x !== target;
}
function toggle(i) { takeOver(); present[i] = !present[i]; run(); }
function steer(v) { const n = Math.round(v); present.fill(true); for (let i = 0; i < n; i++) present[[2, 4, 0, 1, 3][i]] = false; takeOver(); run(); }
// Click (not drag) toggles the meter nearest the pointer; spots follow the current viewpoint.
const spots = () => MIDS.map((m) => iso([m[0], m[1], PZ + 6], P));
const toVB = (e) => { const b = svg.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * VB[0], ((e.clientY - b.top) / b.height) * VB[1]]; };
const nearest = (e) => { const [x, y] = toVB(e); let best = -1, dist = 26; spots().forEach(([sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); if (d < dist) { dist = d; best = i; } }); return best; };
stage.addEventListener("click", (e) => { if (stage.dataset.dragged === "1") return; const i = nearest(e); if (i >= 0) toggle(i); });
stage.addEventListener("pointermove", (e) => { if (stage.dataset.dragged !== "1") stage.style.cursor = nearest(e) >= 0 ? "pointer" : ""; });
stage.addEventListener("keydown", (e) => {
  if (/^[1-5]$/.test(e.key)) { toggle(Number(e.key) - 1); e.preventDefault(); }
  if (e.key === "Home") { takeOver(); present.fill(true); run(); e.preventDefault(); }
});
if (still.matches) touring = false;
wv.x = angleOf(sigma());
redraw();
`;

export const FIG = makeFigure({
  id: "fig-twin", W: 600, H: 380, view: [66, 30], bounds: BOUNDS, geometry,
  label: "Six green station blocks in a U on a bench plate, joined in order by magenta pipes: molecule, cell, tissue along the back row, then organ circuit, body and population along the front. Each of the five pipes carries a yellow inline meter. When a meter is taken out, a red plain spool joins the pipe instead, and the band on the magenta output dial at the front left widens.",
  fig: "Fig 7", title: "Measured handoffs", hint: "Click a meter or press 1–5", readout: "5 of 5 handoffs measured",
  role: "group", aria: "Twin handoffs: press 1 to 5 to take a meter out or put it back; Home restores all",
  keys: [
    { role: "bio", label: "Scale stations: molecule → population" },
    { role: "model", label: "Pipes and output dial: models and the twin's prediction" },
    { role: "meas", label: "Inline meter: the handoff is measured" },
    { role: "limit", label: "Plain spool: the handoff is assumed" },
  ],
  caption: "Proposed architecture. Each pipe is a model and each meter an independent measurement of the quantity it hands on: unbound intracellular concentration, pathway activity, clearance and permeability, organ CL, F and Kp with a declared scaling rule, and parameter distributions. A handoff that is never measured joins two scales by assumption. Band widths come from the toy model below, not from any real twin. Data assimilation runs both ways (sections 8 and 10).",
  control: { label: "Meters removed", min: 0, max: 5, step: 1, value: 0, text: "0" },
  chartTitle: "How each handoff's uncertainty reaches the output",
  what: "Toy model, stated so it can be checked: if the output is a product of five independent log-normal factors, log-SDs add in quadrature, σ_out = √Σσᵢ². With σ = 0.2 for a measured handoff and 0.7 for an assumed one, all-measured gives ×/÷2.09 (90%); one assumed gives ×/÷3.77; three assumed ×/÷7.75. Correlated errors or nonlinear coupling would change these numbers.",
  consts: `const OUT = ${JSON.stringify(OUT)}, R = ${OUT_R - 4.2}, Z = ${OUT_Z + OUT_H + 0.2}, PZ = ${PZ}, VB = [600, 380];\nconst SIG = ${JSON.stringify(SIG)}, MIDS = ${JSON.stringify(MIDS)};\nconst band = ${band.toString()};`,
  live: LIVE,
  brief: { shows: "A twin is only as good as the handoffs between scales that are actually measured.", key: "All five measured: 90% interval ×/÷2.09. One assumed: ×/÷3.77 (toy model).", try: "Tap a yellow meter to remove it and watch the output band widen." },
  callouts: [
    { at: [ST[0].x, ST[0].y, BH + 11], p: "st0", short: "binding, unbound fraction" },
    { at: [ST[1].x, ST[1].y, BH + 3], p: "st1", short: "cell assays" },
    { at: [ST[2].x, ST[2].y, BH + 3], p: "st2", short: "tissue chip" },
    { at: [ST[3].x, ST[3].y, BH + 3], p: "st3", short: "linked organ chips" },
    { at: [ST[4].x, ST[4].y, BH + 15], p: "st4", short: "PBPK body model" },
    { at: [ST[5].x, ST[5].y, BH + 10], p: "st5", short: "between-person variability" },
    { at: [MIDS[2][0], MIDS[2][1], PZ + 7], p: "h2", short: "a metered handoff" },
    { at: [OUT[0], OUT[1], OUT_Z + OUT_H], p: "out", short: "prediction and its band" },
  ],
  info: {
    "st0": ["Molecule", "Drug structure and physicochemistry; binding and unbound fraction.", "drug"],
    "st1": ["Cell", "Cell-based assays: uptake, target engagement, pathway response.", "bio"],
    "st2": ["Tissue", "Tissue-on-chip: barrier permeability, local clearance.", "bio"],
    "st3": ["Organ circuit", "Linked organ chips: organ clearance, bioavailability, partitioning.", "bio"],
    "st4": ["Body", "Whole-body physiologically based model (PBPK/QSP).", "bio"],
    "st5": ["Population", "Variability between individuals: parameter distributions.", "bio"],
    "h0": ["Handoff molecule → cell", "Hands on unbound intracellular concentration. Yellow meter: measured; red spool: assumed.", "meas"],
    "h1": ["Handoff cell → tissue", "Hands on pathway activity / response.", "meas"],
    "h2": ["Handoff tissue → organ", "Hands on clearance and permeability.", "meas"],
    "h3": ["Handoff organ → body", "Hands on organ CL, F and Kp under a declared scaling rule.", "meas"],
    "h4": ["Handoff body → population", "Hands on parameter distributions across people.", "meas"],
    "out": ["Output dial", "The twin's prediction. Band edges: its 90% interval under the toy model.", "model"],
    "stand": ["Bench plate", "Mounting plate."],
  },
});

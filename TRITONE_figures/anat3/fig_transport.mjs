// Fig 4: equilibration changes the apparent slope — a side-by-side diffusion cell.
// Two half-cells clamped round a cell-covered membrane; the fluid tint and a dial on each sampling port
// follow concentration, and a timer sets elapsed time in the exact closed two-compartment model.
import { k, G, L, D, frame, makeFigure, basePlate, dialFace, needleD, knob } from "./core.mjs";

const PLATE = { x: -104, y: -46, w: 208, d: 104, r: 8 };
const BASE = { x: -74, y: -26, w: 148, d: 50, r: 4 }, BASE_H = 12;
const ZC = 36, RB = 15, PORT_S = 30, PORT_R = 3.5, PORT_TOP = ZC + 38;
const GAUGE_R = 12.5, GAUGE_H = 7, GAUGE_TOP = PORT_TOP + 2.4 + GAUGE_H;
const CLOCK = [-4, 35], CLOCK_R = 9, CON = { x: -22, y: 25.5, w: 44, d: 19.5, r: 3 }, CON_H = 10;
// Synthetic example from the guide: equal 1 mL compartments, 10 µM donor, 1 cm², P = 1e-6 m/s.
const MODEL = { C0: 10, k: 2e-4, APC0: 1e-3, T_MAX: 180 }; // k in 1/s; A·P·C0 in nmol/s
const GAUGE_FROM = -0.75 * Math.PI, GAUGE_SPAN = 1.5 * Math.PI;

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -94, y: -39, w: 26, d: 11, r: 1 } });
  sc.slab("stir.base", BASE, 0, BASE_H, { tone: "mid" }, { steps: 5, bevel: 0.8, extra: L(k.sideSeam(BASE, 4, P, 5), { tone: "faint" }) });
  for (const x of [-34, 34]) {
    sc.cyl(`stir.puck${x}`, x, 0, 16, BASE_H, 1.6, { tone: "hi", crease: "lo" }, { steps: 48, extra: L(k.ring(x, 0, 12, BASE_H + 1.6, P, 48), { tone: "faint" }) });
    const Fk = frame([x + Math.sign(x) * 14, BASE.y + BASE.d, 6], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    sc.disc(`stir.neck${x}`, Fk, 0, 1.6, 2, { tone: "mid", crease: "none" });
    sc.disc(`stir.knob${x}`, Fk, 1.6, 5.6, 3.4, { tone: "mid" }, { extra: L(G.ribsOf(Fk, 1.6, 5.6, 3.4, 18, P, { seams: true }), { tone: "lo" }) });
  }
  sc.slab("con.box", CON, 0, CON_H, { tone: "mid" }, { steps: 4, bevel: 0.6, extra: D(k.corners(CON, 2.6).map(([x, y]) => at([x, y, CON_H])), { size: 0.4 }), tint: "meas" });
  dialFace(sc, "con.clock", CLOCK, CLOCK_R, CON_H, 4, { ticks: 36, every: 3, crown: false });
  knob(sc, "con.knob", [CON.x + CON.w - 8, CON.y + 9.5], 3.6, CON_H, 5);
  for (const side of [-1, 1]) {
    const tag = side < 0 ? "donor" : "receiver";
    const F = frame([0, 0, ZC], [side, 0, 0], [0, 1, 0], [0, 0, 1]);
    const cx = side * 34;
    sc.slab(`${tag}.cradle`, { x: cx - 9, y: -7, w: 18, d: 14, r: 1.5 }, BASE_H + 1.6, ZC - RB - BASE_H - 1.6, { tone: "mid" }, { steps: 3, bevel: 0.4 });
    sc.disc(`${tag}.flange`, F, 0.5, 4.5, 20, { tone: "hi", crease: "lo" });
    const jaw = [[-23, -23], [23, -23], [23, 23], [-23, 23]];
    sc.fprism(`${tag}.jaw`, F, jaw, 4.5, 7.5, { tone: "mid" }, {
      extra: D([[-16.5, -21], [16.5, -21], [16.5, 21], [-16.5, 21]].map(([u, v]) => k.iso(G.pointOf(F, 7.5, 0, 0).map((c, i) => c + F.u[i] * u + F.v[i] * v), P)), { size: 0.4 }),
    });
    // Glass body and end window: their fluid tint is set live from the concentration.
    sc.disc(`${tag}.body`, F, 7.5, 50, RB, { tone: "hi", crease: "lo" }, { part: `fluid-${tag}`, extra: L(G.arcOf(F, 18, RB, P), { tone: "faint" }) + L(G.arcOf(F, 42, RB, P), { tone: "faint" }) });
    sc.disc(`${tag}.bead`, F, 50, 53, RB + 1.2, { tone: "mid" });
    sc.disc(`${tag}.window`, F, 53, 54.6, RB - 3, { tone: "hi", crease: "lo" }, { part: `fluidw-${tag}`, extra: L(G.circleOf(F, 54.6, RB - 6, P), { tone: "faint" }) });
    for (const s of [16, 44]) {
      const Fn = frame(G.pointOf(F, s, 0, 0), [0, 1, 0], [1, 0, 0], [0, 0, 1]);
      const r0 = Math.sqrt(RB * RB - 2.4 * 2.4) + 0.05;
      sc.disc(`${tag}.nozzle${s}`, Fn, r0, r0 + 5, 2.4, { tone: "mid" });
      sc.disc(`${tag}.barb${s}`, Fn, r0 + 5, r0 + 7, 3, { tone: "mid" });
    }
    const px = side * PORT_S;
    const z0 = ZC + Math.sqrt(RB * RB - PORT_R * PORT_R) + 0.02;
    sc.cyl(`${tag}.port`, px, 0, PORT_R, z0, PORT_TOP - z0, { tone: "hi", crease: "lo" }, { steps: 24, extra: L(k.sideArc(px, 0, PORT_R, ZC + 26, P, 16), { tone: "faint" }) });
    sc.cyl(`${tag}.collar`, px, 0, 5, PORT_TOP, 2.4, { tone: "mid" }, { steps: 28 });
    dialFace(sc, `${tag}.gauge`, [px, 0], GAUGE_R, PORT_TOP + 2.4, GAUGE_H, { ticks: 20, every: 4, from: GAUGE_FROM, span: GAUGE_SPAN, tint: "meas" });
  }
  const FM = frame([0, 0, ZC], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  sc.disc("membrane", FM, -0.5, 0.5, 21.4, { tone: "hi", crease: "lo" }, { tint: "bio" });
  for (const [u, v] of [[-19.5, -19.5], [19.5, -19.5], [19.5, 19.5], [-19.5, 19.5]]) {
    const o = [0, u, ZC + v];
    sc.disc(`rod${u}${v}`, frame(o, [1, 0, 0], [0, 1, 0], [0, 0, 1]), -4.5, 4.5, 1.3, { tone: "mid", crease: "none" });
    for (const side of [-1, 1]) {
      const Fs = frame(o, [side, 0, 0], [0, 1, 0], [0, 0, 1]);
      sc.disc(`nut${u}${v}${side}`, Fs, 7.5, 9.6, 2.5, { tone: "mid" }, { steps: 6 });
      sc.disc(`stud${u}${v}${side}`, Fs, 9.6, 11, 1.3, { tone: "mid", crease: "none" });
    }
  }
  return `<g data-n="donor.gauge"><path data-part="n-donor" class="iso-line" data-free="" style="stroke:var(--role-drug);stroke-width:1.6" d="${needleD(-PORT_S, 0, GAUGE_R - 4, 3, GAUGE_FROM + GAUGE_SPAN, GAUGE_TOP + 0.2, P)}"/></g>`
    + `<g data-n="receiver.gauge"><path data-part="n-receiver" class="iso-line" data-free="" style="stroke:var(--role-meas-ink);stroke-width:1.8" d="${needleD(PORT_S, 0, GAUGE_R - 4, 3, GAUGE_FROM, GAUGE_TOP + 0.2, P)}"/></g>`
    + `<g data-n="con.clock"><path data-part="n-clock" class="iso-line" data-tone="hi" data-free="" d="${needleD(CLOCK[0], CLOCK[1], CLOCK_R - 3.6, 2.4, 0, CON_H + 4.2, P)}" style="stroke-width:1.1"/></g>`;
}

const LIVE = `
let t = 60, target = 60, shown = -1;
const box = ROOT.querySelector(".tri-chartbox");
const state = (min) => { const e = Math.exp(-M.k * min * 60); return { cR: 5 * (1 - e), cD: 5 + 5 * e, nR: 5 * (1 - e), nD: 5 + 5 * e }; };
const sinkErr = (min) => (min > 0 ? (state(min).nR / (M.APC0 * min * 60) - 1) * 100 : 0);
// Fluid tint: blue mixed with white in proportion to concentration (0–10 µM).
const BLUE = [42, 120, 214];
const mixc = (w) => "rgb(" + BLUE.map((c) => Math.round(c + (255 - c) * w)).join(",") + ")";
function tint(el, c) {
  if (!el) return; const f = c / M.C0;
  el.style.setProperty("--anatomy-paper", mixc(1 - 0.32 * f)); el.style.setProperty("--anatomy-top", mixc(1 - 0.38 * f));
  [0.55, 0.45, 0.38, 0.3].forEach((d, i) => el.style.setProperty("--anatomy-shade-" + i, mixc(1 - (d + 0.1) * f - 0.06)));
}
legend(box, [{ color: "var(--role-drug)", label: "donor amount" }, { color: "var(--role-meas-ink)", label: "receiver amount (measured endpoint)" }, { color: "var(--role-model)", dash: true, label: "sink assumption: A·P·C₀·t" }, { color: "var(--tri-ink-3)", dash: true, label: "equilibrium, 5 nmol" }]);
function drawChart(m) {
  const xs = Array.from({ length: 61 }, (_, i) => i * 3);
  const s = state(m);
  chart(box, {
    x: [0, 180], y: [0, 10.5], xTicks: [0, 30, 60, 90, 120, 150, 180], yTicks: [0, 2.5, 5, 7.5, 10],
    xLabel: "elapsed time (min)", yLabel: "nmol",
    series: [
      { pts: xs.map((x) => [x, state(x).nD]), color: "var(--role-drug)" },
      { pts: xs.map((x) => [x, state(x).nR]), color: "var(--role-meas-ink)" },
      { pts: [[0, 0], [180, Math.min(10.5, M.APC0 * 180 * 60)]], color: "var(--role-model)", dash: true },
      { pts: [[0, 5], [180, 5]], color: "var(--tri-ink-3)", dash: true, width: 1 },
    ],
    points: [[m, s.nD, "var(--role-drug)", "donor " + s.nD.toFixed(3)], [m, s.nR, "var(--role-meas-ink)", "receiver " + s.nR.toFixed(3)]],
    cursor: m,
    aria: "Donor amount falls from 10 toward 5 nanomoles and receiver amount rises from 0 toward 5; the straight sink line overshoots the receiver curve more and more with time.",
    tip: (x) => { const mm = Math.max(0, Math.min(180, Math.round(x))), q = state(mm); return "<b>" + mm + " min</b><br>donor " + q.nD.toFixed(3) + " nmol<br>receiver " + q.nR.toFixed(3) + " nmol<br>sink estimate of P: " + (mm ? sinkErr(mm).toFixed(1) + "%" : "—"); },
  });
}
function redraw() {
  const s = state(t);
  const nD = part("n-donor"), nR = part("n-receiver"), nC = part("n-clock");
  if (nD) nD.setAttribute("d", needleD(-PORT_S, 0, GAUGE_R - 4, 3, FROM + SPAN * s.cD / M.C0, GAUGE_TOP + 0.2, P));
  if (nR) nR.setAttribute("d", needleD(PORT_S, 0, GAUGE_R - 4, 3, FROM + SPAN * s.cR / M.C0, GAUGE_TOP + 0.2, P));
  if (nC) nC.setAttribute("d", needleD(CLOCK[0], CLOCK[1], CLOCK_R - 3.6, 2.4, (t / M.T_MAX) * 2 * Math.PI, CLOCK_Z, P));
  tint(part("fluid-donor"), s.cD); tint(part("fluidw-donor"), s.cD); tint(part("fluid-receiver"), s.cR); tint(part("fluidw-receiver"), s.cR);
  const m = Math.round(t), sm = state(m), err = sinkErr(m);
  say(m + " min · receiver " + sm.nR.toFixed(3) + " nmol · sink Papp " + (m ? "−" + Math.abs(err).toFixed(1) + "%" : "±0%"),
    m === 0 ? "Start: all 10 nmol is in the donor (blue). Nothing has crossed the cell layer yet."
    : "At " + m + " min the donor holds " + sm.nD.toFixed(2) + " µM and the receiver " + sm.nR.toFixed(2) + " µM. The receiver is " + Math.round((sm.nR / 5) * 100) + "% of the way to equilibrium, so a straight-line (sink) slope underestimates P by " + Math.abs(err).toFixed(1) + "%.");
  syncSlider(m, m + " min");
  if (m !== shown) { shown = m; drawChart(m); stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", m + " minutes: receiver " + sm.nR.toFixed(3) + " nanomoles, donor " + sm.nD.toFixed(3)); }
}
const tourAt = (c) => { c = c % 14; return c < 1 ? 0 : c < 10 ? Math.min(180, (c - 1) * 20) : c < 12 ? 180 : 60; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.25));
  if (Math.abs(target - t) < 0.05) t = target;
  redraw();
  return t !== target;
}
function steer(v) { target = clamp(v, 0, M.T_MAX); takeOver(); }
stage.addEventListener("keydown", (e) => {
  let to = null; const st = e.shiftKey ? 30 : 5;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + st;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - st;
  if (e.key === "Home") to = 0; if (e.key === "End") to = M.T_MAX;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) touring = false;
redraw();
`;

export const KEEP_ORIGINAL = "The same model as a concentration–time plot";
export const FIG = makeFigure({
  id: "fig-transport", W: 600, H: 380, view: [34, 30],
  bounds: [...k.boxCorners(PLATE, -15, 0), [0, -28, GAUGE_TOP + 2], [-PORT_S, 0, GAUGE_TOP + 2], [PORT_S, 0, GAUGE_TOP + 2]],
  geometry,
  label: "A side-by-side diffusion cell on a twin stirrer. Two glass half-cells are clamped round a membrane carrying a cell layer, tinted green. The donor fluid, on the left, starts deep blue at 10 micromolar and pales toward 5; the receiver, on the right, starts clear and deepens toward 5. A dial on each sampling port reads concentration; a timer on the front console sets elapsed time. At 60 minutes the receiver holds 2.566 nanomoles.",
  fig: "Fig 4", title: "Diffusion cell", hint: "Slider or arrow keys set the time", readout: "60 min · receiver 2.566 nmol · sink Papp −28.7%",
  aria: "Diffusion cell: arrow keys change elapsed time in 5-minute steps",
  keys: [
    { role: "drug", label: "Drug in solution: tint deepens with concentration" },
    { role: "bio", label: "Membrane with the cell layer (the barrier)" },
    { role: "meas", label: "Dials and timer: what is measured" },
  ],
  caption: "Calculated example, not experimental data: equal 1 mL half-cells, 10 µM donor, 1 cm² membrane, P = 10⁻⁶ m/s, no loss, feed or sampling. Both sides approach 5 µM, so the receiver's rise slows; dividing its one-hour amount by area, initial donor concentration and time underestimates P by 28.7%.",
  control: { label: "Elapsed time", min: 0, max: 180, step: 5, value: 60, text: "60 min" },
  chartTitle: "Amount of drug on each side, and the straight-line (sink) assumption",
  what: "Closed two-compartment model: k = A·P·(1/V_D + 1/V_R) = 2 × 10⁻⁴ s⁻¹ (half-time 57.8 min), receiver amount n_R(t) = 5·(1 − e^(−kt)) nmol. The usual P_app = (dn_R/dt)/(A·C_D,0) assumes the receiver stays a perfect sink; the magenta line is that assumption, and the gap to the measured curve is the underestimate.",
  consts: `const M = ${JSON.stringify(MODEL)}, PORT_S = ${PORT_S}, GAUGE_R = ${GAUGE_R}, GAUGE_TOP = ${GAUGE_TOP}, FROM = ${GAUGE_FROM}, SPAN = ${GAUGE_SPAN};\nconst CLOCK = ${JSON.stringify(CLOCK)}, CLOCK_R = ${CLOCK_R}, CLOCK_Z = ${CON_H + 4.2};\nconst needleD = ${needleD.toString()};`,
  live: LIVE,
  brief: { shows: "Why a straight-line permeability estimate drifts as the two sides equilibrate.", key: "At 60 min: 2.566 nmol crossed; the sink formula then underestimates P by 28.7%.", try: "Move the timer to 180 min: the sink estimate is now 59% low." },
  callouts: [
    { at: [-30, 0, ZC + RB], p: "donor", short: "starts with 10 nmol" },
    { at: [0, 0, ZC + 21], p: "membrane", short: "cell layer on a porous support" },
    { at: [30, 0, ZC + RB], p: "receiver", short: "the measured endpoint" },
    { at: [-PORT_S, 0, GAUGE_TOP], p: "donor.gauge", short: "0–10 µM" },
    { at: [PORT_S, 0, GAUGE_TOP], p: "receiver.gauge", short: "approaches 5 µM" },
    { at: [0, 35, CON_H], p: "con", short: "elapsed time 0–180 min" },
    { at: [-60, 0, BASE_H], p: "stir", short: "keeps each side well mixed" },
  ],
  info: {
    "donor": ["Donor half-cell", "1 mL of drug solution, 10 µM at the start (10 nmol). Its blue tint pales as drug crosses the membrane.", "drug"],
    "receiver": ["Receiver half-cell", "1 mL, drug-free at the start. The amount recovered here is the measured endpoint.", "meas"],
    "membrane": ["Membrane with cell layer", "The barrier being tested (for example a Caco-2 monolayer on a porous support). Area 1 cm²; permeability P = 10⁻⁶ m/s in this example.", "bio"],
    "donor.gauge": ["Donor concentration dial", "Reads 0–10 µM.", "meas"],
    "receiver.gauge": ["Receiver concentration dial", "Reads 0–10 µM; approaches 5 µM at equilibrium.", "meas"],
    "con": ["Run timer", "Sets elapsed time from 0 to 180 minutes.", "meas"],
    "stir": ["Twin stirrer", "Keeps each half-cell well mixed, as the model assumes."],
    "rod": ["Tie rods", "Clamp the two half-cells against the membrane."],
    "nut": ["Clamp nuts", "Hold the jaws together."],
    "stand": ["Bench plate", "Mounting plate."],
  },
});

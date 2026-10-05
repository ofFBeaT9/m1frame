// Fig: from intervention to a testable result — a benchtop rig. A syringe pump delivers the exposure plan
// to a culture cartridge under an objective; a fraction collector takes timed samples; a record box holds the
// prediction card sealed before the run, and the result card joins it only when the external assays return.
import { k, G, A, S, L, D, frame, makeFigure, makeView, basePlate, knob } from "./core.mjs";

const PLATE = { x: -132, y: -62, w: 258, d: 102, r: 8 };
const SYR = { x: -126, y: -14, w: 42, d: 24, r: 2.5 }, SYR_H = 10, BARREL_Z = 16, BARREL_R = 4;
const MAN = { x: -94, y: -6, w: 7, d: 8, r: 1 }, MAN_TOP = 24;
const STAGE_B = { x: -40, y: -22, w: 56, d: 44, r: 3 }, STAGE_B_H = 12, STAGE = { x: -36, y: -18, w: 48, d: 36, r: 2 }, STAGE_TOP = 15;
const CART = { x: -27, y: -10, w: 30, d: 20, r: 1.5 }, CART_TOP = 19, NIP_R = 1.6, TUBE = 0.75;
const COL = [-12, -36], OBJ = [-12, 0], ARM_Z = 54;
const FC = [64, 6], FC_R = 18, FC_TT = 16, FC_Z = 8, FC_TOP = 11, DROP = [64, -5], DCOL = [64, -24];
const REC = { x: 18, y: -56, w: 42, d: 22, r: 2 }, REC_H = 18;
const CARD = { pred: 24, res: 40, y: -45.7, w: 13, d: 1.4, h: 13 };
const T_MAX = 90, SAMPLES = [15, 30, 45, 60], RESULTS_AT = 75, PRED = 2.566;
// The guide's synthetic transport example: equal 1 mL compartments, 10 µM donor, 1 cm², P = 1e-6 m/s → k = 2e-4 s⁻¹.
const K_PER_MIN = 2e-4 * 60, R_EQ = 5;
const STROKE = 6;

const BOUNDS = [...k.boxCorners(PLATE, -15, 0), [COL[0], COL[1], ARM_Z + 6], [-50, 0, 52], [64, -24, 62]];
const P0 = makeView(BOUNDS, 600, 380)(38, 30); // tube routes laid out once, independent of viewpoint

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -124, y: -54, w: 28, d: 12, r: 1 } });

  // Syringe pump (blue: the exposure path): base, rails, barrel and flange, manifold, plunger on a pusher.
  sc.slab("syr.base", SYR, 0, SYR_H, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(SYR, 4, P, 3), { tone: "faint" }) });
  for (const y of [-11, 7]) sc.slab(`syr.rail${y}`, { x: SYR.x + 3, y: y - 1.2, w: 18, d: 2.4, r: 0.8 }, SYR_H, 1.6, { tone: "mid", crease: "none" }, { steps: 2, bevel: 0 });
  sc.slab("syr.manifold", MAN, SYR_H, MAN_TOP - SYR_H, { tone: "mid" }, { steps: 2, bevel: 0.4, tint: "drug" });
  sc.cyl("syr.nipple", MAN.x + 3.5, -2, NIP_R, MAN_TOP, 3, { tone: "mid" }, { steps: 16, tint: "drug" });
  const FB = frame([MAN.x, -2, BARREL_Z], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  sc.disc("syr.barrel", FB, 0, 16, BARREL_R, { tone: "hi", crease: "lo" }, { tint: "drug", extra: L([4, 8, 12].map((s) => G.arcOf(FB, s, BARREL_R, P)).join(""), { tone: "faint" }) });
  sc.disc("syr.flange", FB, 16, 17.6, 6.4, { tone: "mid" }, { tint: "drug" });
  sc.slab("syr.cradle", { x: MAN.x - 12, y: -5, w: 6, d: 6, r: 1 }, SYR_H, BARREL_Z - BARREL_R - SYR_H, { tone: "mid" }, { steps: 2, bevel: 0 });
  const PUSH_X = SYR.x + 3, gland = 17.6;
  const rodLen = (MAN.x - gland) - (PUSH_X + 6);
  const ROD = G.rodOut(FB, gland, gland + rodLen - 1.4, 1.4, P, { stroke: STROKE });
  const pusherSvg = S(k.slabOf({ x: PUSH_X, y: -10, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 11, P, 2, 0.4), { tone: "mid" }) + S(G.disc(gland + rodLen - 1.4, gland + rodLen, 4.6, FB, P), { tone: "mid" });
  sc.put("syr.rod", G.pointOf(FB, gland + rodLen / 2, 0, 0), `<g data-part="rod"><clipPath id="fi-rod"><path data-hold d="${ROD.clip}"/></clipPath><g clip-path="url(#fi-rod)">${S(ROD.paths, { tone: "hi", crease: "lo" })}</g></g>`, [A.slide(FB, gland, gland + rodLen - 1.4, 1.4, { name: "syr.rod" })]);
  sc.put("syr.pusher", [PUSH_X + 3, -2, SYR_H + 7], `<g data-part="pusher">${pusherSvg}</g>`, [A.slab({ x: PUSH_X, y: -10, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 11, { name: "syr.pusher" }, 2), A.disc(FB, gland + rodLen - 1.4, gland + rodLen, 4.6, { name: "syr.thumb" })], { tint: "drug" });
  knob(sc, "syr.knob", [SYR.x + 34, SYR.y + 19], 3, SYR_H, 4);

  // Stage with focus knobs, and the culture cartridge (green: the living subject).
  sc.slab("stage.base", STAGE_B, 0, STAGE_B_H, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(STAGE_B, 5, P, 3), { tone: "faint" }) });
  sc.slab("stage.plate", STAGE, STAGE_B_H, STAGE_TOP - STAGE_B_H, { tone: "mid" }, { steps: 3, bevel: 0.5, extra: D(k.corners(STAGE, 2.6).map(([x, y]) => at([x, y, STAGE_TOP])), { size: 0.4 }) });
  for (const x of [STAGE_B.x + 10, STAGE_B.x + STAGE_B.w - 10]) {
    const Fk = frame([x, STAGE_B.y + STAGE_B.d, 6], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    sc.disc(`stage.neck${x}`, Fk, 0, 1.4, 1.8, { tone: "mid", crease: "none" });
    sc.disc(`stage.knob${x}`, Fk, 1.4, 5, 3.2, { tone: "mid" }, { extra: L(G.ribsOf(Fk, 1.4, 5, 3.2, 18, P, { seams: true }), { tone: "lo" }) });
  }
  const cin = [CART.x + 4, 0], cout = [CART.x + CART.w - 4, 0];
  const chan = k.onTop([cin, [cin[0] + 5, 0], [cin[0] + 5, -5], [cout[0] - 5, -5], [cout[0] - 5, 0], cout], CART_TOP, P);
  const wellRing = k.ring(OBJ[0], OBJ[1] + 4, 3.4, CART_TOP, P, 24);
  sc.slab("cart.body", CART, STAGE_TOP, CART_TOP - STAGE_TOP, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.4, tint: "bio", extra: L(chan, { tone: "lo" }) + L(wellRing, { tone: "lo" }) + L(k.planOutline(k.insetPlan(CART, 1.6), CART_TOP, P, 3), { tone: "faint" }) });
  sc.cyl("cart.in", cin[0], cin[1], NIP_R, CART_TOP, 3, { tone: "mid" }, { steps: 16, tint: "drug" });
  sc.cyl("cart.out", cout[0], cout[1], NIP_R, CART_TOP, 3, { tone: "mid" }, { steps: 16, tint: "meas" });

  // Microscope (yellow: measurement) behind the stage, arm forward, objective over the cartridge.
  sc.cyl("mic.foot", COL[0], COL[1], 9, 0, 3, { tone: "mid" }, { steps: 32, bevel: 0.5 });
  sc.cyl("mic.col", COL[0], COL[1], 4.4, 3, ARM_Z - 3, { tone: "mid" }, { steps: 24, extra: L(k.sideArc(COL[0], COL[1], 4.4, 22, P, 16), { tone: "faint" }) });
  sc.slab("mic.arm", { x: OBJ[0] - 4, y: COL[1] - 5, w: 8, d: OBJ[1] - COL[1] + 10, r: 2 }, ARM_Z, 5, { tone: "mid" }, { steps: 3, bevel: 0.5, tint: "meas", extra: D([at([OBJ[0], COL[1], ARM_Z + 5]), at([OBJ[0], OBJ[1], ARM_Z + 5])], { size: 0.45 }) });
  sc.cyl("mic.head", OBJ[0], OBJ[1], 5.4, ARM_Z - 14, 14, { tone: "mid" }, { steps: 32, tint: "meas", extra: L(k.sideArc(OBJ[0], OBJ[1], 5.4, ARM_Z - 7, P, 24), { tone: "faint" }) });
  sc.cyl("mic.obj", OBJ[0], OBJ[1], 3.4, ARM_Z - 26, 12, { tone: "hi", crease: "lo" }, { steps: 28, tint: "meas", extra: L(k.sideArc(OBJ[0], OBJ[1], 3.4, ARM_Z - 22, P, 20), { tone: "lo" }) });
  sc.cyl("mic.lens", OBJ[0], OBJ[1], 2, ARM_Z - 28, 2, { tone: "hi", crease: "lo" }, { steps: 20, tint: "meas" });

  // Fraction collector: base, turntable (rebuilt live), drop head on a column.
  sc.cyl("fc.base", FC[0], FC[1], FC_R, 0, FC_Z, { tone: "mid" }, { steps: 56, bevel: 0.6, extra: L(k.sideArc(FC[0], FC[1], FC_R, 3, P, 40), { tone: "faint" }) });
  sc.put("fc.table", [FC[0], FC[1], FC_TOP + 4], `<g data-part="fc">${collector(0, 0, P)}</g>`, [A.cylinder(FC[0], FC[1], FC_TT, FC_Z, FC_TOP - FC_Z, { name: "fc.table" })]);
  sc.cyl("fc.col", DCOL[0], DCOL[1], 3, 0, 30, { tone: "mid" }, { steps: 20 });
  sc.slab("fc.arm", { x: DROP[0] - 3, y: DCOL[1] - 3, w: 6, d: DROP[1] - DCOL[1] + 6, r: 1.5 }, 30, 3, { tone: "mid" }, { steps: 3, bevel: 0.3, tint: "meas" });
  sc.cyl("fc.nozzle", DROP[0], DROP[1], 1.4, 26, 4, { tone: "hi", crease: "lo" }, { steps: 14, tint: "meas" });
  sc.cyl("fc.fitting", DROP[0], DROP[1], 2, 33, 2.4, { tone: "mid" }, { steps: 16, tint: "meas" });

  // Record box (magenta: model): the prediction card is sealed in before the run; the result card joins later.
  sc.slab("rec.box", REC, 0, REC_H, { tone: "mid" }, {
    steps: 3, bevel: 0.6, tint: "model",
    extra: L(k.sideSeam(REC, REC_H - 4, P, 3), { tone: "faint" }) + L([CARD.pred, CARD.res].map((x) => k.planOutline({ x: x - 1, y: CARD.y - 0.8, w: CARD.w + 2, d: CARD.d + 1.6, r: 0.4 }, REC_H, P, 2)).join(""), { tone: "lo" }) + D(k.corners(REC, 2.4).map(([x, y]) => at([x, y, REC_H])), { size: 0.4 }),
  });
  const card = (x, tone) => S(k.slabOf({ x, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, P, 2, 0), { tone, crease: "lo" })
    + L(k.pathOf([[x + 2, CARD.y + CARD.d, REC_H + CARD.h - 3], [x + CARD.w - 4, CARD.y + CARD.d, REC_H + CARD.h - 3]].map((p) => k.iso(p, P))), { tone: "lo", free: true })
    + L(k.pathOf([[x + 2, CARD.y + CARD.d, REC_H + CARD.h - 5.4], [x + CARD.w - 6, CARD.y + CARD.d, REC_H + CARD.h - 5.4]].map((p) => k.iso(p, P))), { tone: "lo", free: true });
  const Fs = frame([CARD.pred + CARD.w / 2, CARD.y + CARD.d, REC_H + 4.4], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  sc.put("card.pred", [CARD.pred + CARD.w / 2, CARD.y, REC_H + 6], card(CARD.pred, "hi") + `<g class="t-limit">${S(G.disc(0, 0.8, 2.4, Fs, P), { tone: "mid" })}</g>`, [A.slab({ x: CARD.pred, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, { name: "card.pred" }, 2), A.disc(Fs, 0, 0.8, 2.4, { name: "card.seal" })], { tint: "model" });
  sc.put("card.res", [CARD.res + CARD.w / 2, CARD.y, REC_H + 6], `<g data-part="rescard" style="opacity:0;transition:opacity 400ms">${card(CARD.res, "hi")}</g>`, [A.slab({ x: CARD.res, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, { name: "card.res" }, 2)], { tint: "meas" });

  // Tubing: syringe → cartridge inlet (blue); cartridge outlet → collector drop head (yellow).
  const fil = (pts) => G.fillet(pts, 7, 10, { P: P0, tube: TUBE });
  const NT = (xy, z) => [xy[0], xy[1], z];
  sc.route("feed", fil([NT([MAN.x + 3.5, -2], MAN_TOP + 3), NT([MAN.x + 3.5, -2], 46), NT(cin, 46), NT(cin, CART_TOP + 3)]), TUBE, { maxLength: 12, tint: "drug" });
  sc.route("effluent", fil([NT(cout, CART_TOP + 3), NT(cout, 62), NT(DROP, 62), NT(DROP, 35.4)]), TUBE, { maxLength: 12, tint: "meas" });
  return "";
}

// Live-rebuilt collector turntable: 8 slots; the first n hold a sample tube (yellow).
function collector(angle, n, P) {
  const cx = 64, cy = 6, R = 16, z = 8, h = 3, RR = 11;
  let out = solidSvg(cylinder(cx, cy, R, z, h, P, 56, 0.5), { tone: "mid" });
  const slots = [];
  for (let i = 0; i < 8; i++) {
    const a = angle - i * Math.PI / 4 - Math.PI / 2;
    slots.push({ i, x: cx + Math.cos(a) * RR, y: cy + Math.sin(a) * RR });
  }
  out += lineSvg(slots.map((s) => ring(s.x, s.y, 2.4, z + h, P, 16)).join(""), { tone: "lo" });
  slots.filter((s) => s.i < n).sort((p, q) => depthOf([p.x, p.y, 0], P) - depthOf([q.x, q.y, 0], P)).forEach((s) => {
    out += '<g class="t-meas">' + solidSvg(cylinder(s.x, s.y, 2, z + h, 10, P, 16), { tone: "hi", crease: "lo" }) + solidSvg(cylinder(s.x, s.y, 2.3, z + h + 10, 1.4, P, 16), { tone: "mid" }) + "</g>";
  });
  return out;
}

const LIVE = `
let t = 0, target = 0, turn = 0, last$ = "", shown = -1;
const box = ROOT.querySelector(".tri-chartbox");
const R = (m) => R_EQ * (1 - Math.exp(-K * m));
function phase(m, n) {
  if (m <= 0) return "prediction sealed · run not started";
  if (m < 60) return "dosing · " + n + " of 4 samples";
  if (m < RESULTS_AT) return "run over · 4 samples at assay";
  return "results joined · compare with sealed prediction";
}
legend(box, [{ color: "var(--role-model)", dash: true, label: "sealed prediction (receiver amount)" }, { color: "var(--role-model)", label: "predicted value at each sample time" }, { color: "var(--role-meas-ink)", label: "sample collected — value unknown until assay returns" }, { color: "#e4e3df", label: "60–75 min: samples at the external assay" }, { color: "var(--role-meas-soft)", label: "from 75 min: results joined, comparison allowed" }]);
function drawChart(m) {
  const curve = Array.from({ length: 91 }, (_, i) => [i, R(i)]);
  const points = SAMPLES.map((s) => [s, R(s), "var(--role-model)", "predicted at " + s + " min: " + R(s).toFixed(3) + " nmol"]);
  const rects = SAMPLES.filter((s) => m >= s).map((s) => ({ x0: s - 1.2, x1: s + 1.2, y0: 0, y1: 0.25, color: "var(--role-meas-ink)", title: "sample at " + s + " min collected" + (m >= RESULTS_AT ? "; assay result returned" : "; at assay") }));
  chart(box, {
    x: [0, 90], y: [0, 3.5], xTicks: [0, 15, 30, 45, 60, 75, 90], yTicks: [0, 1, 2, 3],
    xLabel: "time (min)", yLabel: "receiver amount (nmol)",
    bands: [[60, 75, "#e4e3df"], [75, 90, "var(--role-meas-soft)"]], rects,
    series: [{ pts: curve, color: "var(--role-model)", dash: true }], points, cursor: m,
    aria: "Sealed prediction curve of receiver amount over 90 minutes, rising to 2.566 nmol at 60 minutes, with markers at the four sample times. Samples are collected at 15, 30, 45 and 60 minutes; assay results join at 75 minutes.",
    tip: (x) => { const mm = Math.max(0, Math.min(90, Math.round(x))); return "<b>" + mm + " min</b> · " + phase(mm, SAMPLES.filter((s) => mm >= s).length) + "<br>predicted receiver amount " + R(mm).toFixed(3) + " nmol"; },
  });
}
function redraw(dt = 0, calm = true) {
  const n = SAMPLES.filter((s) => t >= s).length;
  turn = calm ? n : turn + (n - turn) * (1 - Math.exp(-dt / 0.3));
  if (Math.abs(n - turn) < 0.002) turn = n;
  const fc = part("fc"); if (fc) fc.innerHTML = collector(turn * Math.PI / 4, n, P);
  const AX = axisVector(P, [1, 0, 0]);
  const dx = STROKE * Math.min(t, 60) / 60, off = [AX[0] * dx, AX[1] * dx];
  const pusher = part("pusher"), rod = part("rod"), res = part("rescard");
  if (pusher) pusher.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")");
  if (rod) { rod.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")"); holdStill(rod, off); }
  if (res) res.style.opacity = t >= RESULTS_AT ? "1" : "0";
  const m = Math.round(t), c = SAMPLES.filter((s) => m >= s).length;
  say(m + " min · " + phase(m, c),
    m <= 0 ? "Before the run: the model's prediction — " + PRED.toFixed(3) + " nmol in the receiver at 60 min, plus the values at 15, 30 and 45 min — is written on the magenta card and sealed. Nothing measured from this run can change it."
    : m < 60 ? "Dosing: the syringe pump delivers the planned exposure; " + c + " of 4 timed samples are in the collector. Their values are not known yet."
    : m < RESULTS_AT ? "The run is over. The four samples are at the external assay; the prediction is still sealed and still untouched."
    : "Results have returned and the yellow result card joins the sealed prediction. Only now are they compared — that is what makes the test prospective.");
  syncSlider(m, m + " min");
  if (m !== shown) { shown = m; drawChart(m); }
  const text = m + " minutes: " + phase(m, c);
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", text); }
  return turn !== n;
}
const tourAt = (c) => { c = c % 13; return c < 1.2 ? 0 : c < 10 ? Math.min(T_MAX, (c - 1.2) * 10.5) : c < 12.5 ? T_MAX : 0; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.3));
  if (Math.abs(target - t) < 0.05) t = target;
  const moving = redraw(dt, calm);
  return t !== target || moving;
}
function steer(v) { target = clamp(v, 0, T_MAX); takeOver(); }
stage.addEventListener("keydown", (e) => {
  let to = null; const st = e.shiftKey ? 30 : 5;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + st;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - st;
  if (e.key === "Home") to = 0; if (e.key === "End") to = T_MAX;
  if (to === null) return; e.preventDefault(); steer(to);
});
stage.setAttribute("aria-valuemin", "0"); stage.setAttribute("aria-valuemax", String(T_MAX));
if (still.matches) { touring = false; target = t = 50; }
redraw();
`;

export const FIG = makeFigure({
  id: "fig-instrument", W: 600, H: 380, view: [38, 30], bounds: BOUNDS, geometry,
  label: "A benchtop rig. On the left a blue syringe pump delivers the exposure plan through a blue line to a green culture cartridge on a microscope stage, under a yellow objective. The cartridge outlet runs through a yellow line to a fraction collector that takes a sample at 15, 30, 45 and 60 minutes. At the back a magenta record box holds a prediction card sealed before the run; the yellow result card joins it in the second slot only when the external assays return.",
  fig: "Fig 1", title: "Intervention to result", hint: "Slider or arrow keys run the experiment clock", readout: "0 min · prediction sealed · run not started",
  aria: "Benchtop rig: arrow keys move the experiment clock in 5-minute steps",
  keys: [
    { role: "drug", label: "Exposure: syringe pump and feed line" },
    { role: "bio", label: "Culture cartridge (the living subject)" },
    { role: "meas", label: "Measurement: objective, effluent, samples, result card" },
    { role: "model", label: "Record box and prediction card, sealed before the run" },
  ],
  caption: "Proposed architecture, example schedule. The exposure plan is delivered to the cartridge; samples are collected at fixed times and sent to external assays, which remain linked by sample identity and timestamps and need not fit inside the enclosure. The prediction (here the guide's synthetic 2.566 nmol example, which ignores sample removal) is sealed before the run, so comparison with the measured outcome is prospective.",
  control: { label: "Experiment clock", min: 0, max: T_MAX, step: 5, value: 0, text: "0 min" },
  chartTitle: "The sealed prediction and when its test data exist",
  what: "Prediction from the guide's synthetic closed two-compartment example: R(t) = 5 nmol × (1 − e^(−kt)), k = A·P·(1/V_D + 1/V_R) = 2 × 10⁻⁴ s⁻¹, so R(60 min) = 2.566 nmol. No measured values are drawn: this guide contains no experimental data, and the measured points can exist only after the assays return.",
  consts: `const T_MAX = ${T_MAX}, SAMPLES = ${JSON.stringify(SAMPLES)}, RESULTS_AT = ${RESULTS_AT}, PRED = ${PRED}, STROKE = ${STROKE}, K = ${K_PER_MIN}, R_EQ = ${R_EQ};\nconst collector = ${collector.toString()};`,
  live: LIVE,
  brief: { shows: "One experiment, from the planned dose to a scored prediction.", key: "Sealed before dosing: 2.566 nmol in the receiver at 60 min (synthetic example).", try: "Drag the clock to 75 min: the result card appears only when the assays return." },
  callouts: [
    { at: [MAN.x - 8, -2, BARREL_Z], p: "syr", short: "delivers the planned exposure" },
    { at: [-57, -2, 46], p: "feed", short: "blue: drug on its way in" },
    { at: [-12, 0, CART_TOP], p: "cart", short: "the living tissue" },
    { at: [-12, 0, ARM_Z - 12], p: "mic", short: "live, non-destructive imaging" },
    { at: [20, 0, 62], p: "effluent", short: "outflow to sampling" },
    { at: [64, 6, 14], p: "fc", short: "timed samples, IDs and timestamps" },
    { at: [CARD.pred + 6.5, CARD.y, REC_H + 12], p: "card.pred", short: "sealed before the run" },
    { at: [CARD.res + 6.5, CARD.y, REC_H + 12], p: "card.res", short: "joins after the assays" },
  ],
  info: {
    "syr": ["Syringe pump", "Delivers the planned exposure (dose, rate, timing) to the cartridge. Its plunger travel is the delivered volume.", "drug"],
    "feed": ["Feed line", "Carries the exposure from the pump to the cartridge inlet.", "drug"],
    "stage": ["Microscope stage", "Holds the cartridge; knobs set focus."],
    "cart": ["Culture cartridge", "The living subject: cells or tissue in a flow channel with an imaging well.", "bio"],
    "mic": ["Microscope", "Live, non-destructive imaging of the cartridge during the run.", "meas"],
    "effluent": ["Effluent line", "Carries outflow from the cartridge to the fraction collector.", "meas"],
    "fc": ["Fraction collector", "Takes a timed sample at 15, 30, 45 and 60 min. Each tube keeps its sample ID and timestamp.", "meas"],
    "rec": ["Record box", "Holds the prediction and, later, the result, so they can be compared.", "model"],
    "card.pred": ["Prediction card (sealed)", "Written and sealed before the run: the model's predicted receiver amounts. Red seal: it cannot be edited after dosing begins.", "model"],
    "card.res": ["Result card", "Joins the record only when the external assays return (75 min in this schedule).", "meas"],
    "stand": ["Bench plate", "Mounting plate."],
  },
});

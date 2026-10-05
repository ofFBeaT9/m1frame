// Fig: from intervention to a testable result — a benchtop rig. A syringe pump delivers the exposure plan
// to a culture cartridge under an objective; a fraction collector takes timed samples; a record box holds the
// prediction card sealed before the run, and the result card joins it only when the external assays return.
import { k, G, A, S, L, D, frame, scene, basePlate, knob, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-instrument";
const W = 600, H = 380;
const PLATE = { x: -132, y: -62, w: 258, d: 102, r: 8 };
const SYR = { x: -126, y: -14, w: 42, d: 24, r: 2.5 }, SYR_H = 10, BARREL_Z = 16, BARREL_R = 4;
const MAN = { x: -94, y: -6, w: 7, d: 8, r: 1 }, MAN_TOP = 24;
const STAGE_B = { x: -40, y: -22, w: 56, d: 44, r: 3 }, STAGE_B_H = 12, STAGE = { x: -36, y: -18, w: 48, d: 36, r: 2 }, STAGE_TOP = 15;
const CART = { x: -27, y: -10, w: 30, d: 20, r: 1.5 }, CART_TOP = 19, NIP_R = 1.6, TUBE = 0.75;
const COL = [-12, -36], OBJ = [-12, 0], ARM_Z = 54;
const FC = [64, 6], FC_R = 18, FC_TT = 16, FC_Z = 8, FC_TOP = 11, SLOT_R = 11, NSLOT = 8, DROP = [64, -5], DCOL = [64, -24];
const REC = { x: 18, y: -56, w: 42, d: 22, r: 2 }, REC_H = 18;
const CARD = { pred: 24, res: 40, y: -45.7, w: 13, d: 1.4, h: 13 };
const T_MAX = 90, SAMPLES = [15, 30, 45, 60], RESULTS_AT = 75, PRED = 2.566;

export function build() {
  const P = k.fitProjection([...k.boxCorners(PLATE, -15, 0), [COL[0], COL[1], ARM_Z + 6], [-50, 0, 52], [64, -24, 62]], W, H, { pad: 26, azimuth: 38 });
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -124, y: -54, w: 28, d: 12, r: 1 } });

  // Syringe pump: base, rails, barrel and flange, manifold with an outlet nipple, plunger on a pusher.
  sc.slab("syr.base", SYR, 0, SYR_H, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(SYR, 4, P, 3), { tone: "faint" }) });
  for (const y of [-11, 7]) sc.slab(`syr.rail${y}`, { x: SYR.x + 3, y: y - 1.2, w: 18, d: 2.4, r: 0.8 }, SYR_H, 1.6, { tone: "mid", crease: "none" }, { steps: 2, bevel: 0 });
  sc.slab("syr.manifold", MAN, SYR_H, MAN_TOP - SYR_H, { tone: "mid" }, { steps: 2, bevel: 0.4 });
  sc.cyl("syr.nipple", MAN.x + 3.5, -2, NIP_R, MAN_TOP, 3, { tone: "mid" }, { steps: 16 });
  const FB = frame([MAN.x, -2, BARREL_Z], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  sc.disc("syr.barrel", FB, 0, 16, BARREL_R, { tone: "hi", crease: "lo" }, { extra: L([4, 8, 12].map((s) => G.arcOf(FB, s, BARREL_R, P)).join(""), { tone: "faint" }) });
  sc.disc("syr.flange", FB, 16, 17.6, 6.4, { tone: "mid" });
  sc.slab("syr.cradle", { x: MAN.x - 12, y: -5, w: 6, d: 6, r: 1 }, SYR_H, BARREL_Z - BARREL_R - SYR_H, { tone: "mid" }, { steps: 2, bevel: 0 });
  const STROKE = 6, PUSH_X = SYR.x + 3, gland = 17.6;
  const rodLen = (MAN.x - gland) - (PUSH_X + 6);
  const ROD = G.rodOut(FB, gland, gland + rodLen - 1.4, 1.4, P, { stroke: STROKE });
  const pusherSvg = S(k.slabOf({ x: PUSH_X, y: -10, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 11, P, 2, 0.4), { tone: "mid" }) + S(G.disc(gland + rodLen - 1.4, gland + rodLen, 4.6, FB, P), { tone: "mid" });
  sc.R.put({ name: "syr.rod", at: G.pointOf(FB, gland + rodLen / 2, 0, 0), svg: `<g data-part="rod"><clipPath id="fi-rod"><path data-hold d="${ROD.clip}"/></clipPath><g clip-path="url(#fi-rod)">${S(ROD.paths, { tone: "hi", crease: "lo" })}</g></g>`, shapes: [sc.R.solid(A.slide(FB, gland, gland + rodLen - 1.4, 1.4, { name: "syr.rod" }))] });
  sc.R.put({ name: "syr.pusher", at: [PUSH_X + 3, -2, SYR_H + 7], svg: `<g data-part="pusher">${pusherSvg}</g>`, shapes: [sc.R.solid(A.slab({ x: PUSH_X, y: -10, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 11, { name: "syr.pusher" }, 2)), sc.R.solid(A.disc(FB, gland + rodLen - 1.4, gland + rodLen, 4.6, { name: "syr.thumb" }))] });
  knob(sc, "syr.knob", [SYR.x + 34, SYR.y + 19], 3, SYR_H, 4);

  // Stage with focus knobs, and the culture cartridge (the subject).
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
  sc.slab("cart.body", CART, STAGE_TOP, CART_TOP - STAGE_TOP, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.4, extra: L(chan, { tone: "lo" }) + L(wellRing, { tone: "lo" }) + L(k.planOutline(k.insetPlan(CART, 1.6), CART_TOP, P, 3), { tone: "faint" }) });
  sc.cyl("cart.in", cin[0], cin[1], NIP_R, CART_TOP, 3, { tone: "mid" }, { steps: 16 });
  sc.cyl("cart.out", cout[0], cout[1], NIP_R, CART_TOP, 3, { tone: "mid" }, { steps: 16 });

  // Microscope column behind the stage, arm forward, objective over the cartridge.
  sc.cyl("mic.foot", COL[0], COL[1], 9, 0, 3, { tone: "mid" }, { steps: 32, bevel: 0.5 });
  sc.cyl("mic.col", COL[0], COL[1], 4.4, 3, ARM_Z - 3, { tone: "mid" }, { steps: 24, extra: L(k.sideArc(COL[0], COL[1], 4.4, 22, P, 16), { tone: "faint" }) });
  sc.slab("mic.arm", { x: OBJ[0] - 4, y: COL[1] - 5, w: 8, d: OBJ[1] - COL[1] + 10, r: 2 }, ARM_Z, 5, { tone: "mid" }, { steps: 3, bevel: 0.5, extra: D([at([OBJ[0], COL[1], ARM_Z + 5]), at([OBJ[0], OBJ[1], ARM_Z + 5])], { size: 0.45 }) });
  sc.cyl("mic.head", OBJ[0], OBJ[1], 5.4, ARM_Z - 14, 14, { tone: "mid" }, { steps: 32, extra: L(k.sideArc(OBJ[0], OBJ[1], 5.4, ARM_Z - 7, P, 24), { tone: "faint" }) });
  sc.cyl("mic.obj", OBJ[0], OBJ[1], 3.4, ARM_Z - 26, 12, { tone: "hi", crease: "lo" }, { steps: 28, extra: L(k.sideArc(OBJ[0], OBJ[1], 3.4, ARM_Z - 22, P, 20), { tone: "lo" }) });
  sc.cyl("mic.lens", OBJ[0], OBJ[1], 2, ARM_Z - 28, 2, { tone: "hi", crease: "lo" }, { steps: 20 });

  // Fraction collector: base, turntable (rebuilt live), drop head on a column.
  sc.cyl("fc.base", FC[0], FC[1], FC_R, 0, FC_Z, { tone: "mid" }, { steps: 56, bevel: 0.6, extra: L(k.sideArc(FC[0], FC[1], FC_R, 3, P, 40), { tone: "faint" }) });
  sc.R.put({ name: "fc.table", at: [FC[0], FC[1], FC_TOP + 4], svg: `<g data-part="fc">${collector(0, 0, P)}</g>`, shapes: [sc.R.solid(A.cylinder(FC[0], FC[1], FC_TT, FC_Z, FC_TOP - FC_Z, { name: "fc.table" }))] });
  sc.cyl("fc.col", DCOL[0], DCOL[1], 3, 0, 30, { tone: "mid" }, { steps: 20 });
  sc.slab("fc.arm", { x: DROP[0] - 3, y: DCOL[1] - 3, w: 6, d: DROP[1] - DCOL[1] + 6, r: 1.5 }, 30, 3, { tone: "mid" }, { steps: 3, bevel: 0.3 });
  sc.cyl("fc.nozzle", DROP[0], DROP[1], 1.4, 26, 4, { tone: "hi", crease: "lo" }, { steps: 14 });
  sc.cyl("fc.fitting", DROP[0], DROP[1], 2, 33, 2.4, { tone: "mid" }, { steps: 16 });

  // Record box: two card slots. The prediction card is sealed in before the run; the result card joins later.
  sc.slab("rec.box", REC, 0, REC_H, { tone: "mid" }, {
    steps: 3, bevel: 0.6,
    extra: L(k.sideSeam(REC, REC_H - 4, P, 3), { tone: "faint" }) + L([CARD.pred, CARD.res].map((x) => k.planOutline({ x: x - 1, y: CARD.y - 0.8, w: CARD.w + 2, d: CARD.d + 1.6, r: 0.4 }, REC_H, P, 2)).join(""), { tone: "lo" }) + D(k.corners(REC, 2.4).map(([x, y]) => at([x, y, REC_H])), { size: 0.4 }),
  });
  const card = (x, tone, lit) => S(k.slabOf({ x, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, P, 2, 0), { tone, lit, crease: "lo" })
    + lineSvg(k.pathOf([[x + 2, CARD.y + CARD.d, REC_H + CARD.h - 3], [x + CARD.w - 4, CARD.y + CARD.d, REC_H + CARD.h - 3]].map((p) => k.iso(p, P))), { tone: "lo", free: true })
    + lineSvg(k.pathOf([[x + 2, CARD.y + CARD.d, REC_H + CARD.h - 5.4], [x + CARD.w - 6, CARD.y + CARD.d, REC_H + CARD.h - 5.4]].map((p) => k.iso(p, P))), { tone: "lo", free: true });
  const Fs = frame([CARD.pred + CARD.w / 2, CARD.y + CARD.d, REC_H + 4.4], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  sc.R.put({ name: "card.pred", at: [CARD.pred + CARD.w / 2, CARD.y, REC_H + 6], svg: card(CARD.pred, "hi", false) + S(G.disc(0, 0.8, 2.4, Fs, P), { tone: "mid" }), shapes: [sc.R.solid(A.slab({ x: CARD.pred, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, { name: "card.pred" }, 2)), sc.R.solid(A.disc(Fs, 0, 0.8, 2.4, { name: "card.seal" }))] });
  sc.R.put({ name: "card.res", at: [CARD.res + CARD.w / 2, CARD.y, REC_H + 6], svg: `<g data-part="rescard" style="opacity:0;transition:opacity 400ms">${card(CARD.res, "hi", true)}</g>`, shapes: [sc.R.solid(A.slab({ x: CARD.res, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, REC_H, CARD.h, { name: "card.res" }, 2))] });

  // Tubing: syringe → cartridge inlet; cartridge outlet → collector drop head.
  const fil = (pts) => G.fillet(pts, 7, 10, { P, tube: TUBE });
  const NT = (xy, z) => [xy[0], xy[1], z];
  sc.route("feed", fil([NT([MAN.x + 3.5, -2], MAN_TOP + 3), NT([MAN.x + 3.5, -2], 46), NT(cin, 46), NT(cin, CART_TOP + 3)]), TUBE, { maxLength: 12 });
  sc.route("effluent", fil([NT(cout, CART_TOP + 3), NT(cout, 62), NT(DROP, 62), NT(DROP, 35.4)]), TUBE, { maxLength: 12 });

  const body = sc.emit();
  const svg = k.figureSvg({
    width: W, height: H,
    label: "A benchtop rig. On the left a syringe pump delivers the exposure plan through a line to a culture cartridge on a microscope stage, under an objective. The cartridge outlet runs to a fraction collector that takes a sample at 15, 30, 45 and 60 minutes. At the back a record box holds a prediction card sealed before the run; the result card joins it in the second slot only when the external assays return.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const T_MAX = ${T_MAX}, SAMPLES = ${JSON.stringify(SAMPLES)}, RESULTS_AT = ${RESULTS_AT}, PRED = ${PRED}, STROKE = ${STROKE};
const AX = ${JSON.stringify(k.axisVector(P, [1, 0, 0]))};
const collector = ${collector.toString()};
${HARNESS}
const fc = part("fc"), rod = part("rod"), pusher = part("pusher"), res = part("rescard");
let t = 0, target = 0, turn = 0, last$ = "";
function phase(m, n) {
  if (m <= 0) return "prediction sealed · run not started";
  if (m < 60) return "dosing · " + n + " of 4 samples";
  if (m < RESULTS_AT) return "run over · 4 samples at assay";
  return "results joined · compare with sealed " + PRED.toFixed(3) + " nmol";
}
function draw(dt, calm) {
  const n = SAMPLES.filter((s) => t >= s).length;
  const want = n;
  turn = calm ? want : turn + (want - turn) * (1 - Math.exp(-dt / 0.3));
  if (Math.abs(want - turn) < 0.002) turn = want;
  fc.innerHTML = collector(turn * Math.PI / 4, n, P);
  const dx = STROKE * Math.min(t, 60) / 60, off = [AX[0] * dx, AX[1] * dx];
  pusher.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")");
  rod.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")");
  holdStill(rod, off);
  res.style.opacity = t >= RESULTS_AT ? "1" : "0";
  const m = Math.round(t);
  say(m + " min · " + phase(m, SAMPLES.filter((s) => m >= s).length));
  const text = m + " minutes: " + phase(m, SAMPLES.filter((s) => m >= s).length);
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", text); }
  return turn !== want;
}
const tourAt = (c) => { c = c % 13; return c < 1.2 ? 0 : c < 10 ? Math.min(T_MAX, (c - 1.2) * 10.5) : c < 12.5 ? T_MAX : 0; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.3));
  if (Math.abs(target - t) < 0.05) t = target;
  const moving = draw(dt, calm);
  return t !== target || moving;
}
const steer = (v) => { target = clamp(v, 0, T_MAX); takeOver(); };
const fromX = (e) => { const b = svg.getBoundingClientRect(); return Math.round(clamp(((e.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 18) * 5; };
stage.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") steer(fromX(e)); });
stage.addEventListener("pointerdown", (e) => steer(fromX(e)));
stage.addEventListener("keydown", (e) => {
  let to = null; const st = e.shiftKey ? 30 : 5;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + st;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - st;
  if (e.key === "Home") to = 0; if (e.key === "End") to = T_MAX;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) { touring = false; target = t = 50; }
draw(0, true);
`);

  const plate = k.plateHtml({
    fig: "Fig 1",
    title: "Intervention to result",
    hint: "Hover to run the experiment",
    readout: "0 min · prediction sealed · run not started",
    keys: [
      { mark: "lit", label: "Result card: joins the record only when assays return" },
      { mark: "raised", label: "Prediction card: sealed before the run" },
      { mark: "edge", label: "Syringe pump → cartridge → fraction collector" },
    ],
    caption: "Proposed architecture, example schedule. The exposure plan is delivered to the cartridge; samples are collected at fixed times and sent to external assays, which remain linked by sample identity and timestamps and need not fit inside the enclosure. The prediction (here the guide's synthetic 2.566 nmol example) is sealed before the run, so comparison with the measured outcome is prospective.",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Benchtop rig: arrow keys move the experiment clock in 5-minute steps" aria-valuemin="0" aria-valuemax="90" aria-valuenow="0">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

// Live-rebuilt collector turntable: 8 slots; the first n hold a sample tube.
function collector(angle, n, P) {
  const cx = 64, cy = 6, R = 16, z = 8, h = 3, RR = 11;
  let out = solidSvg(cylinder(cx, cy, R, z, h, P, 56, 0.5), { tone: "mid" });
  const slots = [];
  for (let i = 0; i < 8; i++) {
    // Slot i sits under the drop head (toward −y) after i indexes.
    const a = angle - i * Math.PI / 4 - Math.PI / 2;
    slots.push({ i, x: cx + Math.cos(a) * RR, y: cy + Math.sin(a) * RR });
  }
  out += lineSvg(slots.map((s) => ring(s.x, s.y, 2.4, z + h, P, 16)).join(""), { tone: "lo" });
  slots.filter((s) => s.i < n).sort((p, q) => depthOf([p.x, p.y, 0], P) - depthOf([q.x, q.y, 0], P)).forEach((s) => {
    out += solidSvg(cylinder(s.x, s.y, 2, z + h, 10, P, 16), { tone: "hi", crease: "lo" }) + solidSvg(cylinder(s.x, s.y, 2.3, z + h + 10, 1.4, P, 16), { tone: "mid" });
  });
  return out;
}

if (process.argv[1] && process.argv[1].endsWith("fig_instrument.mjs")) {
  const { plate, script, sc, P } = build();
  // The effluent line ends on its fitting, which stands on the drop-head arm: the arm under it is its support.
  A.auditOrExit(sc.R, P, { crowd: [["effluent", "fc.arm"]] });
  writePage(new URL("./out/fig_instrument.html", import.meta.url).pathname, { title: "Intervention to result", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_instrument.html");
}

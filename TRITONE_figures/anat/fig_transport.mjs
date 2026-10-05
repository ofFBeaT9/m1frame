// Fig: equilibration changes the apparent slope — a side-by-side diffusion cell.
// Two half-cells clamped round a membrane; a dial on each sampling port reads concentration,
// and a timer sets the elapsed time of the ideal closed two-compartment model.
import { k, G, A, S, L, D, frame, scene, basePlate, dialFace, needleD, knob, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-transport";
export const KEEP_ORIGINAL = "The same model as a concentration–time plot";
const W = 600, H = 380;
const PLATE = { x: -104, y: -46, w: 208, d: 104, r: 8 };
const BASE = { x: -74, y: -26, w: 148, d: 50, r: 4 }, BASE_H = 12;
const ZC = 36, RB = 15, PORT_S = 30, PORT_R = 3.5, PORT_TOP = ZC + 38;
const GAUGE_R = 12.5, GAUGE_H = 7, GAUGE_TOP = PORT_TOP + 2.4 + GAUGE_H;
const CLOCK = [-4, 35], CLOCK_R = 9, CON = { x: -22, y: 25.5, w: 44, d: 19.5, r: 3 }, CON_H = 10;
// Model (synthetic example from the guide): equal 1 mL compartments, 10 µM donor, 1 cm², P = 1e-6 m/s.
const MODEL = { C0: 10, k: 2e-4, APC0: 1e-3, T_MAX: 180 }; // k in 1/s; A·P·C0 in nmol/s
const GAUGE_FROM = -0.75 * Math.PI, GAUGE_SPAN = 1.5 * Math.PI;

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -15, 0), [0, -28, GAUGE_TOP + 2], [-PORT_S, 0, GAUGE_TOP + 2], [PORT_S, 0, GAUGE_TOP + 2]],
    W, H, { pad: 30, azimuth: 34 },
  );
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -94, y: -39, w: 26, d: 11, r: 1 } });

  // Twin-position stirrer base, with a speed knob for each puck on its front face.
  sc.slab("stir.base", BASE, 0, BASE_H, { tone: "mid" }, { steps: 5, bevel: 0.8, extra: L(k.sideSeam(BASE, 4, P, 5), { tone: "faint" }) });
  for (const x of [-34, 34]) {
    sc.cyl(`stir.puck${x}`, x, 0, 16, BASE_H, 1.6, { tone: "hi", crease: "lo" }, { steps: 48, extra: L(k.ring(x, 0, 12, BASE_H + 1.6, P, 48), { tone: "faint" }) });
    const Fk = frame([x + Math.sign(x) * 14, BASE.y + BASE.d, 6], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
    sc.disc(`stir.neck${x}`, Fk, 0, 1.6, 2, { tone: "mid", crease: "none" });
    sc.disc(`stir.knob${x}`, Fk, 1.6, 5.6, 3.4, { tone: "mid" }, { extra: L(G.ribsOf(Fk, 1.6, 5.6, 3.4, 18, P, { seams: true }), { tone: "lo" }) });
  }
  // Front console carrying the run timer.
  sc.slab("con.box", CON, 0, CON_H, { tone: "mid" }, { steps: 4, bevel: 0.6, extra: D(k.corners(CON, 2.6).map(([x, y]) => at([x, y, CON_H])), { size: 0.4 }) });
  dialFace(sc, "con.clock", CLOCK, CLOCK_R, CON_H, 4, { ticks: 36, every: 3, crown: false });
  knob(sc, "con.knob", [CON.x + CON.w - 8, CON.y + 9.5], 3.6, CON_H, 5);

  // The two half-cells along x: donor at −x, receiver at +x.
  for (const side of [-1, 1]) {
    const tag = side < 0 ? "donor" : "receiver";
    const F = frame([0, 0, ZC], [side, 0, 0], [0, 1, 0], [0, 0, 1]);
    // Cradle under the body, standing on the stirrer puck.
    const cx = side * 34;
    sc.slab(`${tag}.cradle`, { x: cx - 9, y: -7, w: 18, d: 14, r: 1.5 }, BASE_H + 1.6, ZC - RB - BASE_H - 1.6, { tone: "mid" }, { steps: 3, bevel: 0.4 });
    sc.disc(`${tag}.flange`, F, 0.5, 4.5, 20, { tone: "hi", crease: "lo" });
    // Clamp jaw: a square plate flush on the flange's back face.
    const jaw = [[-23, -23], [23, -23], [23, 23], [-23, 23]];
    sc.fprism(`${tag}.jaw`, F, jaw, 4.5, 7.5, { tone: "mid" }, {
      extra: D([[-16.5, -21], [16.5, -21], [16.5, 21], [-16.5, 21]].map(([u, v]) => k.iso(G.pointOf(F, side > 0 ? 7.5 : 7.5, 0, 0).map((c, i) => c + F.u[i] * u + F.v[i] * v), P)), { size: 0.4 }),
    });
    // Glass body, end bead and end window.
    sc.disc(`${tag}.body`, F, 7.5, 50, RB, { tone: "hi", crease: "lo" }, {
      extra: L(G.arcOf(F, 18, RB, P), { tone: "faint" }) + L(G.arcOf(F, 42, RB, P), { tone: "faint" }),
    });
    sc.disc(`${tag}.bead`, F, 50, 53, RB + 1.2, { tone: "mid" });
    sc.disc(`${tag}.window`, F, 53, 54.6, RB - 3, { tone: "hi", crease: "lo" }, { extra: L(G.circleOf(F, 54.6, RB - 6, P), { tone: "faint" }) });
    // Water-jacket nozzles on the front (+y), rim on the round body.
    for (const s of [16, 44]) {
      const o = G.pointOf(F, s, 0, 0);
      const Fn = frame(o, [0, 1, 0], [1, 0, 0], [0, 0, 1]);
      const r0 = Math.sqrt(RB * RB - 2.4 * 2.4) + 0.05;
      sc.disc(`${tag}.nozzle${s}`, Fn, r0, r0 + 5, 2.4, { tone: "mid" });
      sc.disc(`${tag}.barb${s}`, Fn, r0 + 5, r0 + 7, 3, { tone: "mid" });
    }
    // Sampling port: rim on the round body, up to a collar and the gauge.
    const px = side * PORT_S;
    const z0 = ZC + Math.sqrt(RB * RB - PORT_R * PORT_R) + 0.02;
    sc.cyl(`${tag}.port`, px, 0, PORT_R, z0, PORT_TOP - z0, { tone: "hi", crease: "lo" }, { steps: 24, extra: L(k.sideArc(px, 0, PORT_R, ZC + 26, P, 16), { tone: "faint" }) });
    sc.cyl(`${tag}.collar`, px, 0, 5, PORT_TOP, 2.4, { tone: "mid" }, { steps: 28 });
    const ticks = 20;
    dialFace(sc, `${tag}.gauge`, [px, 0], GAUGE_R, PORT_TOP + 2.4, GAUGE_H, { ticks, every: 4, from: GAUGE_FROM, span: GAUGE_SPAN });
  }
  // Membrane between the flanges: the barrier itself.
  const FM = frame([0, 0, ZC], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  sc.disc("membrane", FM, -0.5, 0.5, 21.4, { tone: "hi", crease: "lo" });
  // Four tie rods between the jaws, with nuts outside each jaw.
  for (const [u, v] of [[-19.5, -19.5], [19.5, -19.5], [19.5, 19.5], [-19.5, 19.5]]) {
    const o = [0, u, ZC + v];
    const Fr = frame(o, [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    sc.disc(`rod${u}${v}`, Fr, -4.5, 4.5, 1.3, { tone: "mid", crease: "none" });
    for (const side of [-1, 1]) {
      const Fs = frame(o, [side, 0, 0], [0, 1, 0], [0, 0, 1]);
      sc.disc(`nut${u}${v}${side}`, Fs, 7.5, 9.6, 2.5, { tone: "mid" }, { steps: 6 });
      sc.disc(`stud${u}${v}${side}`, Fs, 9.6, 11, 1.3, { tone: "mid", crease: "none" });
    }
  }

  const needles = [
    `<path data-part="n-donor" class="iso-line" data-tone="hi" data-free="" d="${needleD(-PORT_S, 0, GAUGE_R - 4, 3, GAUGE_FROM + GAUGE_SPAN, GAUGE_TOP + 0.2, P)}" style="stroke-width:1.1"/>`,
    `<path data-part="n-receiver" class="iso-line" data-tone="lit" data-free="" d="${needleD(PORT_S, 0, GAUGE_R - 4, 3, GAUGE_FROM, GAUGE_TOP + 0.2, P)}" style="stroke-width:1.3"/>`,
    `<path data-part="n-clock" class="iso-line" data-tone="hi" data-free="" d="${needleD(CLOCK[0], CLOCK[1], CLOCK_R - 3.6, 2.4, 0, CON_H + 4.2, P)}" style="stroke-width:1.1"/>`,
  ].join("");
  const body = sc.emit() + needles;
  const svg = k.figureSvg({
    width: W, height: H,
    label: "A side-by-side diffusion cell on a twin stirrer. Two glass half-cells are clamped round a membrane by square jaws and four tie rods. A dial on each sampling port reads concentration from 0 to 10 micromolar; a timer on the front console sets elapsed time. The donor falls from 10 toward 5 and the receiver rises from 0 toward 5; at 60 minutes the receiver holds 2.566 nanomoles.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const M = ${JSON.stringify(MODEL)};
const PORT_S = ${PORT_S}, GAUGE_R = ${GAUGE_R}, GAUGE_TOP = ${GAUGE_TOP}, FROM = ${GAUGE_FROM}, SPAN = ${GAUGE_SPAN};
const CLOCK = ${JSON.stringify(CLOCK)}, CLOCK_R = ${CLOCK_R}, CLOCK_Z = ${CON_H + 4.2};
const needleD = ${needleD.toString()};
${HARNESS}
const nD = part("n-donor"), nR = part("n-receiver"), nC = part("n-clock");
let t = 60, target = 60, shown = -1;
const state = (min) => { const e = Math.exp(-M.k * min * 60); return { cR: 5 * (1 - e), cD: 5 + 5 * e, nR: 5 * (1 - e) }; };
function draw() {
  const s = state(t);
  nD.setAttribute("d", needleD(-PORT_S, 0, GAUGE_R - 4, 3, FROM + SPAN * s.cD / M.C0, GAUGE_TOP + 0.2, P));
  nR.setAttribute("d", needleD(PORT_S, 0, GAUGE_R - 4, 3, FROM + SPAN * s.cR / M.C0, GAUGE_TOP + 0.2, P));
  nC.setAttribute("d", needleD(CLOCK[0], CLOCK[1], CLOCK_R - 3.6, 2.4, (t / M.T_MAX) * 2 * Math.PI, CLOCK_Z, P));
  const m = Math.round(t);
  const sm = state(m);
  const sink = m > 0 ? ((sm.nR / (M.APC0 * m * 60)) - 1) * 100 : 0;
  say(m + " min · receiver " + sm.nR.toFixed(3) + " nmol · sink Papp " + (sink < -0.05 ? "−" + Math.abs(sink).toFixed(1) + "%" : "±0%"));
  if (m !== shown) { shown = m; stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", m + " minutes: receiver " + sm.nR.toFixed(3) + " nanomoles, donor " + (10 - sm.nR).toFixed(3)); }
}
const tourAt = (c) => { c = c % 14; return c < 1 ? 0 : c < 10 ? Math.min(180, (c - 1) * 20) : c < 12 ? 180 : 60; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.25));
  if (Math.abs(target - t) < 0.05) t = target;
  draw();
  return t !== target;
}
const steer = (v) => { target = clamp(v, 0, M.T_MAX); takeOver(); };
const fromX = (e) => { const b = svg.getBoundingClientRect(); return Math.round(clamp(((e.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 36) * 5; };
stage.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") steer(fromX(e)); });
stage.addEventListener("pointerdown", (e) => steer(fromX(e)));
stage.addEventListener("keydown", (e) => {
  let to = null; const st = e.shiftKey ? 30 : 5;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + st;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - st;
  if (e.key === "Home") to = 0; if (e.key === "End") to = M.T_MAX;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) touring = false;
draw();
`);

  const plate = k.plateHtml({
    fig: "Fig 4",
    title: "Diffusion cell",
    hint: "Hover to set the time",
    readout: "60 min · receiver 2.566 nmol · sink Papp −28.7%",
    keys: [
      { mark: "lit", label: "Receiver dial: rises from 0 toward 5 µM" },
      { mark: "raised", label: "Donor dial: falls from 10 toward 5 µM" },
      { mark: "edge", label: "Timer: elapsed minutes, 0–180" },
    ],
    caption: "Calculated example, not experimental data: equal 1 mL half-cells, 10 µM donor, 1 cm² membrane, P = 10⁻⁶ m/s, no loss, feed or sampling. Both sides approach 5 µM, so the receiver's rise slows; dividing its one-hour amount by area, initial donor concentration and time underestimates P by 28.7%.",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Diffusion cell: arrow keys change elapsed time in 5-minute steps" aria-valuemin="0" aria-valuemax="180" aria-valuenow="60">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

if (process.argv[1] && process.argv[1].endsWith("fig_transport.mjs")) {
  const { plate, script, sc, P } = build();
  A.auditOrExit(sc.R, P);
  writePage(new URL("./out/fig_transport.html", import.meta.url).pathname, { title: "Diffusion cell", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_transport.html");
}

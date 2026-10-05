// Fig: what counts as drug input — a rimmed containment tray is the system boundary.
// Inside: reservoir, peristaltic pump and chip on a recirculation loop. Outside: a syringe pump
// feeding through a bulkhead whose totalizer counts input once, and an effluent line to a vial.
import { k, G, A, S, L, D, frame, scene, basePlate, dialFace, needleD, knob, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-boundary";
const W = 600, H = 380;
const PLATE = { x: -138, y: -58, w: 260, d: 116, r: 8 };
const TRAY = { x: -72, y: -48, w: 144, d: 90, r: 3 }, FLOOR = 2, WALL = 12, WT = 2.4;
const RES = [-42, -6], RES_R = 12, RES_TOP = 28, CAP_R = 5, CAP_TOP = 34, PORT_TOP = 37, NIP_R = 1.6, TUBE = 0.75;
const PUMP = { x: -18, y: -28, w: 30, d: 22, r: 2.5 }, PUMP_TOP = 20, ROTOR = [-4, -20], ROTOR_R = 6.4;
const STAGE = { x: 20, y: -2, w: 34, d: 22, r: 2 }, STAGE_TOP = 9, CHIP = { x: 23, y: 0.5, w: 28, d: 17, r: 1.2 }, CHIP_TOP = 12;
const BULK_L = { x: -79, y: -16, w: 14, d: 30, r: 2 }, BULK_R = { x: 65, y: -16, w: 14, d: 30, r: 2 }, BULK_TOP = WALL + 6;
const SYR = { x: -132, y: -2, w: 46, d: 28, r: 2.5 }, SYR_H = 12, BARREL_Z = 18.5, BARREL_R = 4.5;
const VIAL = [100, 12];
// Worked example (guide section 6): 1 mL reservoir at 10 µM; feed and effluent 2 µL/min at 10 µM; loop 50 µL/min; no loss.
const MODEL = { initial: 10, feed: 0.02, loop: 0.5, out: 0.02, T_MAX: 180 };
const IN_FROM = -0.75 * Math.PI, IN_SPAN = 1.5 * Math.PI, IN_FULL = 16, OUT_FULL = 4;

export function build() {
  const P = k.fitProjection([...k.boxCorners(PLATE, -15, 0), [-42, -40, 64], [60, -40, 64]], W, H, { pad: 26, azimuth: 36 });
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: 92, y: -50, w: 28, d: 12, r: 1 } });

  // The tray: floor and four walls. The walls are the system boundary.
  sc.slab("tray.floor", TRAY, 0, FLOOR, { tone: "lo" }, { steps: 4, bevel: 0 , extra: L(k.planOutline(k.insetPlan(TRAY, WT + 3), FLOOR, P, 3), { tone: "faint" }) });
  const walls = {
    back: { x: TRAY.x, y: TRAY.y, w: TRAY.w, d: WT, r: 0.6 },
    left: { x: TRAY.x, y: TRAY.y + WT, w: WT, d: TRAY.d - 2 * WT, r: 0.6 },
    right: { x: TRAY.x + TRAY.w - WT, y: TRAY.y + WT, w: WT, d: TRAY.d - 2 * WT, r: 0.6 },
    front: { x: TRAY.x, y: TRAY.y + TRAY.d - WT, w: TRAY.w, d: WT, r: 0.6 },
  };
  for (const [n, plan] of Object.entries(walls)) sc.slab(`tray.${n}`, plan, FLOOR, WALL - FLOOR, { tone: "mid" }, { steps: 2, bevel: 0.3 });

  // Reservoir bottle with a four-port cap.
  sc.cyl("res.bottle", RES[0], RES[1], RES_R, FLOOR, RES_TOP - FLOOR, { tone: "hi", crease: "lo" }, { steps: 48, extra: L(k.sideArc(RES[0], RES[1], RES_R, 10, P, 32), { tone: "faint" }) + L(k.sideArc(RES[0], RES[1], RES_R, 22, P, 32), { tone: "faint" }) });
  sc.cyl("res.neck", RES[0], RES[1], CAP_R, RES_TOP, 2, { tone: "mid" }, { steps: 28 });
  // A four-port manifold head on the neck: ports in a row along x, so their risers stay apart on screen.
  const HEAD = { x: RES[0] - 14, y: RES[1] - 4, w: 28, d: 8, r: 1.2 };
  sc.slab("res.head", HEAD, RES_TOP + 2, CAP_TOP - RES_TOP - 2, { tone: "mid" }, { steps: 3, bevel: 0.4, extra: D([[HEAD.x + 1.6, HEAD.y + HEAD.d / 2], [HEAD.x + HEAD.w - 1.6, HEAD.y + HEAD.d / 2]].map(([x, y]) => at([x, y, CAP_TOP])), { size: 0.4 }) });
  const ports = { feed: [RES[0] - 9.6, RES[1]], eff: [RES[0] - 3.2, RES[1]], ret: [RES[0] + 3.2, RES[1]], loop: [RES[0] + 9.6, RES[1]] };
  for (const [n, [x, y]] of Object.entries(ports)) sc.cyl(`res.port.${n}`, x, y, NIP_R, CAP_TOP, PORT_TOP - CAP_TOP, { tone: "mid" }, { steps: 16 });

  // Peristaltic pump: housing, face-up rotor (rebuilt live), clamp lever, inlet and outlet nipples.
  sc.slab("pump.body", PUMP, FLOOR, PUMP_TOP - FLOOR, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(PUMP, 8, P, 3), { tone: "faint" }) + D(k.corners(PUMP, 2.4).map(([x, y]) => at([x, y, PUMP_TOP])), { size: 0.4 }) });
  sc.cyl("pump.track", ROTOR[0], ROTOR[1], ROTOR_R + 1.6, PUMP_TOP, 1, { tone: "lo" }, { steps: 40 });
  sc.R.put({ name: "pump.rotor", at: [ROTOR[0], ROTOR[1], PUMP_TOP + 2], svg: `<g data-part="rotor">${rotor(0, P)}</g>`, shapes: [sc.R.solid(A.cylinder(ROTOR[0], ROTOR[1], ROTOR_R, PUMP_TOP + 1, 2.2, { name: "pump.rotor" }))] });
  const nip = { in: [PUMP.x + 6, PUMP.y + PUMP.d - 4], out: [PUMP.x + PUMP.w - 6, PUMP.y + PUMP.d - 4] };
  for (const [n, [x, y]] of Object.entries(nip)) sc.cyl(`pump.${n}`, x, y, NIP_R, PUMP_TOP, 3, { tone: "mid" }, { steps: 16 });
  // Speed knob on the pump's front face.
  const Fk = frame([PUMP.x + PUMP.w / 2, PUMP.y + PUMP.d, 11], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  sc.disc("pump.neck", Fk, 0, 1.2, 1.6, { tone: "mid", crease: "none" });
  sc.disc("pump.knob", Fk, 1.2, 4.6, 3, { tone: "mid" }, { extra: L(G.ribsOf(Fk, 1.2, 4.6, 3, 16, P, { seams: true }), { tone: "lo" }) });

  // Chip on its stage, with inlet and outlet ports and the channel between them.
  sc.slab("chip.stage", STAGE, FLOOR, STAGE_TOP - FLOOR, { tone: "mid" }, { steps: 3, bevel: 0.5 });
  const cin = [CHIP.x + 4, CHIP.y + CHIP.d / 2], cout = [CHIP.x + CHIP.w - 4, CHIP.y + CHIP.d / 2];
  const channel = k.onTop([cin, [cin[0] + 4, cin[1]], [cin[0] + 4, cin[1] - 4], [cin[0] + 10, cin[1] - 4], [cin[0] + 10, cin[1] + 4], [cin[0] + 16, cin[1] + 4], [cin[0] + 16, cin[1]], cout], CHIP_TOP, P);
  sc.slab("chip.body", CHIP, STAGE_TOP, CHIP_TOP - STAGE_TOP, { tone: "hi", crease: "lo" }, { steps: 3, bevel: 0.4, extra: L(channel, { tone: "lo" }) + L(k.ring(cin[0], cin[1], 2.4, CHIP_TOP, P, 16) + k.ring(cout[0], cout[1], 2.4, CHIP_TOP, P, 16), { tone: "faint" }) });
  sc.cyl("chip.in", cin[0], cin[1], NIP_R, CHIP_TOP, 4, { tone: "mid" }, { steps: 16 });
  sc.cyl("chip.out", cout[0], cout[1], NIP_R, CHIP_TOP, 4, { tone: "mid" }, { steps: 16 });

  // Bulkheads on the left and right walls: the only places a line crosses the boundary.
  const bulk = (tag, plan, dialAt) => {
    sc.slab(`${tag}.block`, plan, WALL, BULK_TOP - WALL, { tone: "mid" }, { steps: 3, bevel: 0.5, extra: D([[plan.x + 2, plan.y + 2], [plan.x + plan.w - 2, plan.y + plan.d - 2]].map(([x, y]) => at([x, y, BULK_TOP])), { size: 0.4 }) });
    const outer = [plan.x + 3.6, plan.y + 10], inner = [plan.x + plan.w - 3.6, plan.y + 10];
    sc.cyl(`${tag}.outer`, outer[0], outer[1], NIP_R, BULK_TOP, 3, { tone: "mid" }, { steps: 16 });
    sc.cyl(`${tag}.inner`, inner[0], inner[1], NIP_R, BULK_TOP, 3, { tone: "mid" }, { steps: 16 });
    dialFace(sc, `${tag}.dial`, dialAt, 6.2, BULK_TOP, 3.4, { ticks: 16, every: 4, from: IN_FROM, span: IN_SPAN, crown: false });
    return { outer, inner };
  };
  const BL = bulk("bulkL", BULK_L, [BULK_L.x + 7, BULK_L.y + 20.5]);
  const BR = bulk("bulkR", BULK_R, [BULK_R.x + 7, BULK_R.y + 20.5]);
  // Swap the right block's roles: its inner nipple is on the tray side (−x).
  const BRin = [BULK_R.x + 3.6, BULK_R.y + 10], BRout = [BULK_R.x + BULK_R.w - 3.6, BULK_R.y + 10];

  // Syringe pump outside the boundary.
  sc.slab("syr.base", SYR, 0, SYR_H, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(SYR, 4, P, 3), { tone: "faint" }) });
  for (const y of [3, 21]) sc.slab(`syr.rail${y}`, { x: SYR.x + 3, y: y - 1.2, w: 22, d: 2.4, r: 0.8 }, SYR_H, 1.6, { tone: "mid", crease: "none" }, { steps: 2, bevel: 0 });
  const MAN = { x: SYR.x + SYR.w - 8, y: 8, w: 7, d: 8, r: 1 };
  sc.slab("syr.manifold", MAN, SYR_H, 14, { tone: "mid" }, { steps: 2, bevel: 0.4 });
  sc.cyl("syr.nipple", MAN.x + 3.5, 12, NIP_R, SYR_H + 14, 3, { tone: "mid" }, { steps: 16 });
  const FB = frame([MAN.x, 12, BARREL_Z], [-1, 0, 0], [0, 1, 0], [0, 0, 1]);
  sc.disc("syr.barrel", FB, 0, 18, BARREL_R, { tone: "hi", crease: "lo" }, { extra: L([4, 8, 12].map((s) => G.arcOf(FB, s, BARREL_R, P)).join(""), { tone: "faint" }) });
  sc.disc("syr.flange", FB, 18, 19.6, 7, { tone: "mid" });
  sc.slab("syr.cradle", { x: MAN.x - 14, y: 9, w: 6, d: 6, r: 1 }, SYR_H, BARREL_Z - BARREL_R - SYR_H, { tone: "mid" }, { steps: 2, bevel: 0 });
  // Plunger: a pusher block on the rails, a rod sliding into the barrel flange (rodOut + held clip).
  const STROKE = 8, PUSH_X = SYR.x + 3;
  const gland = 19.6, tip = 19.6 + (MAN.x - 19.6 - (PUSH_X + 6)) + 0; // rod tip at the pusher face at rest
  const rodLen = (MAN.x - 19.6) - (PUSH_X + 6);
  const ROD = G.rodOut(FB, gland, gland + rodLen - 1.4, 1.6, P, { stroke: STROKE });
  const pusherSvg = S(k.slabOf({ x: PUSH_X, y: 4, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 12, P, 2, 0.4), { tone: "mid" })
    + S(G.disc(gland + rodLen - 1.4, gland + rodLen, 5, FB, P), { tone: "mid" });
  const rodSvg = `<clipPath id="fb-rod"><path data-hold d="${ROD.clip}"/></clipPath><g clip-path="url(#fb-rod)">${S(ROD.paths, { tone: "hi", crease: "lo" })}</g>`;
  sc.R.put({ name: "syr.rod", at: G.pointOf(FB, gland + rodLen / 2, 0, 0), svg: `<g data-part="rod">${rodSvg}</g>`, shapes: [sc.R.solid(A.slide(FB, gland, gland + rodLen - 1.4, 1.6, { name: "syr.rod" }))] });
  sc.R.put({ name: "syr.pusher", at: [PUSH_X + 3, 12, SYR_H + 8], svg: `<g data-part="pusher">${pusherSvg}</g>`, shapes: [sc.R.solid(A.slab({ x: PUSH_X, y: 4, w: 6, d: 16, r: 1 }, SYR_H + 1.6, 12, { name: "syr.pusher" }, 2)), sc.R.solid(A.disc(FB, gland + rodLen - 1.4, gland + rodLen, 5, { name: "syr.thumb" }))] });

  // Effluent vial outside the right wall.
  sc.cyl("vial.body", VIAL[0], VIAL[1], 6.5, 0, 18, { tone: "hi", crease: "lo" }, { steps: 32, extra: L(k.sideArc(VIAL[0], VIAL[1], 6.5, 6, P, 24), { tone: "faint" }) });
  sc.cyl("vial.cap", VIAL[0], VIAL[1], 5, 18, 3, { tone: "mid" }, { steps: 28, extra: L(k.knurl(VIAL[0], VIAL[1], 5, 18, 21, 18, P), { tone: "lo" }) });
  sc.cyl("vial.port", VIAL[0], VIAL[1], NIP_R, 21, 2.5, { tone: "mid" }, { steps: 16 });

  // Tubing. Each route leaves its port straight up and lands straight down on the next.
  const fil = (pts) => G.fillet(pts, 7, 10, { P, tube: TUBE });
  const up = (p, z) => [p[0], p[1], z];
  const T = (name, pts, opts) => sc.route(name, fil(pts), TUBE, { maxLength: 12, ...opts });
  const NT = (xy, z) => [xy[0], xy[1], z];
  T("feed.out", [NT([MAN.x + 3.5, 12], SYR_H + 17), NT([MAN.x + 3.5, 12], 46), NT(BL.outer, 46), NT(BL.outer, BULK_TOP + 3)]);
  T("feed.in", [NT(BL.inner, BULK_TOP + 3), NT(BL.inner, 52), NT(ports.feed, 52), NT(ports.feed, PORT_TOP)]);
  T("loop.1", [NT(ports.loop, PORT_TOP), NT(ports.loop, 54), NT(nip.in, 54), NT(nip.in, PUMP_TOP + 3)]);
  T("loop.2", [NT(nip.out, PUMP_TOP + 3), NT(nip.out, 40), NT([cin[0], nip.out[1]], 40), NT(cin, 40), NT(cin, CHIP_TOP + 4)]);
  T("loop.3", [NT(cout, CHIP_TOP + 4), NT(cout, 62), NT([cout[0], -40], 62), NT([ports.ret[0], -40], 62), NT(ports.ret, 62), NT(ports.ret, PORT_TOP)]);
  T("eff.in", [NT(ports.eff, PORT_TOP), NT(ports.eff, 52), NT([ports.eff[0], -24], 52), NT([BRin[0], -24], 52), NT(BRin, 52), NT(BRin, BULK_TOP + 3)]);
  T("eff.out", [NT(BRout, BULK_TOP + 3), NT(BRout, 39), NT([BRout[0], VIAL[1]], 39), NT(VIAL, 39), NT(VIAL, 23.5)]);

  const needles = [
    `<path data-part="n-in" class="iso-line" data-tone="lit" data-free="" d="${needleD(BULK_L.x + 7, BULK_L.y + 20.5, 4, 1.6, IN_FROM, BULK_TOP + 3.6, P)}" style="stroke-width:1.2"/>`,
    `<path data-part="n-out" class="iso-line" data-tone="hi" data-free="" d="${needleD(BULK_R.x + 7, BULK_R.y + 20.5, 4, 1.6, IN_FROM, BULK_TOP + 3.6, P)}" style="stroke-width:1.1"/>`,
  ].join("");
  const body = sc.emit() + needles;
  const svg = k.figureSvg({
    width: W, height: H,
    label: "A containment tray on a bench plate. Inside its rim: a reservoir bottle, a peristaltic pump and a chip on a stage, joined in a recirculation loop. Outside: a syringe pump feeding through a bulkhead on the left wall, whose dial totals the drug introduced, and an effluent line through the right wall to a vial. The loop pump's rotor spins, but what it moves stays inside the tray and is never counted as new input.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const M = ${JSON.stringify(MODEL)};
const IN_FROM = ${IN_FROM}, IN_SPAN = ${IN_SPAN}, IN_FULL = ${IN_FULL}, OUT_FULL = ${OUT_FULL}, DZ = ${BULK_TOP + 3.6};
const DL = ${JSON.stringify([BULK_L.x + 7, BULK_L.y + 20.5])}, DR = ${JSON.stringify([BULK_R.x + 7, BULK_R.y + 20.5])};
const AX = ${JSON.stringify(k.axisVector(P, [1, 0, 0]))}, STROKE = ${STROKE};
const needleD = ${needleD.toString()};
const rotor = ${rotor.toString()};
${HARNESS}
const nIn = part("n-in"), nOut = part("n-out"), rot = part("rotor"), rod = part("rod"), pusher = part("pusher");
let t = 60, target = 60, shown = -1;
const fmt = (v) => v.toFixed(1);
function draw() {
  const introduced = M.initial + M.feed * t, passed = M.loop * t, out = M.out * t;
  nIn.setAttribute("d", needleD(DL[0], DL[1], 4, 1.6, IN_FROM + IN_SPAN * introduced / IN_FULL, DZ, P));
  nOut.setAttribute("d", needleD(DR[0], DR[1], 4, 1.6, IN_FROM + IN_SPAN * out / OUT_FULL, DZ, P));
  rot.innerHTML = rotor(t * Math.PI / 2, P);
  const dx = STROKE * t / M.T_MAX;
  const off = [AX[0] * dx, AX[1] * dx];
  pusher.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")");
  rod.setAttribute("transform", "translate(" + off[0] + " " + off[1] + ")");
  holdStill(rod, off);
  const m = Math.round(t);
  say(m + " min · in " + fmt(M.initial + M.feed * m) + " · loop " + fmt(M.loop * m) + " · out " + fmt(M.out * m) + " nmol");
  if (m !== shown) { shown = m; stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", m + " minutes: introduced " + fmt(M.initial + M.feed * m) + " nanomoles; the loop has carried " + fmt(M.loop * m) + " past its pump, none of it new input; effluent " + fmt(M.out * m)); }
}
const tourAt = (c) => { c = c % 15; return c < 1 ? 0 : c < 11 ? Math.min(180, (c - 1) * 18) : c < 13 ? 180 : 60; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.3));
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
    fig: "Fig 3",
    title: "System boundary",
    hint: "Hover to run the clock",
    readout: "60 min · in 11.2 · loop 30.0 · out 1.2 nmol",
    keys: [
      { mark: "lit", label: "Inlet totalizer: counts drug once, where it crosses the wall" },
      { mark: "raised", label: "Loop pump: moves drug around inside the boundary" },
      { mark: "edge", label: "Tray rim: the system boundary" },
    ],
    caption: "Worked example with no loss: a 1 mL reservoir at 10 µM (10 nmol), feed and effluent at 2 µL/min of 10 µM, loop flow 50 µL/min. After an hour the loop has carried 30 nmol past its pump, yet only 11.2 nmol were introduced. Material uptake would be an internal pool until measured or extracted; disappearance alone cannot identify metabolism.",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="System boundary: arrow keys change elapsed time in 5-minute steps" aria-valuemin="0" aria-valuemax="180" aria-valuenow="60">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

// Live-rebuilt rotor: a disc with three rollers at its rim, turned by angle a about z.
function rotor(a, P) {
  const cx = -4, cy = -20, r = 6.4, z = 21;
  let out = solidSvg(cylinder(cx, cy, r, z, 2.2, P, 40, 0.4), { tone: "hi", crease: "lo" });
  const rollers = [0, 1, 2].map((i) => {
    const b = a + (i * 2 * Math.PI) / 3;
    return [cx + Math.sin(b) * (r - 2), cy - Math.cos(b) * (r - 2)];
  }).sort((p, q) => depthOf([p[0], p[1], 0], P) - depthOf([q[0], q[1], 0], P));
  for (const [x, y] of rollers) out += solidSvg(cylinder(x, y, 1.4, z + 2.2, 1.6, P, 16), { tone: "mid" });
  out += solidSvg(cylinder(cx, cy, 1.6, z + 2.2, 1.2, P, 16), { tone: "mid" });
  return out;
}

if (process.argv[1] && process.argv[1].endsWith("fig_boundary.mjs")) {
  const { plate, script, sc, P } = build();
  // Excused after an 8x look: the riser starts on its manifold port; the tray's back-left wall edge passes 57 units behind it.
  A.auditOrExit(sc.R, P, { crowd: [["loop.1", "tray.left"]] });
  writePage(new URL("./out/fig_boundary.html", import.meta.url).pathname, { title: "System boundary", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_boundary.html");
}

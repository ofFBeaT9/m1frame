// Fig: a twin is a chain of measured handoffs — six scale stations piped in a cascade.
// Each handoff carries an inline meter. Take a meter out and the line is joined by a plain spool:
// nothing measured there, and the output dial's prediction band widens (schematic).
import { k, G, A, S, L, D, frame, scene, basePlate, needleD, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-twin";
const W = 600, H = 380;
const PLATE = { x: -116, y: -50, w: 186, d: 104, r: 8 };
const BW = 24, BD = 20, BH = 18, PZ = 10, PR = 1.8, FL = 3.2;
const ST = [
  { n: "molecule", x: -44, y: -24 }, { n: "cell", x: 0, y: -24 }, { n: "tissue", x: 44, y: -24 },
  { n: "organ", x: 44, y: 24 }, { n: "body", x: 0, y: 24 }, { n: "population", x: -44, y: 24 },
];
const OUT = [-90, 24], OUT_R = 15, OUT_Z = 16, OUT_H = 6;
const MB = 9; // meter box size

const planOf = (s) => ({ x: s.x - BW / 2, y: s.y - BD / 2, w: BW, d: BD, r: 2 });

export function build() {
  const P = k.fitProjection([...k.boxCorners(PLATE, -15, 0), [-44, -24, BH + 16], [0, 24, BH + 22], [-90, 24, 24]], W, H, { pad: 28, azimuth: 66 });
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -108, y: -42, w: 28, d: 11, r: 1 } });

  // Stations: a block each, with a top that says what scale it is.
  ST.forEach((s, i) => {
    const plan = planOf(s);
    sc.slab(`st${i}.block`, plan, 0, BH, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam(plan, 5, P, 3), { tone: "faint" }) + D(k.corners(plan, 2.4).map(([x, y]) => at([x, y, BH])), { size: 0.4 }) });
  });
  const top = BH;
  // 1 molecule: a ball on a pin.
  sc.cyl("st0.pin", ST[0].x, ST[0].y, 1.2, top, 6, { tone: "mid" }, { steps: 14 });
  sc.ball("st0.ball", [ST[0].x, ST[0].y, top + 6 + 5.4], 5.6, { tone: "hi" });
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
  // 6 population: a row of five vials.
  [-8, -4, 0, 4, 8].forEach((dx, j) => {
    sc.cyl(`st5.vial${j}`, ST[5].x + dx, ST[5].y, 1.7, top, 9 + (j % 2) * 2, { tone: "hi", crease: "lo" }, { steps: 14 });
  });

  // Handoff pipes with inline meters (meter box over a plain spool; the box can be taken out).
  const handoffs = [];
  const link = (i, a, b, axis) => {
    const sa = ST[a], sb = ST[b];
    const dir = axis === "x" ? [Math.sign(sb.x - sa.x), 0, 0] : [0, Math.sign(sb.y - sa.y), 0];
    const pa = axis === "x" ? [sa.x + dir[0] * BW / 2, sa.y, PZ] : [sa.x, sa.y + dir[1] * BD / 2, PZ];
    const pb = axis === "x" ? [sb.x - dir[0] * BW / 2, sb.y, PZ] : [sb.x, sb.y - dir[1] * BD / 2, PZ];
    const Fa = frame(pa, dir, axis === "x" ? [0, 1, 0] : [1, 0, 0], [0, 0, 1]);
    const Fb = frame(pb, dir.map((v) => -v), axis === "x" ? [0, 1, 0] : [1, 0, 0], [0, 0, 1]);
    sc.disc(`h${i}.flA`, Fa, 0, 1.4, FL, { tone: "mid" });
    sc.disc(`h${i}.flB`, Fb, 0, 1.4, FL, { tone: "mid" });
    const len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
    const mid = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, PZ];
    const g0 = len / 2 - MB / 2, g1 = len / 2 + MB / 2;
    // Pipe from flange face to flange face, gapped where the meter (or spool) sits.
    const route = [G.add3(pa, G.mul3(dir, 1.4)), G.add3(pb, G.mul3(dir, -1.4))];
    sc.route(`h${i}.pipe`, route, PR, { gaps: [[g0 - 1.4, g1 - 1.4]], maxLength: 30 });
    // Spool and meter as one item: the spool shows only when the meter is out.
    const Fm = frame(G.add3(pa, G.mul3(dir, g0)), dir, Fa.u, Fa.v);
    const spool = S(G.disc(0, 0.8, PR + 1.2, Fm, P), { tone: "mid" }) + S(G.disc(0.8, MB - 0.8, PR, Fm, P), { tone: "hi", crease: "lo" }) + S(G.disc(MB - 0.8, MB, PR + 1.2, Fm, P), { tone: "mid" });
    const box = { x: mid[0] - MB / 2, y: mid[1] - MB / 2, w: MB, d: MB, r: 1 };
    const meter = S(k.slabOf(box, 0, PZ + 5, P, 2, 0.4), { tone: "mid" })
      + S(k.cylinder(mid[0], mid[1], 3.6, PZ + 5, 1.6, P, 28, 0.3), { tone: "hi", crease: "lo" })
      + lineSvg(radialTicks(mid[0], mid[1], 3.2, 8, 4, PZ + 6.6, [0.7, 1.2], P, -0.75 * Math.PI, 1.5 * Math.PI).minor + radialTicks(mid[0], mid[1], 3.2, 8, 4, PZ + 6.6, [0.7, 1.2], P, -0.75 * Math.PI, 1.5 * Math.PI).major, { tone: "lo" })
      + `<path class="iso-line" data-tone="hi" data-free="" d="${needleD(mid[0], mid[1], 2.4, 0.8, 0.2, PZ + 6.8, P)}"/>`;
    sc.R.put({ name: `h${i}.meter`, at: [mid[0], mid[1], PZ], svg: `<g data-part="h${i}">${spool}<g class="tw-meter" style="transition:opacity 300ms">${meter}</g></g>`, shapes: [sc.R.solid(A.slab(box, 0, PZ + 6.6, { name: `h${i}.meter`, owner: `h${i}.pipe` }, 2))] });
    handoffs.push(mid);
  };
  link(0, 0, 1, "x"); link(1, 1, 2, "x"); link(2, 2, 3, "y"); link(3, 3, 4, "x"); link(4, 4, 5, "x");

  // Output dial on a pedestal: the prediction band (lit edges) around the central estimate.
  sc.slab("out.ped", { x: OUT[0] - 10, y: OUT[1] - 10, w: 20, d: 20, r: 2 }, 0, OUT_Z, { tone: "mid" }, { steps: 3, bevel: 0.6, extra: L(k.sideSeam({ x: OUT[0] - 10, y: OUT[1] - 10, w: 20, d: 20, r: 2 }, 5, P, 3), { tone: "faint" }) });
  const t = k.radialTicks(OUT[0], OUT[1], OUT_R - 2, 30, 5, OUT_Z + OUT_H, [1.2, 2.6], P, -0.75 * Math.PI, 1.5 * Math.PI);
  sc.cyl("out.dial", OUT[0], OUT[1], OUT_R, OUT_Z, OUT_H, { tone: "hi", crease: "lo" }, { steps: 64, bevel: 0.8, extra: L(k.knurl(OUT[0], OUT[1], OUT_R, OUT_Z + OUT_H - 3, OUT_Z + OUT_H, 60, P, 0.3), { tone: "lo" }) + L(k.sideArc(OUT[0], OUT[1], OUT_R, OUT_Z + OUT_H - 3, P, 40), { tone: "faint" }) + L(k.ring(OUT[0], OUT[1], OUT_R - 2, OUT_Z + OUT_H, P, 64), { tone: "lo" }) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) + L(k.ring(OUT[0], OUT[1], 1.4, OUT_Z + OUT_H, P, 16), { tone: "mid" }) });

  const bandD = (w) => band(OUT[0], OUT[1], OUT_R - 4.2, OUT_Z + OUT_H + 0.2, w, P);
  const needles = `<path data-part="band" class="iso-line" data-tone="lit" data-free="" d="${bandD(0.12)}" style="stroke-width:1.2"/><path class="iso-line" data-tone="hi" data-free="" d="${needleD(OUT[0], OUT[1], OUT_R - 4.2, 2.6, 0, OUT_Z + OUT_H + 0.2, P)}" style="stroke-width:1.1"/>`;
  const body = sc.emit() + needles;
  const svg = k.figureSvg({
    width: W, height: H,
    label: "Six station blocks in a U on a bench plate, joined in order by pipes: molecule, cell, tissue along the back row, then organ circuit, body and population along the front. Each of the five pipes carries an inline meter. When a meter is taken out, a plain spool joins the pipe instead, and the band on the output dial at the front left widens.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const OUT = ${JSON.stringify(OUT)}, R = ${OUT_R - 4.2}, Z = ${OUT_Z + OUT_H + 0.2};
const band = ${band.toString()};
${HARNESS}
const meters = [0, 1, 2, 3, 4].map((i) => part("h" + i).querySelector(".tw-meter"));
const bandEl = part("band");
const NAMES = ["molecule→cell", "cell→tissue", "tissue→organ", "organ→body", "body→population"];
const present = [true, true, true, true, true];
let w = 0.12, wv = { x: 0.12, v: 0 }, last$ = "";
function widthOf() { return 0.12 + 0.17 * present.filter((p) => !p).length; }
function draw() {
  bandEl.setAttribute("d", band(OUT[0], OUT[1], R, Z, wv.x, P));
  const miss = present.map((p, i) => (p ? null : NAMES[i])).filter(Boolean);
  say((5 - miss.length) + " of 5 handoffs measured" + (miss.length ? " · " + miss.length + " by assumption" : ""));
  const text = miss.length ? "Unmeasured: " + miss.join(", ") : "All five handoffs measured";
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuetext", text); }
}
const tour = [[1.2, 2], [2.4, 4], [3.6, 1], [6.5, -1]];
let ti = 0;
function step(dt, calm) {
  if (touring) {
    clock += dt;
    const c = clock % 9;
    const want = [true, true, true, true, true];
    if (c > 1.2) want[2] = false;
    if (c > 2.6) want[4] = false;
    if (c > 4.0) want[0] = false;
    if (c > 7.2) want.fill(true);
    want.forEach((v, i) => setMeter(i, v));
  }
  const target = widthOf();
  if (calm) { wv.x = target; wv.v = 0; } else { const om = 1 / 0.3; wv.v += (om * om * (target - wv.x) - 2 * om * wv.v) * dt; wv.x += wv.v * dt; if (Math.abs(target - wv.x) < 1e-4 && Math.abs(wv.v) < 1e-4) { wv.x = target; wv.v = 0; } }
  draw();
  return wv.x !== target;
}
function setMeter(i, v) { if (present[i] === v) return; present[i] = v; meters[i].style.opacity = v ? "1" : "0"; }
// Click toggles the meter nearest the pointer (screen positions from the build).
const SPOTS = ${JSON.stringify(handoffs.map((m) => k.iso([m[0], m[1], PZ + 6], P)))};
const VB = ${JSON.stringify([W, H])};
stage.addEventListener("pointerdown", (e) => {
  const b = svg.getBoundingClientRect();
  const x = ((e.clientX - b.left) / b.width) * VB[0], y = ((e.clientY - b.top) / b.height) * VB[1];
  let best = -1, dist = 26;
  SPOTS.forEach(([sx, sy], i) => { const d = Math.hypot(sx - x, sy - y); if (d < dist) { dist = d; best = i; } });
  if (best < 0) return;
  takeOver(); setMeter(best, !present[best]); run();
});
stage.addEventListener("pointermove", (e) => {
  const b = svg.getBoundingClientRect();
  const x = ((e.clientX - b.left) / b.width) * VB[0], y = ((e.clientY - b.top) / b.height) * VB[1];
  stage.style.cursor = SPOTS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 26) ? "pointer" : "";
});
stage.addEventListener("keydown", (e) => {
  if (/^[1-5]$/.test(e.key)) { const i = Number(e.key) - 1; takeOver(); setMeter(i, !present[i]); run(); e.preventDefault(); }
  if (e.key === "Home") { takeOver(); present.forEach((_, i) => setMeter(i, true)); run(); e.preventDefault(); }
});
if (still.matches) touring = false;
draw();
`);

  const plate = k.plateHtml({
    fig: "Fig 7",
    title: "Measured handoffs",
    hint: "Click a meter or press 1–5",
    readout: "5 of 5 handoffs measured",
    keys: [
      { mark: "lit", label: "Band edges: prediction uncertainty (schematic)" },
      { mark: "raised", label: "Inline meter on each handoff; a plain spool when removed" },
      { mark: "edge", label: "Back row: molecule, cell, tissue · front: organ circuit, body, population" },
    ],
    caption: "Proposed architecture; band widths are schematic, not computed uncertainties. Each pipe is a model and each meter an independent measurement of the quantity it hands on: unbound intracellular concentration, pathway activity, clearance and permeability, organ CL, F and Kp with a declared scaling rule, and parameter distributions. A handoff that is never measured joins two scales by assumption. Data assimilation runs both ways (sections 8 and 10).",
    body: `<div class="iso-stage" tabindex="0" role="group" aria-label="Twin handoffs: press 1 to 5 to take a meter out or put it back; Home restores all">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

// Two band edges on the output dial, at ±w radians around the central estimate (angle 0).
function band(x, y, r, z, w, P) {
  const edge = (a) => lineOnTop([x + Math.sin(a) * r * 0.35, y - Math.cos(a) * r * 0.35], [x + Math.sin(a) * r, y - Math.cos(a) * r], z, P);
  return edge(-w) + edge(w);
}

if (process.argv[1] && process.argv[1].endsWith("fig_twin.mjs")) {
  const { plate, script, sc, P } = build();
  A.auditOrExit(sc.R, P);
  writePage(new URL("./out/fig_twin.html", import.meta.url).pathname, { title: "Measured handoffs", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_twin.html");
}

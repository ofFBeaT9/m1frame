// Fig: why the accumulator needs one more bit — a crank with a 16-notch index plate
// drives a 12-bit and a 13-bit dial counter. Each notch adds one lane product (−128 × −1 = +128).
import { k, G, S, L, D, scene, basePlate, dialFace, needleD, knob, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-range";
const W = 600, H = 380;
const PLATE = { x: -132, y: -62, w: 264, d: 124, r: 8 };
const BOX = { x: -20, y: -20, w: 40, d: 40, r: 3 };
const BOX_H = 22, LID_H = 3, IDX_Z = BOX_H + LID_H, IDX_R = 15, IDX_H = 2.2;
const HUB_Z = IDX_Z + IDX_H, HUB_H = 3.4, ARM_Z = HUB_Z + HUB_H, ARM_H = 2.4, ARM_L = 17, KNOB_R = 3, KNOB_H = 9;
const DIALS = [{ name: "d12", x: -82, bits: 12 }, { name: "d13", x: 82, bits: 13 }];
const HOUSE = 23, HOUSE_H = 16, DIAL_R = 24, DIAL_Z = HOUSE_H, DIAL_H = 9, DIAL_TOP = DIAL_Z + DIAL_H;
const SHAFT_Z = 9, SHAFT_R = 2.4, LANES = 16, PRODUCT = 128;

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -15, 0), [0, 0, ARM_Z + ARM_H + KNOB_H], [-82, 0, DIAL_TOP + 4], [82, 0, DIAL_TOP + 4]],
    W, H, { pad: 30, azimuth: 38 },
  );
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -54, y: PLATE.y + 10, w: 30, d: 13, r: 1 } });

  // Crank gearbox: body, side inspection plate, lid with screws.
  sc.slab("box.body", BOX, 0, BOX_H, { tone: "mid" }, { steps: 4, bevel: 0.6, extra: L(k.sideSeam(BOX, 6, P, 4), { tone: "faint" }) });
  const lid = k.insetPlan(BOX, 1.2);
  sc.slab("box.lid", lid, BOX_H, LID_H, { tone: "mid" }, {
    steps: 4, bevel: 0.5,
    extra: D(k.corners(lid, 3.4).map(([x, y]) => at([x, y, BOX_H + LID_H])), { size: 0.45 }),
  });
  // Inspection cover on the front face (+y), a thin plate.
  sc.slab("box.cover", { x: -12, y: BOX.y + BOX.d, w: 24, d: 1.2, r: 0.4 }, 5, 12, { tone: "mid" }, {
    steps: 2, bevel: 0,
    extra: D([[-10, 6.5], [10, 6.5], [-10, 15.5], [10, 15.5]].map(([x, z]) => at([x, BOX.y + BOX.d + 1.2, z])), { size: 0.4 }),
  });
  // Index plate with 16 notches: one per lane.
  const idx = k.radialTicks(0, 0, IDX_R - 0.8, LANES, 4, IDX_Z + IDX_H, [1.6, 3], P);
  sc.cyl("box.index", 0, 0, IDX_R, IDX_Z, IDX_H, { tone: "hi", crease: "lo" }, {
    steps: 48, bevel: 0.5,
    extra: L(idx.minor, { tone: "lo" }) + L(idx.major, { tone: "mid" }) + L(k.ring(0, 0, IDX_R - 4.6, IDX_Z + IDX_H, P, 48), { tone: "faint" }),
  });
  sc.cyl("box.hub", 0, 0, 4.2, HUB_Z, HUB_H, { tone: "mid" }, { steps: 24 });
  // Pawl: a pivot post and a lever whose tip sits in a notch.
  sc.cyl("box.pawlpost", 12, 13.5, 1.8, IDX_Z, 4.4, { tone: "mid" }, { steps: 16 });
  sc.prism("box.pawl", [[11, 12.2], [13.2, 13.6], [8.6, 16.6], [6.8, 15.4]].map(([x, y]) => [x - 1, y - 2.6]), IDX_Z + IDX_H, 1.2, { tone: "hi", crease: "lo" });

  // Crank (rebuilt live): arm + knob, drawn as one item at rest.
  const crankSvg = (theta) => crank(theta, P);
  sc.R.put({
    name: "crank", at: [ARM_L / 2, 0, ARM_Z + 3], svg: `<g data-part="crank">${crankSvg(0)}</g>`,
    shapes: [sc.R.solid(A_slabArm()), sc.R.solid(cylShape(0, -ARM_L, KNOB_R, ARM_Z + ARM_H, KNOB_H, "crank.knob"))],
  });

  // Dial counters with housings and shafts.
  for (const d of DIALS) {
    const hp = { x: d.x - HOUSE, y: -HOUSE, w: HOUSE * 2, d: HOUSE * 2, r: 4 };
    sc.slab(`${d.name}.house`, hp, 0, HOUSE_H, { tone: "mid" }, {
      steps: 5, bevel: 0.7,
      extra: L(k.sideSeam(hp, 4, P, 5), { tone: "faint" }) + D(k.corners(hp, 4).map(([x, y]) => at([x, y, HOUSE_H])), { size: 0.45 }),
    });
    const per = 2 ** d.bits;              // counts per full turn
    const ticks = per / PRODUCT;          // one tick per lane product
    // Seam where the signed range turns over (+max next to −min), at half a turn.
    const seam = k.lineOnTop([d.x, DIAL_R - 9.5], [d.x, DIAL_R - 3.2], DIAL_TOP, P);
    const negative = k.onTop(Array.from({ length: 33 }, (_, i) => {
      const a = Math.PI + (i / 32) * Math.PI;
      return [d.x + Math.sin(a) * (DIAL_R - 9.5), -Math.cos(a) * (DIAL_R - 9.5)];
    }), DIAL_TOP, P);
    const zero = k.lineOnTop([d.x, -(DIAL_R - 3.2)], [d.x, -(DIAL_R - 9.5)], DIAL_TOP, P);
    dialFace(sc, `${d.name}.dial`, [d.x, 0], DIAL_R, DIAL_Z, DIAL_H, {
      ticks, every: ticks / 4,
      extra: L(negative, { tone: "faint" }) + L(zero, { tone: "hi" }) + `<path class="iso-line" data-tone="hi" d="${seam}" style="stroke-width:1.2"/>`,
    });
    sc.slab(`${d.name}.plate`, { x: d.x - 13, y: HOUSE, w: 18, d: 1, r: 0.3 }, 4, 8, { tone: "mid" }, {
      steps: 2, bevel: 0,
      extra: D([[d.x - 11.4, 5.4], [d.x + 3.4, 5.4], [d.x - 11.4, 10.6], [d.x + 3.4, 10.6]].map(([x, z]) => at([x, HOUSE + 1, z])), { size: 0.4 }),
    });
    // Shaft from gearbox to housing, with a coupling at each end.
    const dir = Math.sign(d.x);
    const F = G.frameAlong([0, 0, SHAFT_Z], [dir, 0, 0]);
    const s0 = BOX.w / 2, s1 = Math.abs(d.x) - HOUSE;
    sc.disc(`${d.name}.coupA`, F, s0, s0 + 4, 4.2, { tone: "mid" }, { extra: L(G.arcOf(F, s0 + 2, 4.2, P), { tone: "faint" }) });
    sc.disc(`${d.name}.shaft`, F, s0 + 4, s1 - 4, SHAFT_R, { tone: "hi", crease: "lo" });
    sc.disc(`${d.name}.coupB`, F, s1 - 4, s1, 4.2, { tone: "mid" }, { extra: L(G.arcOf(F, s1 - 2, 4.2, P), { tone: "faint" }) });
    // A lock knob on the housing front.
    sc.slab(`${d.name}.neck`, { x: d.x + 9, y: HOUSE, w: 3, d: 2.4, r: 0.6 }, 6, 4, { tone: "mid", crease: "none" }, { steps: 2, bevel: 0 });
    knob(sc, `${d.name}.lock`, [d.x + 10.5, HOUSE + 4.4], 2.4, 4.6, 6.8, {});
  }
  // Needles (rebuilt live).
  const needles = DIALS.map((d, i) => `<path data-part="needle-${d.name}" class="iso-line" data-tone="${i === 0 ? "lit" : "hi"}" data-free="" d="${needleD(d.x, 0, DIAL_R - 4.2, 3.6, 0, DIAL_TOP + 0.2, P)}" style="stroke-width:${i === 0 ? 1.3 : 1.1}"/>`).join("");

  const body = sc.emit() + needles;
  const svg = k.figureSvg({
    width: W, height: H,
    label: "A crank on a gearbox turns two dial counters. Its index plate has 16 notches, one per lane; each notch adds the product −128 × −1 = +128. The left counter has 12 signed bits, so a full turn is 4,096 and +2,048 lands on the seam where it reads −2,048. The right counter has 13 bits, so +2,048 is a quarter turn and reads correctly.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const DIALS = ${JSON.stringify(DIALS)}; const DIAL_R = ${DIAL_R}, DIAL_TOP = ${DIAL_TOP};
const LANES = ${LANES}, PRODUCT = ${PRODUCT};
const ARM_Z = ${ARM_Z}, ARM_H = ${ARM_H}, ARM_L = ${ARM_L}, KNOB_R = ${KNOB_R}, KNOB_H = ${KNOB_H};
const needleD = ${needleD.toString()};
const crank = ${crank.toString()};
${HARNESS}
const crankEl = part("crank");
const needles = DIALS.map((d) => part("needle-" + d.name));
const signed = (v, bits) => { const m = 2 ** bits, h = m / 2; return ((((v + h) % m) + m) % m) - h; };
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
let lanes = 0, target = 0, turn = 0, shown = -1;
function draw() {
  crankEl.innerHTML = crank(turn * 2 * Math.PI / LANES, P);
  const value = turn * PRODUCT;
  DIALS.forEach((d, i) => {
    const a = (value / 2 ** d.bits) * 2 * Math.PI;
    needles[i].setAttribute("d", needleD(d.x, 0, DIAL_R - 4.2, 3.6, a, DIAL_TOP + 0.2, P));
  });
  const n = Math.round(turn);
  if (Math.abs(turn - n) < 0.02) {
    const sum = n * PRODUCT;
    say(n + " lanes · 12-bit " + fmt(signed(sum, 12)) + " · 13-bit " + fmt(signed(sum, 13)));
    if (n !== shown) { shown = n; stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", n + " lanes added: 12-bit reads " + fmt(signed(sum, 12)) + ", 13-bit reads " + fmt(signed(sum, 13))); }
  }
}
const tourAt = (t) => { const c = t % 12.5; return c < 1.2 ? 0 : Math.min(LANES, Math.floor((c - 1.2) / 0.55) + 1) * (c < 11.2 ? 1 : 0); };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  turn = calm ? target : turn + (target - turn) * (1 - Math.exp(-dt / 0.22));
  if (Math.abs(target - turn) < 0.002) turn = target;
  draw();
  return turn !== target;
}
const steer = (n) => { target = clamp(Math.round(n), 0, LANES); takeOver(); };
stage.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const b = svg.getBoundingClientRect(); steer(clamp(((e.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * LANES); });
stage.addEventListener("pointerdown", (e) => { const b = svg.getBoundingClientRect(); steer(clamp(((e.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * LANES); });
stage.addEventListener("keydown", (e) => {
  const step1 = e.shiftKey ? 4 : 1; let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + step1;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - step1;
  if (e.key === "Home") to = 0; if (e.key === "End") to = LANES;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) { touring = false; target = LANES; turn = LANES; }
draw();
`);

  const plate = k.plateHtml({
    fig: "Fig 5",
    title: "Accumulator width",
    hint: "Hover to add lanes",
    readout: "0 lanes · 12-bit 0 · 13-bit 0",
    keys: [
      { mark: "lit", label: "12-bit needle: wraps to −2,048 at the 16th lane" },
      { mark: "raised", label: "13-bit counter: +2,048 is a quarter turn" },
      { mark: "edge", label: "Seam: where +max meets −min" },
    ],
    caption: "Each notch of the crank adds one lane product, −128 × −1 = +128. Sixteen notches sum to +2,048: one count past the 12-bit maximum of +2,047, so the left counter crosses its seam and reads −2,048. Thirteen bits cover −4,096 to +4,095. The SPI word stays 16-bit, sign-extended.",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Accumulator counters: arrow keys add or remove lanes" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

// Live-rebuilt crank: a straight arm from the hub and a knurled knob at its end.
function crank(theta, P) {
  const L_ = 17, w = 2.6, z = 30.6, h = 2.4, kr = 3, kh = 9;
  const c = Math.cos(theta), s = Math.sin(theta);
  const pt = (along, side) => [along * s + side * c, -along * c + side * s];
  const ring = [pt(-3.4, -w), pt(L_, -w), pt(L_ + w, 0), pt(L_, w), pt(-3.4, w)];
  const [kx, ky] = pt(L_, 0);
  return solidSvg(extrude(ring, z, h, P, { bevel: 0.4 }), { tone: "mid" })
    + solidSvg(cylinder(kx, ky, kr, z + h, kh, P, 24), { tone: "hi", crease: "lo" })
    + lineSvg(knurl(kx, ky, kr, z + h, z + h + kh, 16, P), { tone: "lo" })
    + dotsSvg([iso([0, 0, z + h], P)], { size: 0.6 });
}
// Shapes for the audit at rest (theta = 0: arm along −y).
import * as A from "../ext/anatomy/kit/audit.mjs";
function A_slabArm() { return A.extruded([[-2.6, 3.4], [-2.6, -17], [0, -19.6], [2.6, -17], [2.6, 3.4]], 30.6, 2.4, { name: "crank.arm" }); }
function cylShape(x, y, r, z, h, name) { return A.cylinder(x, y, r, z, h, { name }); }

if (process.argv[1] && process.argv[1].endsWith("fig_range.mjs")) {
  const { plate, script, sc, P } = build();
  A.auditOrExit(sc.R, P);
  writePage(new URL("./out/fig_range.html", import.meta.url).pathname, { title: "Accumulator width", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_range.html");
}

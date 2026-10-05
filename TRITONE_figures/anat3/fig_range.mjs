// Fig 5: why the accumulator needs one more bit — a crank with a 16-notch index plate
// drives a 12-bit and a 13-bit dial counter. Each notch adds one lane product (−128 × −1 = +128).
import { k, G, A, L, D, makeFigure, basePlate, dialFace, needleD, knob } from "./core.mjs";

const PLATE = { x: -132, y: -62, w: 264, d: 124, r: 8 };
const BOX = { x: -20, y: -20, w: 40, d: 40, r: 3 };
const BOX_H = 22, LID_H = 3, IDX_Z = BOX_H + LID_H, IDX_R = 15, IDX_H = 2.2;
const HUB_Z = IDX_Z + IDX_H, HUB_H = 3.4, ARM_Z = HUB_Z + HUB_H, ARM_H = 2.4, ARM_L = 17, KNOB_R = 3, KNOB_H = 9;
const DIALS = [{ name: "d12", x: -82, bits: 12 }, { name: "d13", x: 82, bits: 13 }];
const HOUSE = 23, HOUSE_H = 16, DIAL_R = 24, DIAL_Z = HOUSE_H, DIAL_H = 9, DIAL_TOP = DIAL_Z + DIAL_H;
const SHAFT_Z = 9, SHAFT_R = 2.4, LANES = 16, PRODUCT = 128;

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -54, y: PLATE.y + 10, w: 30, d: 13, r: 1 } });
  sc.slab("box.body", BOX, 0, BOX_H, { tone: "mid" }, { steps: 4, bevel: 0.6, extra: L(k.sideSeam(BOX, 6, P, 4), { tone: "faint" }), tint: "drug" });
  const lid = k.insetPlan(BOX, 1.2);
  sc.slab("box.lid", lid, BOX_H, LID_H, { tone: "mid" }, { steps: 4, bevel: 0.5, extra: D(k.corners(lid, 3.4).map(([x, y]) => at([x, y, BOX_H + LID_H])), { size: 0.45 }), tint: "drug" });
  sc.slab("box.cover", { x: -12, y: BOX.y + BOX.d, w: 24, d: 1.2, r: 0.4 }, 5, 12, { tone: "mid" }, { steps: 2, bevel: 0, extra: D([[-10, 6.5], [10, 6.5], [-10, 15.5], [10, 15.5]].map(([x, z]) => at([x, BOX.y + BOX.d + 1.2, z])), { size: 0.4 }) });
  const idx = k.radialTicks(0, 0, IDX_R - 0.8, LANES, 4, IDX_Z + IDX_H, [1.6, 3], P);
  sc.cyl("box.index", 0, 0, IDX_R, IDX_Z, IDX_H, { tone: "hi", crease: "lo" }, { steps: 48, bevel: 0.5, extra: L(idx.minor, { tone: "lo" }) + L(idx.major, { tone: "mid" }) + L(k.ring(0, 0, IDX_R - 4.6, IDX_Z + IDX_H, P, 48), { tone: "faint" }), tint: "drug" });
  sc.cyl("box.hub", 0, 0, 4.2, HUB_Z, HUB_H, { tone: "mid" }, { steps: 24 });
  sc.cyl("box.pawlpost", 12, 13.5, 1.8, IDX_Z, 4.4, { tone: "mid" }, { steps: 16 });
  sc.prism("box.pawl", [[11, 12.2], [13.2, 13.6], [8.6, 16.6], [6.8, 15.4]].map(([x, y]) => [x - 1, y - 2.6]), IDX_Z + IDX_H, 1.2, { tone: "hi", crease: "lo" });
  sc.put("crank", [ARM_L / 2, 0, ARM_Z + 3], `<g data-part="crank">${crank(0, P)}</g>`, [
    A.extruded([[-2.6, 3.4], [-2.6, -17], [0, -19.6], [2.6, -17], [2.6, 3.4]], ARM_Z, ARM_H, { name: "crank.arm" }),
    A.cylinder(0, -ARM_L, KNOB_R, ARM_Z + ARM_H, KNOB_H, { name: "crank.knob" }),
  ]);
  for (const d of DIALS) {
    const tint = d.bits === 12 ? "limit" : "ok";
    const hp = { x: d.x - HOUSE, y: -HOUSE, w: HOUSE * 2, d: HOUSE * 2, r: 4 };
    sc.slab(`${d.name}.house`, hp, 0, HOUSE_H, { tone: "mid" }, { steps: 5, bevel: 0.7, extra: L(k.sideSeam(hp, 4, P, 5), { tone: "faint" }) + D(k.corners(hp, 4).map(([x, y]) => at([x, y, HOUSE_H])), { size: 0.45 }), tint });
    const ticks = 2 ** d.bits / PRODUCT;
    const seam = k.lineOnTop([d.x, DIAL_R - 9.5], [d.x, DIAL_R - 3.2], DIAL_TOP, P);
    const negative = k.onTop(Array.from({ length: 33 }, (_, i) => { const a = Math.PI + (i / 32) * Math.PI; return [d.x + Math.sin(a) * (DIAL_R - 9.5), -Math.cos(a) * (DIAL_R - 9.5)]; }), DIAL_TOP, P);
    const zero = k.lineOnTop([d.x, -(DIAL_R - 3.2)], [d.x, -(DIAL_R - 9.5)], DIAL_TOP, P);
    dialFace(sc, `${d.name}.dial`, [d.x, 0], DIAL_R, DIAL_Z, DIAL_H, {
      ticks, every: ticks / 4,
      extra: L(negative, { tone: "faint" }) + L(zero, { tone: "hi" }) + `<path class="iso-line" style="stroke:var(--role-limit);stroke-width:1.6" d="${seam}"/>`,
    });
    sc.slab(`${d.name}.plate`, { x: d.x - 13, y: HOUSE, w: 18, d: 1, r: 0.3 }, 4, 8, { tone: "mid" }, { steps: 2, bevel: 0, extra: D([[d.x - 11.4, 5.4], [d.x + 3.4, 5.4], [d.x - 11.4, 10.6], [d.x + 3.4, 10.6]].map(([x, z]) => at([x, HOUSE + 1, z])), { size: 0.4 }) });
    const dir = Math.sign(d.x);
    const F = G.frameAlong([0, 0, SHAFT_Z], [dir, 0, 0]);
    const s0 = BOX.w / 2, s1 = Math.abs(d.x) - HOUSE;
    sc.disc(`${d.name}.coupA`, F, s0, s0 + 4, 4.2, { tone: "mid" }, { extra: L(G.arcOf(F, s0 + 2, 4.2, P), { tone: "faint" }) });
    sc.disc(`${d.name}.shaft`, F, s0 + 4, s1 - 4, SHAFT_R, { tone: "hi", crease: "lo" }, { tint: "drug" });
    sc.disc(`${d.name}.coupB`, F, s1 - 4, s1, 4.2, { tone: "mid" }, { extra: L(G.arcOf(F, s1 - 2, 4.2, P), { tone: "faint" }) });
    sc.slab(`${d.name}.neck`, { x: d.x + 9, y: HOUSE, w: 3, d: 2.4, r: 0.6 }, 6, 4, { tone: "mid", crease: "none" }, { steps: 2, bevel: 0 });
    knob(sc, `${d.name}.lock`, [d.x + 10.5, HOUSE + 4.4], 2.4, 4.6, 6.8, {});
  }
  return DIALS.map((d, i) => `<g data-n="${d.name}.needle"><path data-part="needle-${d.name}" class="iso-line" data-free="" style="stroke:${i === 0 ? "var(--role-limit)" : "var(--role-ok)"};stroke-width:1.8" d="${needleD(d.x, 0, DIAL_R - 4.2, 3.6, 0, DIAL_TOP + 0.2, P)}"/></g>`).join("");
}

// Live-rebuilt crank: a straight arm from the hub and a knurled knob at its end.
function crank(theta, P) {
  const L_ = 17, w = 2.6, z = 30.6, h = 2.4, kr = 3, kh = 9;
  const c = Math.cos(theta), s = Math.sin(theta);
  const pt = (along, side) => [along * s + side * c, -along * c + side * s];
  const ring = [pt(-3.4, -w), pt(L_, -w), pt(L_ + w, 0), pt(L_, w), pt(-3.4, w)];
  const [kx, ky] = pt(L_, 0);
  return '<g class="t-drug">' + solidSvg(extrude(ring, z, h, P, { bevel: 0.4 }), { tone: "mid" })
    + solidSvg(cylinder(kx, ky, kr, z + h, kh, P, 24), { tone: "hi", crease: "lo" }) + '</g>'
    + lineSvg(knurl(kx, ky, kr, z + h, z + h + kh, 16, P), { tone: "lo" })
    + dotsSvg([iso([0, 0, z + h], P)], { size: 0.6 });
}

const LIVE = `
const signed = (v, bits) => { const m = 2 ** bits, h = m / 2; return ((((v + h) % m) + m) % m) - h; };
const fmt = (v) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
let target = 0, turn = 0, shown = -1;
const box = ROOT.querySelector(".tri-chartbox");
legend(box, [{ color: "var(--role-limit)", dash: true, label: "12-bit reading: wraps to −2,048" }, { color: "var(--role-ok)", label: "13-bit reading = true sum" }, { color: "var(--role-limit-soft)", label: "outside the 12-bit range (> +2,047)" }]);
function drawChart(n) {
  const xs = Array.from({ length: LANES + 1 }, (_, i) => i);
  chart(box, {
    x: [0, LANES], y: [-2304, 2304], xTicks: [0, 4, 8, 12, 16], yTicks: [-2048, -1024, 0, 1024, 2048],
    xLabel: "lanes added (each +128)", yLabel: "stored value", yFmt: (v) => fmt(v),
    bands: [], rects: [{ x0: 0, x1: LANES, y0: 2047, y1: 2304, color: "var(--role-limit-soft)", title: "12-bit range ends at +2,047" }],
    series: [{ pts: xs.map((i) => [i, i * PRODUCT]), color: "var(--role-ok)", width: 3 }, { pts: xs.slice(0, LANES).map((i) => [i, i * PRODUCT]), color: "var(--role-limit)", dash: true }, { pts: [[LANES - 1, (LANES - 1) * PRODUCT], [LANES, 2047], [LANES, -2048]], color: "var(--role-limit)", dash: true }],
    points: [[n, signed(n * PRODUCT, 12), "var(--role-limit)", "12-bit: " + fmt(signed(n * PRODUCT, 12))], [n, n * PRODUCT, "var(--role-ok)", "13-bit: " + fmt(n * PRODUCT)]],
    cursor: n,
    aria: "Stored value against lanes added. The 13-bit line rises to +2,048; the 12-bit line follows it to +1,920 and then wraps to −2,048 at lane 16.",
    tip: (x) => { const i = Math.max(0, Math.min(LANES, Math.round(x))); return "<b>" + i + " lanes</b><br>true sum " + fmt(i * PRODUCT) + "<br>12-bit " + fmt(signed(i * PRODUCT, 12)) + "<br>13-bit " + fmt(signed(i * PRODUCT, 13)); },
  });
}
function redraw() {
  const c = part("crank"); if (c) c.innerHTML = crank(turn * 2 * Math.PI / LANES, P);
  const value = turn * PRODUCT;
  DIALS.forEach((d) => { const n = part("needle-" + d.name); if (n) n.setAttribute("d", needleD(d.x, 0, DIAL_R - 4.2, 3.6, (value / 2 ** d.bits) * 2 * Math.PI, DIAL_TOP + 0.2, P)); });
  const n = Math.round(turn);
  if (Math.abs(turn - n) < 0.02) {
    const sum = n * PRODUCT, s12 = signed(sum, 12);
    say(n + " lanes · 12-bit " + fmt(s12) + " · 13-bit " + fmt(signed(sum, 13)),
      n === LANES ? "Lane 16: the true sum is +2,048, one past the 12-bit maximum of +2,047, so the 12-bit counter wraps to −2,048. The 13-bit counter is correct."
      : "Lane " + n + ": both counters hold " + fmt(sum) + "; the 12-bit counter has " + fmt(2047 - sum) + " of headroom left.");
    syncSlider(n, n + " of 16");
    if (n !== shown) { shown = n; drawChart(n); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", n + " lanes added: 12-bit reads " + fmt(s12) + ", 13-bit reads " + fmt(signed(sum, 13))); }
  }
}
const tourAt = (t) => { const c = t % 12.5; return c < 1.2 ? 0 : Math.min(LANES, Math.floor((c - 1.2) / 0.55) + 1) * (c < 11.2 ? 1 : 0); };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  turn = calm ? target : turn + (target - turn) * (1 - Math.exp(-dt / 0.22));
  if (Math.abs(target - turn) < 0.002) turn = target;
  redraw();
  return turn !== target;
}
function steer(n) { target = clamp(Math.round(n), 0, LANES); takeOver(); }
stage.addEventListener("keydown", (e) => {
  const s = e.shiftKey ? 4 : 1; let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + s;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - s;
  if (e.key === "Home") to = 0; if (e.key === "End") to = LANES;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) { touring = false; target = LANES; turn = LANES; }
redraw();
`;

export const FIG = makeFigure({
  id: "fig-range", W: 600, H: 380, view: [38, 30],
  bounds: [...k.boxCorners(PLATE, -15, 0), [0, 0, ARM_Z + ARM_H + KNOB_H], [-82, 0, DIAL_TOP + 4], [82, 0, DIAL_TOP + 4]],
  geometry,
  label: "A crank on a gearbox turns two dial counters. Its index plate has 16 notches, one per lane; each notch adds the product −128 × −1 = +128. The left counter, tinted red, has 12 signed bits, so a full turn is 4,096 and +2,048 lands on the seam where it reads −2,048. The right counter, tinted green, has 13 bits, so +2,048 is a quarter turn and reads correctly.",
  fig: "Fig 5", title: "Accumulator width", hint: "Slider or arrow keys add lanes", readout: "0 lanes · 12-bit 0 · 13-bit 0",
  aria: "Accumulator counters: arrow keys add or remove lanes",
  keys: [
    { role: "limit", label: "12-bit counter: wraps at lane 16" },
    { role: "ok", label: "13-bit counter: holds +2,048" },
    { role: "drug", label: "Input: one +128 product per notch" },
  ],
  caption: "Each notch of the crank adds one lane product, −128 × −1 = +128. Sixteen notches sum to +2,048: one count past the 12-bit maximum of +2,047, so the left counter crosses its red seam and reads −2,048. Thirteen bits cover −4,096 to +4,095. The SPI word stays 16-bit, sign-extended.",
  control: { label: "Lanes added", min: 0, max: 16, step: 1, value: 0, text: "0 of 16" },
  chartTitle: "What each accumulator stores as lanes are added",
  what: "Minimum signed width for a sum of N products of B-bit signed numbers: W = B + ⌈log₂(N + 1)⌉. For N = 16 lanes and B = 8 bits, W = 8 + 5 = 13. The worst case is all products equal to (−128) × (−1) = +128, giving +2,048.",
  consts: `const DIALS = ${JSON.stringify(DIALS)}, DIAL_R = ${DIAL_R}, DIAL_TOP = ${DIAL_TOP}, LANES = ${LANES}, PRODUCT = ${PRODUCT};\nconst needleD = ${needleD.toString()};\nconst crank = ${crank.toString()};`,
  live: LIVE,
  brief: { shows: "Why the accumulator needs 13 bits, not 12.", key: "16 × (−128 × −1) = +2,048: one past the 12-bit maximum, so it wraps to −2,048.", try: "Turn the crank to lane 16 and watch the red counter cross its seam." },
  callouts: [
    { at: [0, 0, BOX_H], p: "box", short: "adds +128 per notch" },
    { at: [ARM_L, 0, ARM_Z + 4], p: "crank", short: "one notch per lane" },
    { at: [-82, 0, DIAL_TOP], p: "d12", short: "wraps at +2,048" },
    { at: [82, 0, DIAL_TOP], p: "d13", short: "holds +2,048" },
  ],
  info: {
    "box": ["Crank gearbox (input)", "Each notch of the 16-notch index plate adds one lane product to both counters: (−128) × (−1) = +128, the worst case for 8-bit signed operands.", "drug"],
    "crank": ["Crank", "One notch per lane; 16 notches is one full turn of the index plate.", "drug"],
    "d12": ["12-bit signed accumulator", "Range −2,048 to +2,047. A full dial turn is 4,096 counts, so +2,048 lands on the red seam and is read as −2,048 (two's-complement wrap).", "limit"],
    "d13": ["13-bit signed accumulator", "Range −4,096 to +4,095. +2,048 is a quarter turn: the sum is stored correctly. This is the widened v2.2 candidate.", "ok"],
    "stand": ["Bench plate", "Mounting plate; no role in the arithmetic."],
  },
});

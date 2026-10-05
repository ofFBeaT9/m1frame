// Fig: three measurement streams, one experimental question — an indexing carousel of sister wells
// passes a live station (objective and impedance pins), a sampling needle and an endpoint press.
// A well the press has capped is ended: the live station can no longer observe it.
import { k, A, S, L, D, makeFigure, basePlate } from "./core.mjs";

const PLATE = { x: -82, y: -82, w: 150, d: 150, r: 8 };
const TABLE_R = 46, TABLE_Z = 6, TABLE_H = 4, WELL_RING = 33, WELL_R = 6.2, WELL_H = 7, N = 8;
const ST = { live: 3, sample: 5, end: 7 }; // slot index × 45°
const COL_R = 64, ARM_Z = 50;
const VIALS = { x: -4, y: -77, w: 46, d: 9, r: 1.5 };

const slotXY = (slot, r = WELL_RING) => [Math.cos((slot * Math.PI) / 4) * r, Math.sin((slot * Math.PI) / 4) * r];
const BOUNDS = [...k.boxCorners(PLATE, -15, 0), [-46, 46, ARM_Z + 10], [-16, -54, ARM_Z + 10], [46, -46, ARM_Z + 10]];

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -76, y: -76, w: 26, d: 11, r: 1 } });

  // Index drive: hub housing under the table, and the turntable with degree ticks.
  sc.cyl("drive.hub", 0, 0, 16, 0, TABLE_Z, { tone: "mid" }, { steps: 48, bevel: 0.5 });
  const t = k.radialTicks(0, 0, TABLE_R - 1, 72, 9, TABLE_Z + TABLE_H, [1.2, 2.6], P);
  sc.cyl("table", 0, 0, TABLE_R, TABLE_Z, TABLE_H, { tone: "mid" }, { steps: 96, bevel: 0.8, extra: L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) + L(k.ring(0, 0, 8, TABLE_Z + TABLE_H, P, 32) + k.ring(0, 0, TABLE_R - 1, TABLE_Z + TABLE_H, P, 120), { tone: "faint" }) });
  // Wells (rebuilt live as the table turns), recorded as their ring at rest.
  sc.put("wells", [0, 0, TABLE_Z + TABLE_H + 4], `<g data-part="wells">${wells(0, [], P)}</g>`, [A.cylinder(0, 0, WELL_RING + WELL_R, TABLE_Z + TABLE_H, WELL_H, { name: "wells" })]);

  // A station: column on a foot, an arm out over its slot.
  const station = (tag, slot, tint, head, tangential = false) => {
    const [wx, wy] = slotXY(slot), a = (slot * Math.PI) / 4;
    const [cx, cy] = tangential
      ? [wx + Math.cos(a) * 16 - Math.sin(a) * 26, wy + Math.sin(a) * 16 + Math.cos(a) * 26]
      : slotXY(slot, COL_R);
    sc.cyl(`${tag}.foot`, cx, cy, 9, 0, 3, { tone: "mid" }, { steps: 32, bevel: 0.5, extra: D(Array.from({ length: 4 }, (_, i) => at([cx + Math.cos(i * Math.PI / 2 + 0.6) * 6.6, cy + Math.sin(i * Math.PI / 2 + 0.6) * 6.6, 3])), { size: 0.45 }) });
    sc.cyl(`${tag}.col`, cx, cy, 3.6, 3, ARM_Z - 3, { tone: "mid" }, { steps: 24, extra: L(k.sideArc(cx, cy, 3.6, 20, P, 16), { tone: "faint" }) });
    const dx = wx - cx, dy = wy - cy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy * 3.2, py = ux * 3.2;
    const arm = [[cx - ux * 5 + px, cy - uy * 5 + py], [wx + ux * 5 + px, wy + uy * 5 + py], [wx + ux * 5 - px, wy + uy * 5 - py], [cx - ux * 5 - px, cy - uy * 5 - py]];
    sc.prism(`${tag}.arm`, arm, ARM_Z, 4, { tone: "mid" }, { tint, extra: D([at([cx, cy, ARM_Z + 4]), at([wx, wy, ARM_Z + 4])], { size: 0.45 }) });
    sc.cyl(`${tag}.cap`, cx, cy, 4.6, ARM_Z + 4, 2, { tone: "mid" }, { steps: 24, tint });
    head(wx, wy);
  };
  // Live: objective turret and two impedance pins (yellow: non-destructive measurement).
  station("live", ST.live, "meas", (x, y) => {
    sc.cyl("live.body", x, y, 5.2, ARM_Z - 12, 12, { tone: "mid" }, { steps: 32, tint: "meas", extra: L(k.sideArc(x, y, 5.2, ARM_Z - 6, P, 24), { tone: "faint" }) });
    sc.cyl("live.obj", x, y, 3.4, ARM_Z - 24, 12, { tone: "hi", crease: "lo" }, { steps: 28, tint: "meas", extra: L(k.sideArc(x, y, 3.4, ARM_Z - 20, P, 20), { tone: "lo" }) });
    sc.cyl("live.lens", x, y, 2, ARM_Z - 26, 2, { tone: "hi", crease: "lo" }, { steps: 20, tint: "meas" });
    for (const s of [-1, 1]) sc.cyl(`live.pin${s}`, x + 4.2, y + s * 4.2, 0.7, ARM_Z - 22, 22, { tone: "mid", crease: "none" }, { steps: 12, tint: "meas" });
  });
  // Sampling: a carriage on the arm end and a needle that dips (blue: medium chemistry, drug and metabolites).
  station("sample", ST.sample, "drug", (x, y) => {
    sc.slab("sample.carriage", { x: x - 4, y: y - 4, w: 8, d: 8, r: 1 }, ARM_Z - 10, 10, { tone: "mid" }, { steps: 2, bevel: 0.4, tint: "drug" });
    sc.put("sample.needle", [x, y, ARM_Z - 18], `<g data-part="needle">${S(k.cylinder(x, y, 1.6, ARM_Z - 14, 4, P, 16), { tone: "mid" })}${S(k.cylinder(x, y, 0.55, ARM_Z - 31, 17, P, 10), { tone: "hi", crease: "none" })}</g>`, [A.cylinder(x, y, 1.6, ARM_Z - 14, 4, { name: "sample.hub" }), A.cylinder(x, y, 0.55, ARM_Z - 31, 17, { name: "sample.needle" })], { tint: "drug" });
  }, true);
  // Endpoint: a press with a piston that seats a cap on the well (red: ends observation).
  station("end", ST.end, "limit", (x, y) => {
    sc.slab("end.cylinder", { x: x - 5.5, y: y - 5.5, w: 11, d: 11, r: 2 }, ARM_Z - 12, 12, { tone: "mid" }, { steps: 3, bevel: 0.5, tint: "limit", extra: L(k.sideSeam({ x: x - 5.5, y: y - 5.5, w: 11, d: 11, r: 2 }, ARM_Z - 6, P, 3), { tone: "faint" }) });
    sc.put("end.piston", [x, y, ARM_Z - 18], `<g data-part="piston">${S(k.cylinder(x, y, 2.2, ARM_Z - 26, 14, P, 20), { tone: "hi", crease: "lo" })}${S(k.cylinder(x, y, 6.4, ARM_Z - 28, 2, P, 32), { tone: "hi", crease: "lo" })}</g>`, [A.cylinder(x, y, 2.2, ARM_Z - 26, 14, { name: "end.rod" }), A.cylinder(x, y, 6.4, ARM_Z - 28, 2, { name: "end.foot" })], { tint: "limit" });
  });
  // Rack of chemistry vials, one per sample taken (fade in).
  sc.slab("rack", VIALS, 0, 4, { tone: "mid" }, { steps: 3, bevel: 0.4, extra: L(Array.from({ length: N }, (_, i) => k.ring(VIALS.x + 3 + i * 5.7, VIALS.y + VIALS.d / 2, 2, 4, P, 16)).join(""), { tone: "lo" }) });
  for (let i = 0; i < N; i++) {
    const x = VIALS.x + 3 + i * 5.7, y = VIALS.y + VIALS.d / 2;
    sc.put(`vial${i}`, [x, y, 9], `<g data-part="vial${i}" style="opacity:0;transition:opacity 300ms">${S(k.cylinder(x, y, 1.7, 4, 9, P, 16), { tone: "hi", crease: "lo" })}${S(k.cylinder(x, y, 2, 13, 1.6, P, 16), { tone: "mid" })}</g>`, [A.cylinder(x, y, 1.7, 4, 10.6, { name: `vial${i}` })], { tint: "drug" });
  }
  return "";
}

// Live-rebuilt wells on the turning table: green living cultures; an ended well carries a red cap.
// Each well shows its number on the table rim so a reader can follow one culture round.
function wells(angle, ended, P) {
  const RING = 33, r = 6.2, z = 10, h = 7, n = 8;
  const items = [];
  for (let i = 0; i < n; i++) {
    const a = angle + (i * Math.PI) / 4;
    const x = Math.cos(a) * RING, y = Math.sin(a) * RING;
    items.push({ i, x, y, d: depthOf([x, y, 0], P) });
  }
  items.sort((p, q) => p.d - q.d);
  let out = "";
  for (const w of items) {
    out += '<g class="t-bio">' + solidSvg(cylinder(w.x, w.y, r, z, h, P, 32, 0.4), { tone: "hi", crease: "lo" });
    out += lineSvg(ring(w.x, w.y, r - 1.4, z + h, P, 28) + ring(w.x, w.y, r - 3.4, z + h, P, 28), { tone: "faint" }) + "</g>";
    if (ended.includes(w.i)) out += '<g class="t-limit">' + solidSvg(cylinder(w.x, w.y, r + 0.6, z + h, 1.8, P, 32, 0.4), { tone: "mid" }) + "</g>" + dotsSvg([iso([w.x, w.y, z + h + 1.8], P)], { size: 0.6 });
    // Well number: ticks on the rim (1–8 short marks) beside the well.
    const a = Math.atan2(w.y, w.x), rr = RING + r + 2.2;
    let d = "";
    for (let m = 0; m <= w.i; m++) {
      const b = a + (m - w.i / 2) * 0.035;
      d += lineOnTop([Math.cos(b) * rr, Math.sin(b) * rr], [Math.cos(b) * (rr + 2.4), Math.sin(b) * (rr + 2.4)], 10, P);
    }
    out += lineSvg(d, { tone: "lo" });
  }
  return out;
}

const LIVE = `
let pos = 0, target = 0, phaseT = 0, last$ = "", shown = -1;
const box = ROOT.querySelector(".tri-chartbox");
const STEP_T = 1.9;
// Pure schedule: after s indexes, well i sits in slot (i + s) mod N. Each index the live station
// reads the well under it (unless ended), the needle samples its well (unless ended), and the
// press ends the well under it. Returns per-well events for the chart and the counts.
function history(s) {
  const ended = [], counts = { live: 0, sampled: 0, ended: 0, skipped: 0 }, ev = [];
  for (let j = 0; j <= s; j++) {
    const at = (slot) => ((slot - j) % N + N) % N;
    const live = at(ST.live), smp = at(ST.sample), end = at(ST.end);
    if (ended.includes(live)) { counts.skipped++; ev.push([j, live, "skip"]); } else { counts.live++; ev.push([j, live, "live"]); }
    if (!ended.includes(smp)) { counts.sampled++; ev.push([j, smp, "sample"]); } else ev.push([j, smp, "skipS"]);
    if (!ended.includes(end)) { ended.push(end); counts.ended++; ev.push([j, end, "end"]); }
  }
  return { ended, counts, ev };
}
const COL = { live: "var(--role-meas)", sample: "var(--role-drug)", end: "var(--role-limit)", skip: "var(--role-limit-soft)", skipS: "var(--role-limit-soft)" };
const NAME = { live: "live image + impedance", sample: "supernatant sampled", end: "ended (fixed / lysed)", skip: "ended — live station has nothing to read", skipS: "ended — nothing to sample" };
legend(box, [{ color: COL.live, label: "live reading (repeatable)" }, { color: COL.sample, label: "medium sample (repeatable, small volume)" }, { color: COL.end, label: "endpoint assay (ends the well)" }, { color: COL.skip, label: "well already ended: no reading" }]);
function drawChart(n) {
  const h = history(n), rects = [];
  for (const [j, w, kind] of h.ev) rects.push({ x0: j + 0.08, x1: j + 0.92, y0: N - 1 - w + 0.12, y1: N - w - 0.12, color: COL[kind], title: "well " + (w + 1) + ", index " + j + ": " + NAME[kind] });
  chart(box, {
    x: [0, 9], y: [0, N], xTicks: Array.from({ length: 9 }, (_, i) => i + 0.5), xFmt: (v) => String(Math.floor(v)),
    yTicks: Array.from({ length: N }, (_, i) => i + 0.5), yFmt: (v) => "well " + (N - Math.floor(v)),
    xLabel: "table index (one slot per index)", yLabel: "sister well", rects, cursor: n + 0.5,
    aria: "Grid of eight sister wells against table index. Each cell shows what happened to that well at that index: live reading, medium sample, endpoint, or nothing because the well was already ended.",
    tip: (x) => { const j = Math.max(0, Math.min(8, Math.floor(x))); const c = history(j).counts; return "<b>after index " + j + "</b><br>" + c.live + " live readings · " + c.sampled + " samples<br>" + c.ended + " wells ended · " + c.skipped + " skipped"; },
  });
}
function redraw() {
  const s = Math.floor(pos + 1e-6), frac = pos - s;
  const st = history(frac < 0.02 || frac > 0.98 ? Math.round(pos) : s);
  const w = part("wells"); if (w) w.innerHTML = wells(pos * Math.PI / 4, st.ended, P);
  const AX = axisVector(P, [0, 0, 1]);
  const rest = Math.abs(pos - Math.round(pos)) < 0.02;
  const k2 = rest ? Math.sin(Math.min(1, phaseT / 0.9) * Math.PI) : 0, dz = -6 * k2;
  const needle = part("needle"), piston = part("piston");
  if (needle) needle.setAttribute("transform", "translate(" + AX[0] * dz + " " + AX[1] * dz + ")");
  if (piston) piston.setAttribute("transform", "translate(" + AX[0] * dz * 0.9 + " " + AX[1] * dz * 0.9 + ")");
  const n = Math.round(pos), c = history(n).counts;
  for (let i = 0; i < N; i++) { const v = part("vial" + i); if (v) v.style.opacity = i < Math.min(N, c.sampled) ? "1" : "0"; }
  say("index " + n + " · live " + c.live + " · sampled " + c.sampled + " · ended " + c.ended + " · skipped " + c.skipped,
    n === 0 ? "Index 0: well 4 is under the objective, well 6 under the needle, and well 8 is fixed by the press. From now on well 8 can only be described by its endpoint assay."
    : c.skipped === 0 ? "Index " + n + ": " + c.ended + " wells have been ended. Every reading so far comes from a living well, but the endpoint data describe different (sister) wells from the live data."
    : "Index " + n + ": the live station has met " + c.skipped + " capped well" + (c.skipped > 1 ? "s" : "") + " and recorded nothing. An endpoint time course is a set of sister wells, one per time point — never the same cells measured twice.");
  syncSlider(n, "index " + n);
  if (n !== shown) { shown = n; drawChart(n); }
  const text = "Index " + n + ": " + c.live + " live readings, " + c.sampled + " samples, " + c.ended + " wells ended, " + c.skipped + " ended wells skipped by the live station";
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", text); }
}
function step(dt, calm) {
  if (touring) { clock += dt; target = Math.min(8, Math.floor((clock % (STEP_T * 11)) / STEP_T)); }
  pos = calm ? target : pos + (target - pos) * (1 - Math.exp(-dt / 0.28));
  if (Math.abs(target - pos) < 0.003) pos = target;
  phaseT = Math.abs(pos - Math.round(pos)) < 0.02 ? phaseT + dt : 0;
  redraw();
  return pos !== target || (phaseT > 0 && phaseT < 0.9 && !calm);
}
function steer(v) { target = clamp(Math.round(v), 0, 8); takeOver(); }
stage.addEventListener("keydown", (e) => {
  let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + 1;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - 1;
  if (e.key === "Home") to = 0; if (e.key === "End") to = 8;
  if (to === null) return; e.preventDefault(); steer(to);
});
stage.setAttribute("aria-valuemin", "0"); stage.setAttribute("aria-valuemax", "8");
if (still.matches) { touring = false; target = pos = 5; }
redraw();
`;

export const FIG = makeFigure({
  id: "fig-modalities", W: 600, H: 380, view: [40, 30], bounds: BOUNDS, geometry,
  label: "An indexing carousel of eight sister culture wells, drawn green. Above it, three stations: a yellow live station with an objective and impedance pins, a blue sampling needle that draws medium into vials in a rack, and a red endpoint press that caps a well. Each index the table turns one slot. Once a well is capped it is ended: when it comes round to the live station again, nothing is recorded.",
  fig: "Fig 2", title: "Measurement streams", hint: "Slider or arrow keys index the table", readout: "index 0 · live 1 · sampled 1 · ended 1 · skipped 0",
  aria: "Measurement carousel: arrow keys index the table one slot",
  keys: [
    { role: "bio", label: "Sister wells: same culture, separate cells" },
    { role: "meas", label: "Live station: imaging + impedance (repeatable)" },
    { role: "drug", label: "Sampling needle and vials: medium chemistry" },
    { role: "limit", label: "Endpoint press: fixation or lysis ends a well" },
  ],
  caption: "Illustrative schedule. Each index brings one well under the live objective and impedance pins, one under the sampling needle and one under the endpoint press. Live readouts and sampled chemistry can repeat; an endpoint assay ends that culture, so a time course of molecular endpoints describes sister cultures, not repeated measurements of the same cells. Join every stream by culture ID, intervention and time.",
  control: { label: "Table index", min: 0, max: 8, step: 1, value: 0, text: "index 0" },
  chartTitle: "What each well yielded, index by index",
  what: "Why it matters for a twin: live and sampled streams give a trajectory for one culture; endpoint omics give a deep snapshot but end the culture. A model that joins them must treat endpoint points as different (sister) wells with their own variability, keyed by culture ID, intervention and time.",
  consts: `const N = ${N}, ST = ${JSON.stringify(ST)};\nconst wells = ${wells.toString()};`,
  live: LIVE,
  brief: { shows: "Live, sampled and endpoint data come from different wells at different times.", key: "After 8 indexes: 4 live readings, 6 samples, 8 wells ended, 5 skipped readings.", try: "Step the index to 4: the live station meets its first capped well." },
  callouts: [
    { at: [0, -33, 17], p: "wells", short: "eight sister cultures" },
    { at: [-23.3, 23.3, ARM_Z - 22], p: "live", short: "imaging + impedance, repeatable" },
    { at: [-23.3, -23.3, ARM_Z - 26], p: "sample", short: "medium chemistry, repeatable" },
    { at: [19, -72.5, 8], p: "vial", short: "one vial per sample" },
    { at: [23.3, -23.3, ARM_Z - 24], p: "end", short: "fixation or lysis ends a well" },
    { at: [0, 0, 10], p: "table", short: "turns one slot per index" },
  ],
  info: {
    "drive": ["Index drive", "Turns the table one slot (45°) per index."],
    "table": ["Turntable", "Carries eight sister wells past three fixed stations."],
    "wells": ["Sister culture wells", "Same culture, seeded together. Green: still living and observable. Red cap: ended by an endpoint assay. Rim ticks give the well number.", "bio"],
    "live": ["Live station", "Microscope objective plus two impedance pins: non-destructive, so it can read the same well again and again.", "meas"],
    "sample": ["Sampling needle", "Draws a small volume of medium for drug, metabolite or cytokine chemistry. Repeatable, but each draw changes the volume.", "drug"],
    "vial": ["Sample vial", "One per medium sample taken.", "drug"],
    "rack": ["Vial rack", "Holds the medium samples in order.", "drug"],
    "end": ["Endpoint press", "Fixation or lysis for imaging, RNA or protein endpoints. Deep data, but the well is ended.", "limit"],
    "stand": ["Bench plate", "Mounting plate."],
  },
});

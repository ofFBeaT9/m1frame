// Fig: three measurement streams, one experimental question — an indexing carousel of sister wells
// passes a live station (objective and impedance pins), a sampling needle and an endpoint press.
// A well the press has capped is ended: the live station can no longer observe it.
import { k, G, A, S, L, D, scene, basePlate, writePage, scoped, HARNESS } from "./common.mjs";

export const ID = "fig-modalities";
const W = 600, H = 380;
const PLATE = { x: -82, y: -82, w: 150, d: 150, r: 8 };
const TABLE_R = 46, TABLE_Z = 6, TABLE_H = 4, WELL_RING = 33, WELL_R = 6.2, WELL_H = 7, N = 8;
const ST = { live: 3, sample: 5, end: 7 }; // slot index × 45°
const COL_R = 64, ARM_Z = 50;
const VIALS = { x: -4, y: -77, w: 46, d: 9, r: 1.5 };

const slotXY = (slot, r = WELL_RING) => [Math.cos((slot * Math.PI) / 4) * r, Math.sin((slot * Math.PI) / 4) * r];

export function build() {
  const P = k.fitProjection([...k.boxCorners(PLATE, -15, 0), [-46, 46, ARM_Z + 10], [-16, -54, ARM_Z + 10], [46, -46, ARM_Z + 10]], W, H, { pad: 26, azimuth: 40 });
  const sc = scene(P);
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: -76, y: -76, w: 26, d: 11, r: 1 } });

  // Index drive: hub housing under the table, and the turntable with degree ticks.
  sc.cyl("drive.hub", 0, 0, 16, 0, TABLE_Z, { tone: "mid" }, { steps: 48, bevel: 0.5 });
  const t = k.radialTicks(0, 0, TABLE_R - 1, 72, 9, TABLE_Z + TABLE_H, [1.2, 2.6], P);
  sc.cyl("table", 0, 0, TABLE_R, TABLE_Z, TABLE_H, { tone: "mid" }, { steps: 96, bevel: 0.8, extra: L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) + L(k.ring(0, 0, 8, TABLE_Z + TABLE_H, P, 32) + k.ring(0, 0, TABLE_R - 1, TABLE_Z + TABLE_H, P, 120), { tone: "faint" }) });
  // Wells (rebuilt live as the table turns), recorded as their ring at rest.
  sc.R.put({ name: "wells", at: [0, 0, TABLE_Z + TABLE_H + 4], svg: `<g data-part="wells">${wells(0, [], P)}</g>`, shapes: [sc.R.solid(A.cylinder(0, 0, WELL_RING + WELL_R, TABLE_Z + TABLE_H, WELL_H, { name: "wells" }))] });

  // A station: column on a foot, an arm out over its slot.
  const station = (tag, slot, head, tangential = false) => {
    const [wx, wy] = slotXY(slot), a = (slot * Math.PI) / 4;
    const [cx, cy] = tangential
      ? [wx + Math.cos(a) * 16 - Math.sin(a) * 26, wy + Math.sin(a) * 16 + Math.cos(a) * 26]
      : slotXY(slot, COL_R);
    sc.cyl(`${tag}.foot`, cx, cy, 9, 0, 3, { tone: "mid" }, { steps: 32, bevel: 0.5, extra: D(Array.from({ length: 4 }, (_, i) => at([cx + Math.cos(i * Math.PI / 2 + 0.6) * 6.6, cy + Math.sin(i * Math.PI / 2 + 0.6) * 6.6, 3])), { size: 0.45 }) });
    sc.cyl(`${tag}.col`, cx, cy, 3.6, 3, ARM_Z - 3, { tone: "mid" }, { steps: 24, extra: L(k.sideArc(cx, cy, 3.6, 20, P, 16), { tone: "faint" }) });
    // Arm as a prism from the column to over the slot.
    const dx = wx - cx, dy = wy - cy, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, px = -uy * 3.2, py = ux * 3.2;
    const arm = [[cx - ux * 5 + px, cy - uy * 5 + py], [wx + ux * 5 + px, wy + uy * 5 + py], [wx + ux * 5 - px, wy + uy * 5 - py], [cx - ux * 5 - px, cy - uy * 5 - py]];
    sc.prism(`${tag}.arm`, arm, ARM_Z, 4, { tone: "mid" }, { extra: D([at([cx, cy, ARM_Z + 4]), at([wx, wy, ARM_Z + 4])], { size: 0.45 }) });
    sc.cyl(`${tag}.cap`, cx, cy, 4.6, ARM_Z + 4, 2, { tone: "mid" }, { steps: 24 });
    head(wx, wy);
  };
  // Live: objective turret and two impedance pins.
  station("live", ST.live, (x, y) => {
    sc.cyl("live.body", x, y, 5.2, ARM_Z - 12, 12, { tone: "mid" }, { steps: 32, extra: L(k.sideArc(x, y, 5.2, ARM_Z - 6, P, 24), { tone: "faint" }) });
    sc.cyl("live.obj", x, y, 3.4, ARM_Z - 24, 12, { tone: "hi", crease: "lo" }, { steps: 28, extra: L(k.sideArc(x, y, 3.4, ARM_Z - 20, P, 20), { tone: "lo" }) });
    sc.cyl("live.lens", x, y, 2, ARM_Z - 26, 2, { tone: "hi", crease: "lo" }, { steps: 20 });
    for (const s of [-1, 1]) {
      const px = x + 0, py = y + s * 4.2;
      sc.cyl(`live.pin${s}`, px + 4.2, py, 0.7, ARM_Z - 22, 22, { tone: "mid", crease: "none" }, { steps: 12 });
    }
  });
  // Sampling: a carriage on the arm end and a needle that dips (live).
  station("sample", ST.sample, (x, y) => {
    sc.slab("sample.carriage", { x: x - 4, y: y - 4, w: 8, d: 8, r: 1 }, ARM_Z - 10, 10, { tone: "mid" }, { steps: 2, bevel: 0.4 });
    sc.R.put({ name: "sample.needle", at: [x, y, ARM_Z - 18], svg: `<g data-part="needle">${S(k.cylinder(x, y, 1.6, ARM_Z - 14, 4, P, 16), { tone: "mid" })}${S(k.cylinder(x, y, 0.55, ARM_Z - 31, 17, P, 10), { tone: "hi", crease: "none" })}</g>`, shapes: [sc.R.solid(A.cylinder(x, y, 1.6, ARM_Z - 14, 4, { name: "sample.hub" })), sc.R.solid(A.cylinder(x, y, 0.55, ARM_Z - 31, 17, { name: "sample.needle" }))] });
  }, true);
  // Endpoint: a press with a piston that seats a cap on the well (lit: what ends observation).
  station("end", ST.end, (x, y) => {
    sc.slab("end.cylinder", { x: x - 5.5, y: y - 5.5, w: 11, d: 11, r: 2 }, ARM_Z - 12, 12, { tone: "mid" }, { steps: 3, bevel: 0.5, extra: L(k.sideSeam({ x: x - 5.5, y: y - 5.5, w: 11, d: 11, r: 2 }, ARM_Z - 6, P, 3), { tone: "faint" }) });
    sc.R.put({ name: "end.piston", at: [x, y, ARM_Z - 18], svg: `<g data-part="piston">${S(k.cylinder(x, y, 2.2, ARM_Z - 26, 14, P, 20), { tone: "hi", lit: true })}${S(k.cylinder(x, y, 6.4, ARM_Z - 28, 2, P, 32), { tone: "hi", lit: true })}</g>`, shapes: [sc.R.solid(A.cylinder(x, y, 2.2, ARM_Z - 26, 14, { name: "end.rod" })), sc.R.solid(A.cylinder(x, y, 6.4, ARM_Z - 28, 2, { name: "end.foot" }))] });
  });
  // Rack of chemistry vials, one per sample taken (fade in).
  sc.slab("rack", VIALS, 0, 4, { tone: "mid" }, { steps: 3, bevel: 0.4, extra: L(Array.from({ length: N }, (_, i) => k.ring(VIALS.x + 3 + i * 5.7, VIALS.y + VIALS.d / 2, 2, 4, P, 16)).join(""), { tone: "lo" }) });
  for (let i = 0; i < N; i++) {
    const x = VIALS.x + 3 + i * 5.7, y = VIALS.y + VIALS.d / 2;
    sc.R.put({ name: `vial${i}`, at: [x, y, 9], svg: `<g data-part="vial${i}" style="opacity:0;transition:opacity 300ms">${S(k.cylinder(x, y, 1.7, 4, 9, P, 16), { tone: "hi", crease: "lo" })}${S(k.cylinder(x, y, 2, 13, 1.6, P, 16), { tone: "mid" })}</g>`, shapes: [sc.R.solid(A.cylinder(x, y, 1.7, 4, 10.6, { name: `vial${i}` }))] });
  }

  const body = sc.emit();
  const svg = k.figureSvg({
    width: W, height: H,
    label: "An indexing carousel of eight sister culture wells. Above it, three stations: a live station with an objective and impedance pins, a sampling needle that draws supernatant into vials in a rack, and an endpoint press that caps a well. Each index the table turns one slot. Once a well is capped it is ended: when it comes round to the live station again, it is skipped.",
    body,
  });

  const script = scoped(ID, `
const P = ${JSON.stringify(P)};
const N = ${N}, ST = ${JSON.stringify(ST)}, WELL_RING = ${WELL_RING}, WELL_R = ${WELL_R}, Z = ${TABLE_Z + TABLE_H}, WELL_H = ${WELL_H};
const AX = ${JSON.stringify(k.axisVector(P, [0, 0, 1]))};
const wells = ${wells.toString()};
${HARNESS}
const wellsEl = part("wells"), needle = part("needle"), piston = part("piston");
const vials = Array.from({ length: N }, (_, i) => part("vial" + i));
const STEP_T = 1.9;
// Pure schedule: after s indexes, well i sits in slot (i + s) mod N. The press ends the well in slot ST.end.
function stateAt(s) {
  const ended = [], counts = { live: 0, sampled: 0, ended: 0, skipped: 0 };
  for (let j = 0; j <= s; j++) {
    const at = (slot) => ((slot - j) % N + N) % N;
    const live = at(ST.live), smp = at(ST.sample), end = at(ST.end);
    if (ended.includes(live)) counts.skipped++; else counts.live++;
    if (!ended.includes(smp)) counts.sampled++;
    if (!ended.includes(end)) { ended.push(end); counts.ended++; }
  }
  return { ended, counts };
}
let pos = 0, target = 0, stepIx = 0, phaseT = 0, last$ = "";
function draw() {
  const s = Math.floor(pos + 1e-6);
  const frac = pos - s;
  const st = stateAt(Math.max(0, Math.round(pos) - 0));
  wellsEl.innerHTML = wells(pos * Math.PI / 4, frac < 0.02 || frac > 0.98 ? st.ended : stateAt(s).ended, P);
  // Tool strokes happen while the table rests: a dip and a press near each index's midpoint.
  const rest = Math.abs(pos - Math.round(pos)) < 0.02;
  const k2 = rest ? Math.sin(Math.min(1, phaseT / 0.9) * Math.PI) : 0;
  const dz = -6 * k2;
  needle.setAttribute("transform", "translate(" + AX[0] * dz + " " + AX[1] * dz + ")");
  piston.setAttribute("transform", "translate(" + AX[0] * dz * 0.9 + " " + AX[1] * dz * 0.9 + ")");
  const n = Math.round(pos);
  const c = stateAt(n).counts;
  vials.forEach((v, i) => (v.style.opacity = i < Math.min(N, c.sampled) ? "1" : "0"));
  say("index " + n + " · live " + c.live + " · sampled " + c.sampled + " · ended " + c.ended + " · skipped " + c.skipped);
  const text = "Index " + n + ": " + c.live + " live readings, " + c.sampled + " samples, " + c.ended + " wells ended, " + c.skipped + " ended wells skipped by the live station";
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", text); }
}
function step(dt, calm) {
  if (touring) {
    clock += dt;
    const cycle = clock % (STEP_T * 11);
    target = Math.min(8, Math.floor(cycle / STEP_T));
  }
  const was = pos;
  pos = calm ? target : pos + (target - pos) * (1 - Math.exp(-dt / 0.28));
  if (Math.abs(target - pos) < 0.003) pos = target;
  phaseT = Math.abs(pos - Math.round(pos)) < 0.02 ? phaseT + dt : 0;
  draw();
  return pos !== target || (phaseT > 0 && phaseT < 0.9 && !calm);
}
const steer = (v) => { target = clamp(Math.round(v), 0, 8); takeOver(); };
const fromX = (e) => { const b = svg.getBoundingClientRect(); return clamp(((e.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 8; };
stage.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") steer(fromX(e)); });
stage.addEventListener("pointerdown", (e) => steer(fromX(e)));
stage.addEventListener("keydown", (e) => {
  let to = null;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") to = target + 1;
  if (e.key === "ArrowLeft" || e.key === "ArrowDown") to = target - 1;
  if (e.key === "Home") to = 0; if (e.key === "End") to = 8;
  if (to === null) return; e.preventDefault(); steer(to);
});
if (still.matches) { touring = false; target = pos = 5; }
draw();
`);

  const plate = k.plateHtml({
    fig: "Fig 2",
    title: "Measurement streams",
    hint: "Hover to index the table",
    readout: "index 0 · live 1 · sampled 1 · ended 1 · skipped 0",
    keys: [
      { mark: "lit", label: "Endpoint press: fixation or lysis ends a well's observation" },
      { mark: "raised", label: "Sister wells: same culture ID, separate cells" },
      { mark: "edge", label: "Live station · sampling needle and vial rack" },
    ],
    caption: "Illustrative schedule. Each index brings one well under the live objective and impedance pins, one under the sampling needle and one under the endpoint press. Live readouts and sampled chemistry can repeat; an endpoint assay ends that culture, so a time course of molecular endpoints describes sister cultures, not repeated measurements of the same cells. Join every stream by culture ID, intervention and time.",
    body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Measurement carousel: arrow keys index the table one slot" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0">${svg}</div>`,
  });
  return { plate, script, sc, P };
}

// Live-rebuilt wells on the turning table; ended wells carry a cap.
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
    out += solidSvg(cylinder(w.x, w.y, r, z, h, P, 32, 0.4), { tone: "hi", crease: "lo" });
    out += lineSvg(ring_(w.x, w.y, r - 1.4, z + h, P) + ring_(w.x, w.y, r - 3.4, z + h, P), { tone: "faint" });
    if (ended.includes(w.i)) out += solidSvg(cylinder(w.x, w.y, r + 0.6, z + h, 1.8, P, 32, 0.4), { tone: "mid" }) + dotsSvg([iso([w.x, w.y, z + h + 1.8], P)], { size: 0.6 });
  }
  return out;
  function ring_(x, y, rr, zz, P) { return ring(x, y, rr, zz, P, 28); }
}

if (process.argv[1] && process.argv[1].endsWith("fig_modalities.mjs")) {
  const { plate, script, sc, P } = build();
  A.auditOrExit(sc.R, P);
  writePage(new URL("./out/fig_modalities.html", import.meta.url).pathname, { title: "Measurement streams", plate: `<div id="${ID}">${plate}</div>`, script });
  console.log("wrote out/fig_modalities.html");
}

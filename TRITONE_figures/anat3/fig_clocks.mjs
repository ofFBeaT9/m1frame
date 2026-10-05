// Fig: when may a measurement enter a prediction? — a time-lock results cabinet.
// A tube drops into the rack when a sample is collected (observed_at); its drawer only opens
// when the assay result arrives (available_at). The clock hand is the forecast time.
import { k, G, A, S, L, D, frame, makeFigure, basePlate, dialFace, needleD } from "./core.mjs";

const PLATE = { x: -112, y: -50, w: 224, d: 100, r: 8 };
const CAB = { x: -78, y: -22, w: 116, d: 34, r: 2.5 }, CAB_H = 58, FACE_Y = CAB.y + CAB.d;
const DR = { w: 14, h: 13, z: 34, gap: 2.4 }, N = 6, END = { x: -70, w: 100, z: 8, h: 18 };
const RACK = { x: CAB.x + 6, y: CAB.y + 8, w: CAB.w - 12, d: 12, r: 1.5 }, RACK_Z = CAB_H, RACK_H = 3;
const CLOCK = [74, -2], CLOCK_R = 22, COL_H = 30, DIAL_H = 7;
// Example schedule: samples at 10…60 min, 25 min assay delay; endpoint collected at 60, result at 120.
const SAMPLES = Array.from({ length: N }, (_, i) => ({ observed: 10 * (i + 1), available: 10 * (i + 1) + 25 }));
const ENDPOINT = { observed: 60, available: 120 };
const T_MAX = 150, HAND_FROM = -0.8 * Math.PI, HAND_SPAN = 1.6 * Math.PI, OPEN = 9;

const drawerX = (i) => CAB.x + 8 + i * (DR.w + DR.gap);

const BOUNDS = [...k.boxCorners(PLATE, -15, 0), [0, -22, CAB_H + 16], [74, 0, COL_H + DIAL_H + 2], [0, FACE_Y + OPEN, 0]];

function geometry(sc, P) {
  const { at } = sc;
  basePlate(sc, PLATE, { labelAt: { x: 46, y: 20, w: 30, d: 11, r: 1 } });

  // Cabinet: plinth, carcass with drawer openings outlined on the face, top with the sample rack.
  const PL = k.insetPlan(CAB, -2);
  sc.slab("cab.plinth", PL, 0, 4, { tone: "mid" }, { steps: 3, bevel: 0.4 });
  const openings = [
    ...Array.from({ length: N }, (_, i) => face(drawerX(i) - 0.6, DR.z - 0.6, DR.w + 1.2, DR.h + 1.2)),
    face(END.x - 0.6, END.z - 0.6, END.w + 1.2, END.h + 1.2),
  ];
  function face(x, z, w, h) { return k.pathOf([[x, FACE_Y, z], [x + w, FACE_Y, z], [x + w, FACE_Y, z + h], [x, FACE_Y, z + h]].map((p) => k.iso(p, P)), true); }
  sc.slab("cab.body", CAB, 4, CAB_H - 4, { tone: "mid" }, {
    steps: 3, bevel: 0.6,
    extra: L(openings.join(""), { tone: "lo" }) + L(k.sideSeam(CAB, 30, P, 3), { tone: "faint" }),
  });
  sc.slab("cab.rack", RACK, RACK_Z, RACK_H, { tone: "mid" }, {
    steps: 3, bevel: 0.4,
    extra: L(SAMPLES.map((_, i) => k.ring(drawerX(i) + DR.w / 2, RACK.y + RACK.d / 2, 3.2, RACK_Z + RACK_H, P, 20)).join(""), { tone: "lo" }),
  });
  // Escutcheon plate with a lock cylinder at the cabinet's right end.
  sc.slab("cab.escutcheon", { x: CAB.x + CAB.w - 10, y: FACE_Y, w: 7, d: 0.8, r: 0.3 }, 36, 10, { tone: "mid" }, { steps: 2, bevel: 0 });
  const FL = frame([CAB.x + CAB.w - 6.5, FACE_Y + 0.8, 41], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  sc.disc("cab.lock", FL, 0, 1.6, 2, { tone: "hi", crease: "lo" }, { extra: L(G.circleOf(FL, 1.6, 0.9, P), { tone: "lo" }) });

  // Sample tubes (fade in when collected) and drawers (rebuilt live as they open).
  const tubes = SAMPLES.map((_, i) => {
    const x = drawerX(i) + DR.w / 2, y = RACK.y + RACK.d / 2;
    return `<g data-part="tube${i}" style="opacity:0;transition:opacity 300ms">${S(k.cylinder(x, y, 2.4, RACK_Z + RACK_H, 13, P, 20), { tone: "hi", crease: "lo" })}${S(k.cylinder(x, y, 2.8, RACK_Z + RACK_H + 13, 2.2, P, 20), { tone: "mid" })}</g>`;
  });
  tubes.forEach((svg, i) => sc.put(`tube${i}`, [drawerX(i) + DR.w / 2, RACK.y + RACK.d / 2, RACK_Z + 10], svg, [A.cylinder(drawerX(i) + DR.w / 2, RACK.y + RACK.d / 2, 2.4, RACK_Z + RACK_H, 15, { name: `tube${i}` })], { tint: "meas" }));
  SAMPLES.forEach((_, i) => sc.put(`drawer${i}`, [drawerX(i) + DR.w / 2, FACE_Y + 1, DR.z + DR.h / 2], `<g data-part="drawer${i}">${drawer(drawerX(i), DR.z, DR.w, DR.h, FACE_Y, 0, P, false, false)}</g>`, [A.slab({ x: drawerX(i), y: FACE_Y, w: DR.w, d: 1.6, r: 0.4 }, DR.z, DR.h, { name: `drawer${i}` }, 2)]));
  sc.put("drawerEnd", [END.x + END.w / 2, FACE_Y + 1, END.z + END.h / 2], `<g data-part="drawerEnd">${drawer(END.x, END.z, END.w, END.h, FACE_Y, 0, P, true, false)}</g>`, [A.slab({ x: END.x, y: FACE_Y, w: END.w, d: 1.6, r: 0.4 }, END.z, END.h, { name: "drawerEnd" }, 2)]);

  // Master clock on a column: the hand is the forecast time.
  sc.cyl("clock.foot", CLOCK[0], CLOCK[1], 12, 0, 3, { tone: "mid" }, { steps: 40, bevel: 0.5 });
  sc.cyl("clock.col", CLOCK[0], CLOCK[1], 4, 3, COL_H - 3, { tone: "mid" }, { steps: 24, extra: L(k.sideArc(CLOCK[0], CLOCK[1], 4, 14, P, 16), { tone: "faint" }) });
  // Ticks every 10 min; run-end and endpoint-result marks.
  const markAt = (min, r0, r1) => {
    const a = HAND_FROM + HAND_SPAN * min / T_MAX;
    return k.lineOnTop([CLOCK[0] + Math.sin(a) * r0, CLOCK[1] - Math.cos(a) * r0], [CLOCK[0] + Math.sin(a) * r1, CLOCK[1] - Math.cos(a) * r1], COL_H + DIAL_H, P);
  };
  const band = k.onTop(Array.from({ length: 25 }, (_, i) => {
    const a = HAND_FROM + HAND_SPAN * (60 + (i / 24) * 60) / T_MAX;
    return [CLOCK[0] + Math.sin(a) * (CLOCK_R - 9), CLOCK[1] - Math.cos(a) * (CLOCK_R - 9)];
  }), COL_H + DIAL_H, P);
  dialFace(sc, "clock.dial", CLOCK, CLOCK_R, COL_H, DIAL_H, {
    ticks: 15, every: 3, from: HAND_FROM, span: HAND_SPAN,
    extra: L(band, { tone: "faint" }) + `<path class="iso-line" style="stroke:var(--role-limit);stroke-width:1.6" d="${markAt(60, CLOCK_R - 9, CLOCK_R - 3.2)}${markAt(120, CLOCK_R - 9, CLOCK_R - 3.2)}"/>`,
    tint: "model",
  });

  return `<g data-n="clock.hand"><path data-part="hand" class="iso-line" data-free="" style="stroke:var(--role-model);stroke-width:2" d="${needleD(CLOCK[0], CLOCK[1], CLOCK_R - 4.5, 4, HAND_FROM, COL_H + DIAL_H + 0.2, P)}"/></g>`;
}

// A drawer: front plate with a pull and a card holder; when open, its sides and floor show in front of the face.
// An available result's drawer front is tinted green.
function drawer(x, z, w, h, faceY, o, P, wide, avail) {
  let out = "";
  if (o > 0.05) out += solidSvg(slabOf({ x: x + 0.6, y: faceY, w: w - 1.2, d: o, r: 0.3 }, z + 0.6, h - 2.4, P, 2, 0), { tone: "lo", crease: "faint" });
  const y = faceY + o;
  out += (avail ? '<g class="t-ok">' : "<g>") + solidSvg(slabOf({ x, y, w, d: 1.6, r: 0.4 }, z, h, P, 2, 0.3), { tone: "hi", crease: "lo" }) + "</g>";
  const cx = x + w / 2, py = y + 1.6;
  const holder = [[cx - (wide ? 9 : 4), py, z + h - 3.4], [cx + (wide ? 9 : 4), py, z + h - 3.4], [cx + (wide ? 9 : 4), py, z + h - 6.4], [cx - (wide ? 9 : 4), py, z + h - 6.4]];
  out += lineSvg(pathOf(holder.map((p) => iso(p, P)), true), { tone: "lo" });
  out += solidSvg(slabOf({ x: cx - (wide ? 7 : 3.2), y: py, w: wide ? 14 : 6.4, d: 1.4, r: 0.6 }, z + 2.4, 2.2, P, 2, 0), { tone: "mid" });
  out += dotsSvg([iso([x + 1.4, py, z + h / 2], P), iso([x + w - 1.4, py, z + h / 2], P)], { size: 0.35 });
  return out;
}

const LIVE = `
const open = SAMPLES.map(() => ({ x: 0 })), endOpen = { x: 0 };
let t = 0, target = 0, last$ = "", shown = -1;
const box = ROOT.querySelector(".tri-chartbox");
const ROWS = [...SAMPLES.map((s, i) => ({ ...s, label: "S" + (i + 1) })), { ...ENDPOINT, label: "End" }];
function phase(m) { return m < 10 ? "pre-run" : m < 60 ? "online" : m < ENDPOINT.available ? "after run" : "retrospective"; }
legend(box, [{ color: "var(--role-meas-ink)", label: "sample collected (observed_at)" }, { color: "#c9c8c4", label: "assay running (not yet usable)" }, { color: "var(--role-ok)", label: "result available to the forecast" }, { color: "var(--role-model)", label: "forecast_at" }]);
function drawChart(m) {
  const rects = [], points = [];
  ROWS.forEach((r, i) => {
    const y = ROWS.length - 1 - i;
    rects.push({ x0: r.observed, x1: r.available, y0: y + 0.22, y1: y + 0.78, color: m >= r.available ? "var(--role-ok)" : "#c9c8c4", title: r.label + ": collected " + r.observed + " min, result " + r.available + " min" });
    if (m >= r.observed) points.push([r.observed, y + 0.5, "var(--role-meas-ink)", r.label + " collected at " + r.observed + " min"]);
  });
  chart(box, {
    x: [0, 150], y: [0, ROWS.length], xTicks: [0, 30, 60, 90, 120, 150], yTicks: ROWS.map((_, i) => i + 0.5),
    yFmt: (v) => ROWS[ROWS.length - 1 - Math.floor(v)].label,
    xLabel: "time (min)", yLabel: "sample",
    bands: [[0, 10, "#f3f2ef"], [60, 150, "#f7f6f3"]], rects, points, series: [{ pts: [[m, 0], [m, ROWS.length]], color: "var(--role-model)", width: 2.5 }],
    aria: "Timeline of seven samples: each bar runs from collection to result. At the forecast time, only bars that have ended are usable.",
    tip: (x) => { const mm = Math.max(0, Math.min(150, Math.round(x))); const c = ROWS.filter((r) => mm >= r.observed).length, a = ROWS.filter((r) => mm >= r.available).length; return "<b>forecast at " + mm + " min</b> (" + phase(mm) + ")<br>" + c + " collected · " + a + " usable"; },
  });
}
function redraw(calm = true, dt = 0) {
  const hand = part("hand"); if (hand) hand.setAttribute("d", needleD(CLOCK[0], CLOCK[1], CLOCK_R - 4.5, 4, FROM + SPAN * t / T_MAX, Z, P));
  let moving = false;
  const ease = (o, want) => { o.x = calm ? want : o.x + (want - o.x) * (1 - Math.exp(-dt / 0.18)); if (Math.abs(want - o.x) < 0.02) o.x = want; if (o.x !== want) moving = true; };
  SAMPLES.forEach((s, i) => {
    const tube = part("tube" + i); if (tube) tube.style.opacity = t >= s.observed ? "1" : "0";
    ease(open[i], t >= s.available ? OPEN : 0);
    const d = part("drawer" + i); if (d) d.innerHTML = drawer(drawerX(i), DR.z, DR.w, DR.h, FACE_Y, open[i].x, P, false, t >= s.available);
  });
  ease(endOpen, t >= ENDPOINT.available ? OPEN : 0);
  const de = part("drawerEnd"); if (de) de.innerHTML = drawer(END.x, END.z, END.w, END.h, FACE_Y, endOpen.x, P, true, t >= ENDPOINT.available);
  const m = Math.round(t);
  const collected = ROWS.filter((r) => m >= r.observed).length, avail = ROWS.filter((r) => m >= r.available).length;
  const pend = collected - avail;
  say(m + " min · " + phase(m) + " · " + collected + " collected · " + avail + " usable",
    m < 10 ? "Pre-run forecast: no sample from this run exists yet; only earlier calibration and the planned dose may be used."
    : m < 60 ? "Online forecast at " + m + " min: " + collected + " samples taken, but only " + avail + " results have come back. The " + pend + " still in the assay may not be used."
    : m < ENDPOINT.available ? "Run finished. " + avail + " of 6 time-course results are usable; the endpoint assay (collected at 60) returns at 120 min."
    : "Retrospective analysis: every result, including the endpoint assay, may be used — but this explains the run; it is not a forecast of it.");
  syncSlider(m, m + " min");
  if (m !== shown) { shown = m; drawChart(m); }
  const text = phase(m) + " at " + m + " minutes: " + collected + " samples collected, " + avail + " results available to the forecast";
  if (text !== last$) { last$ = text; stage.setAttribute("aria-valuenow", String(m)); stage.setAttribute("aria-valuetext", text); }
  return moving;
}
const tourAt = (c) => { c = c % 16; return c < 1 ? 0 : c < 12 ? Math.min(T_MAX, (c - 1) * 14) : c < 14.5 ? T_MAX : 0; };
function step(dt, calm) {
  if (touring) { clock += dt; target = tourAt(clock); }
  t = calm ? target : t + (target - t) * (1 - Math.exp(-dt / 0.35));
  if (Math.abs(target - t) < 0.05) t = target;
  const moving = redraw(calm, dt);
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
if (still.matches) { touring = false; target = t = 45; }
redraw(true, 0);
`;

export const FIG = makeFigure({
  id: "fig-clocks", W: 600, H: 380, view: [56, 30], bounds: BOUNDS, geometry,
  label: "A results cabinet beside a master clock. Six small drawers hold the results of samples taken at 10 to 60 minutes; when a sample is collected a yellow tube appears in the rack above, but its drawer opens, and turns green, only when the assay result arrives 25 minutes later. A wide bottom drawer holds the endpoint assays, collected at 60 minutes and available at 120. The magenta clock hand is the forecast time: a forecast may use only drawers that are open.",
  fig: "Fig 6", title: "Prediction clocks", hint: "Slider or arrow keys move the forecast time", readout: "0 min · pre-run · 0 collected · 0 usable",
  aria: "Prediction clocks: arrow keys move the forecast time in 5-minute steps",
  keys: [
    { role: "model", label: "Clock hand: forecast_at" },
    { role: "meas", label: "Tube in the rack: sample collected (observed_at)" },
    { role: "ok", label: "Green open drawer: result available (available_at)" },
    { role: "limit", label: "Marks at 60 (run end) and 120 min (endpoint results)" },
  ],
  caption: "Example schedule, not an assay duration: samples every 10 minutes with a 25-minute assay delay; endpoint assays collected at 60 and available at 120. A pre-run forecast uses earlier calibration only; an online forecast may use only open drawers; retrospective analysis may use everything. A sample timestamp does not make its future result available. Record observed_at, available_at and forecast_at.",
  control: { label: "Forecast time", min: 0, max: 150, step: 5, value: 0, text: "0 min" },
  chartTitle: "Which results exist at the forecast time",
  what: "The rule the cabinet enforces: a measurement may enter a forecast made at forecast_at only if available_at ≤ forecast_at. Using a result before it is available — for example an endpoint RNA assay to 'predict' the same run — leaks the outcome into the prediction.",
  consts: `const SAMPLES = ${JSON.stringify(SAMPLES)}, ENDPOINT = ${JSON.stringify(ENDPOINT)};\nconst DR = ${JSON.stringify(DR)}, END = ${JSON.stringify(END)}, FACE_Y = ${FACE_Y}, OPEN = ${OPEN}, CAB_X = ${CAB.x};\nconst CLOCK = ${JSON.stringify(CLOCK)}, CLOCK_R = ${CLOCK_R}, Z = ${COL_H + DIAL_H + 0.2}, FROM = ${HAND_FROM}, SPAN = ${HAND_SPAN}, T_MAX = ${T_MAX};\nconst drawerX = (i) => CAB_X + 8 + i * (DR.w + DR.gap);\nconst needleD = ${needleD.toString()};\nconst drawer = ${drawer.toString()};`,
  live: LIVE,
  brief: { shows: "A forecast may use only results that already exist at forecast time.", key: "At 45 min: 4 samples collected, only 1 result usable.", try: "Move the clock past 60 min: drawers open as assay results arrive." },
  callouts: [
    { at: [RACK.x + RACK.w / 2, RACK.y + RACK.d / 2, RACK_Z + 10], p: "tube", short: "appears at collection" },
    { at: [drawerX(2) + DR.w / 2, FACE_Y, DR.z + DR.h], p: "drawer", short: "opens when the result exists" },
    { at: [END.x + END.w / 2, FACE_Y, END.z + END.h / 2], p: "drawerEnd", short: "endpoint assays, 120 min" },
    { at: [CLOCK[0], CLOCK[1], COL_H + DIAL_H], p: "clock", short: "forecast time" },
    { at: [CAB.x, CAB.y, CAB_H - 10], p: "cab", short: "one drawer per result" },
  ],
  info: {
    "cab": ["Results cabinet", "Each drawer is one assay result. It is locked until the result exists."],
    "tube": ["Sample tube", "Appears when the sample is collected (observed_at). Collection does not make the result available.", "meas"],
    "drawer": ["Result drawer", "Opens and turns green at available_at = collection time + 25 min assay delay.", "ok"],
    "drawerEnd": ["Endpoint assay drawer", "Terminal measurements (e.g. RNA) collected at 60 min, available at 120 min. Usable for retrospective explanation only.", "ok"],
    "clock": ["Master clock", "Its magenta hand is the forecast time. Red marks: run end (60 min) and endpoint results (120 min).", "model"],
    "stand": ["Bench plate", "Mounting plate."],
  },
});

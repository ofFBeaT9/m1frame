// Browser-safe core for the TRITONE Anatomy figures (bundled into the page and used by the Node builds).
// A Scene wraps the kit's audit recorder: every drawn part is an item with its true recorded shape.
// In Node, keys are settled from measured depth; in the page, a precomputed order for the nearest
// viewpoint is applied, so a figure can be rebuilt from any azimuth and elevation.
import * as k from "../ext/anatomy/kit/iso-kit.mjs";
import * as G from "../ext/anatomy/kit/lathe.mjs";
import * as A from "../ext/anatomy/kit/audit.mjs";
import { tubePieces, tubeSvg } from "../ext/anatomy/kit/tube.mjs";

export { k, G, A, tubePieces, tubeSvg };
// Live builders are written against the kit's bare names; make them resolve everywhere.
Object.assign(globalThis, k);

export const frame = (o, a, u, v) => ({ o, a, u, v });
export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);

// Semantic roles, validated as a set (dataviz validator, light, all pairs): blue, green, yellow, magenta; red is a status colour.
export const ROLES = {
  drug: { hex: "#2a78d6", label: "Drug / exposure path" },
  bio: { hex: "#008300", label: "Living culture or tissue" },
  meas: { hex: "#eda100", label: "Measurement or sensor" },
  model: { hex: "#e87ba4", label: "Model or prediction" },
  limit: { hex: "#d03b3b", label: "Boundary, limit or ended (status: critical)" },
  ok: { hex: "#0ca30c", label: "Within range (status: good)" },
};

// A fixed-scale view: the same object size from every viewpoint, re-centred.
export function makeView(bounds, W, H, { pad = 28 } = {}) {
  let scale = Infinity;
  for (const el of [15, 30, 45, 60]) for (let az = 0; az < 360; az += 30) scale = Math.min(scale, k.fitProjection(bounds, W, H, { pad, azimuth: az, elevation: el }).scale);
  const view = (azimuth, elevation) => {
    const P = { origin: [0, 0], scale, azimuth, elevation };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of bounds) { const [x, y] = k.iso(p, P); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { origin: [W / 2 - (x0 + x1) / 2, H / 2 - (y0 + y1) / 2], scale, azimuth, elevation };
  };
  // Union of the drawing's screen box over every reachable view (drag allows 15–60° up):
  // a tighter, fixed viewBox than the full W × H frame, so the machine fills the stage.
  let u = [Infinity, Infinity, -Infinity, -Infinity];
  for (const el of [15, 22.5, 30, 37.5, 45, 52.5, 60]) for (let az = 0; az < 360; az += 15) {
    const P = view(az, el);
    for (const p of bounds) { const [x, y] = k.iso(p, P); u = [Math.min(u[0], x), Math.min(u[1], y), Math.max(u[2], x), Math.max(u[3], y)]; }
  }
  // Auto-framing: the tight screen box of the drawing in one view, padded for the callout badges,
  // expanded to a fixed aspect so the stage never changes height while the machine turns.
  view.tight = (az, el, aspect, pad = 30) => {
    const P = view(az, el);
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of bounds) { const [x, y] = k.iso(p, P); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
    let x = b[0] - pad, y = b[1] - pad, w = b[2] - b[0] + 2 * pad, h = b[3] - b[1] + 2 * pad;
    if (aspect) { if (w / h > aspect) { const h2 = w / aspect; y -= (h2 - h) / 2; h = h2; } else { const w2 = h * aspect; x -= (w2 - w) / 2; w = w2; } }
    return [x, y, w, h].map((v) => Math.round(v * 10) / 10);
  };
  const m = 12;
  view.box = [Math.max(0, u[0] - m), Math.max(0, u[1] - m), Math.min(W, u[2] + m) - Math.max(0, u[0] - m), Math.min(H, u[3] + m) - Math.max(0, u[1] - m)].map((v) => Math.round(v * 10) / 10);
  return view;
}

// Numbered callouts: a badge near each anchor, pushed outward from the drawing's centre, with a leader.
export function calloutsSvg(list, P, W, H) {
  if (!list || !list.length) return "";
  const pts = list.map((c) => k.iso(c.at, P));
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let g = '<g class="tri-callouts">';
  list.forEach((c, i) => {
    const [x, y] = pts[i];
    let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const bx = x + dx * 20, by = y + dy * 20 - 6;
    const role = c.role ? "var(--role-" + c.role + ")" : "var(--tri-ink-2)";
    g += '<g class="tri-co" data-k="' + (i + 1) + '" data-p="' + c.p + '"><line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + by.toFixed(1) + '"/><circle class="tri-co-dot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.8" style="fill:' + role + '"/><circle class="tri-co-badge" cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="8.5" style="stroke:' + role + '"/><text x="' + bx.toFixed(1) + '" y="' + (by + 3.6).toFixed(1) + '" text-anchor="middle">' + (i + 1) + '</text></g>';
  });
  return g + "</g>";
}

export function scene(P) {
  const R = A.recorder(P, {});
  const V = G.viewOf(P);
  const at = (p) => k.iso(p, P);
  const centreOfPlan = (plan, z0, z1) => [plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2];
  const wrap = (svg, part, tint) => {
    let s = svg;
    if (tint) s = `<g class="t-${tint}">${s}</g>`;
    if (part) s = `<g data-part="${part}">${s}</g>`;
    return s;
  };
  const sc = {
    P, R, V, at,
    slab(name, plan, z, h, style = {}, { steps = 4, bevel = 0.5, extra = "", bias = 0, part, ground = false, key, tint } = {}) {
      const paths = k.slabOf(plan, z, h, P, steps, bevel);
      const shape = R.solid(A.slab(plan, z, h, { name, ground }, steps));
      return R.put({ name, at: centreOfPlan(plan, z, z + h), bias, key, svg: wrap(S(paths, style) + extra, part, tint), shapes: [shape] });
    },
    cyl(name, cx, cy, r, z, h, style = {}, { steps = 32, bevel = 0, extra = "", bias = 0, part, ground = false, tint } = {}) {
      const paths = k.cylinder(cx, cy, r, z, h, P, steps, bevel);
      const shape = R.solid(A.cylinder(cx, cy, r, z, h, { name, ground }));
      return R.put({ name, at: [cx, cy, z + h / 2], bias, svg: wrap(S(paths, style) + extra, part, tint), shapes: [shape] });
    },
    prism(name, ring, z, h, style = {}, { extra = "", bias = 0, part, bevel, tint } = {}) {
      const paths = k.extrude(ring, z, h, P, { bevel });
      const shape = R.solid(A.extruded(ring, z, h, { name }));
      const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      return R.put({ name, at: [cx, cy, z + h / 2], bias, svg: wrap(S(paths, style) + extra, part, tint), shapes: [shape] });
    },
    disc(name, F, s0, s1, r, style = {}, { extra = "", bias = 0, part, steps, tint } = {}) {
      const paths = G.disc(s0, s1, r, F, P, steps ? { steps } : {});
      const shape = R.solid(A.disc(F, s0, s1, r, { name }));
      return R.put({ name, at: G.pointOf(F, (s0 + s1) / 2, 0, 0), bias, svg: wrap(S(paths, style) + extra, part, tint), shapes: [shape] });
    },
    fprism(name, F, polygon, s0, s1, style = {}, { extra = "", bias = 0, part, tint } = {}) {
      const paths = G.prismOf(F, polygon, s0, s1, P);
      const shape = R.solid(A.prism(F, polygon, s0, s1, { name }));
      return R.put({ name, at: G.pointOf(F, (s0 + s1) / 2, 0, 0), bias, svg: wrap(S(paths, style) + extra, part, tint), shapes: [shape] });
    },
    ball(name, c, r, style = {}, { bias = 0, part, tint } = {}) {
      const paths = G.sphereOf(c, r, P);
      const shape = R.solid(A.ball(c, r, { name }));
      return R.put({ name, at: c, bias, svg: wrap(S(paths, style), part, tint), shapes: [shape] });
    },
    // An item with its own svg and shapes (live-rebuilt parts).
    put(name, at, svg, shapes, { tint } = {}) {
      return R.put({ name, at, svg: wrap(svg, null, tint), shapes: shapes.map((s) => R.solid(s)) });
    },
    route(name, points, r, { tone = "hi", gaps = [], maxLength = 14, caps = true, limp = false, owner, part, tint } = {}) {
      R.route(name, points, r, { gaps, limp, owner });
      const pieces = tubePieces(points, r, P, { maxLength, gaps, caps });
      pieces.forEach((pc, i) => {
        const shape = A.tube(pc.points, pc.radii ?? r, { name, owner: owner ?? name, limp, joined: true });
        R.put({ name: `${name}.chunk${i}`, at: pc.mid, chunk: true, route: name, svg: wrap(tubeSvg(pc, { tone }), part, tint), shapes: [shape] });
      });
      return pieces;
    },
    // Back-to-front svg. settle: measure depth (Node). order: item indices back to front (page).
    emit({ settle = false, order = null } = {}) {
      R.items.forEach((item, i) => (item.index = i));
      if (settle) A.settle(R, P);
      if (order) {
        const rank = new Map(order.map((idx, r) => [idx, r]));
        R.items.forEach((item) => (item.key = rank.has(item.index) ? rank.get(item.index) : 1e6 + G.dot3(item.at ?? [0, 0, 0], V)));
      }
      const items = R.items.slice().sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0) || a.key - b.key);
      return items.map((item) => `<g data-n="${item.name.replace(/\.chunk\d+$/, "")}">${item.svg}</g>`).join("");
    },
    // The settled order as item indices (Node only).
    settledOrder() {
      R.items.forEach((item, i) => (item.index = i));
      A.settle(R, P);
      return R.items.slice().sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0) || a.key - b.key).map((item) => item.index);
    },
  };
  return sc;
}

export function basePlate(sc, PLATE, { H = 10, FOOT = 5, ruler = true, label = true, labelAt } = {}) {
  const { P, at } = sc;
  const halo = `<path class="iso-halo" d="${k.haloOf(PLATE, -H - FOOT, H, P)}"/>`;
  k.corners(PLATE, 20).forEach(([x, y], i) => {
    sc.cyl(`stand.foot${i}`, x, y, 6.4, -H - FOOT, 1.6, { tone: "lo" }, { steps: 28, ground: true }).layer = -2;
    sc.cyl(`stand.foot${i}b`, x, y, 5, -H - FOOT + 1.6, FOOT - 1.6, { tone: "mid" }, { steps: 28, ground: true }).layer = -2;
  });
  const screws = k.corners(PLATE, 9);
  let extra = L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" });
  extra += L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" });
  extra += D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 });
  const plate = sc.slab("stand.plate", PLATE, -H, H, { tone: "mid" }, { steps: 8, bevel: 1.6, ground: true });
  plate.svg = halo + plate.svg + extra;
  plate.layer = -1;
  if (ruler) {
    const strip = { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 13, w: PLATE.w - 32, d: 6, r: 1 };
    const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 5, strip.y + 0.6, 0.6, [1.8, 3.4], P);
    sc.slab("stand.ruler", strip, 0, 0.6, { tone: "lo", crease: "none" }, { steps: 3, bevel: 0, extra: L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) }).layer = -0.5;
  }
  if (label) {
    const lp = labelAt ?? { x: PLATE.x + 12, y: PLATE.y + 12, w: 30, d: 14, r: 1 };
    let lx = L(k.planOutline(k.insetPlan(lp, 1.4), 0.8, P, 3), { tone: "faint" });
    lx += L([0.62, 0.45, 0.3].map((f, i) => k.lineOnTop([lp.x + 4, lp.y + 4 + i * 3], [lp.x + 4 + (lp.w - 8) * (i === 0 ? 1 : f + 0.25), lp.y + 4 + i * 3], 0.8, P)).join(""), { tone: "lo", free: true });
    lx += D([at([lp.x + 2.2, lp.y + lp.d / 2, 0.8]), at([lp.x + lp.w - 2.2, lp.y + lp.d / 2, 0.8])], { size: 0.4 });
    sc.slab("stand.label", lp, 0, 0.8, { tone: "lo" }, { steps: 3, bevel: 0, extra: lx }).layer = -0.5;
  }
}

export function dialFace(sc, name, [x, y], R, z, h, { ticks = 40, every = 5, style = { tone: "hi", crease: "lo" }, from = 0, span = Math.PI * 2, extra = "", crown = true, tint } = {}) {
  const { P } = sc;
  const top = z + h;
  let deco = L(k.knurl(x, y, R, top - 3, top, Math.round(R * 4), P, 0.3), { tone: "lo" });
  deco += L(k.sideArc(x, y, R, top - 3, P, 40), { tone: "faint" });
  deco += L(k.ring(x, y, R - 2, top, P, 64), { tone: "lo" });
  const t = k.radialTicks(x, y, R - 2.8, ticks, every, top, [1.2, 2.6], P, from, span);
  deco += L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" });
  deco += L(k.ring(x, y, 1.5, top, P, 16), { tone: "mid" });
  deco += extra;
  const item = sc.cyl(name, x, y, R, z, h, style, { steps: 64, bevel: 0.8, extra: deco, tint });
  if (crown) sc.slab(`${name}.crown`, { x: x + R - 0.1, y: y - 2, w: 4, d: 4, r: 1 }, z + h / 2 - 2, 4, { tone: "mid" }, { steps: 3, bevel: 0.3 });
  return { item, top };
}

export function needleD(x, y, len, tail, angle, z, P) {
  return lineOnTop([x - Math.sin(angle) * tail, y + Math.cos(angle) * tail], [x + Math.sin(angle) * len, y - Math.cos(angle) * len], z, P);
}

export function knob(sc, name, [x, y], r, z, h, { pointer = 0, style = { tone: "mid" } } = {}) {
  const { P } = sc;
  let extra = L(k.knurl(x, y, r, z, z + h, Math.round(r * 6), P), { tone: "lo" });
  extra += L(k.lineOnTop([x, y], [x + Math.sin(pointer) * (r - 1), y - Math.cos(pointer) * (r - 1)], z + h, P), { tone: "hi" });
  return sc.cyl(name, x, y, r, z, h, style, { steps: 32, extra });
}

export function scoped(id, code) {
  return `\n;(() => { const ROOT = document.getElementById(${JSON.stringify(id)}); if (!ROOT) return;\n${code}\n})();\n`;
}

// Live harness (source): loop, visibility, stillness, tour/idle, slider, view hook. Figure code defines
// step(dt, calm), steer(v), redraw() and a mutable P before it, and calls bindSlider() after.
export const HARNESS = `
const stage = ROOT.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = ROOT.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let frame = 0, last = 0, visible = false, touring = !still.matches, clock = 0, idleTimer = 0;
const explain = ROOT.querySelector(".tri-now");
const say = (t, now) => { if (readout.textContent !== t) readout.textContent = t; if (now !== undefined && explain && explain.textContent !== now) explain.textContent = now; };
function loop(stamp) {
  const dt = last ? Math.min((stamp - last) / 1000, 1 / 30) : 1 / 60;
  last = stamp;
  const busy = step(dt, still.matches);
  frame = visible && (busy || touring) ? requestAnimationFrame(loop) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(loop); } };
const takeOver = () => { touring = false; clearTimeout(idleTimer); idleTimer = setTimeout(() => { touring = !still.matches; clock = 0; run(); }, 6000); run(); };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
const sliderEl = ROOT.querySelector(".tri-param input");
const sliderOut = ROOT.querySelector(".tri-param output");
const syncSlider = (v, text) => { if (sliderEl && document.activeElement !== sliderEl && +sliderEl.value !== v) sliderEl.value = v; if (sliderOut && text !== undefined && sliderOut.textContent !== text) sliderOut.textContent = text; };
const bindSlider = () => { if (sliderEl) sliderEl.addEventListener("input", () => steer(+sliderEl.value)); };
ROOT.__setView = (p) => { P = p; redraw(); };
`;

// A small chart kit (source) for the live chart under each figure: one y-axis, thin 2px lines,
// recessive grid, a legend, a cursor and a hover crosshair with a tooltip.
export const CHART = `
const NS = "http://www.w3.org/2000/svg";
function chart(host, spec) {
  host.__spec = spec;
  if (!host.__ro && window.ResizeObserver) { let w0 = 0; host.__ro = new ResizeObserver(() => { const w = host.clientWidth; if (Math.abs(w - w0) > 24 && host.__spec) { w0 = w; chart(host, host.__spec); } }); host.__ro.observe(host); }
  // Drawn at the container's real pixel width, so text stays 12 px on a phone as on a desktop.
  const W = Math.round(Math.max(300, Math.min(760, (host.querySelector(".tri-plot").clientWidth || host.clientWidth - 28 || 640)))), narrow = W < 520;
  const H = narrow ? 230 : 240, m = { l: narrow ? 52 : 70, r: 14, t: 16, b: 38 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const sx = (x) => m.l + ((x - spec.x[0]) / (spec.x[1] - spec.x[0])) * iw;
  const sy = (y) => m.t + ih - ((y - spec.y[0]) / (spec.y[1] - spec.y[0])) * ih;
  let out = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (spec.aria || "") + '">';
  for (const t of spec.yTicks) out += '<line class="g" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + sy(t) + '" y2="' + sy(t) + '"/><text class="ax" x="' + (m.l - 6) + '" y="' + (sy(t) + 3.5) + '" text-anchor="end">' + (spec.yFmt ? spec.yFmt(t) : t) + '</text>';
  const xT = narrow && spec.xTicks.length > 6 ? spec.xTicks.filter((_, i) => i % 2 === 0) : spec.xTicks;
  for (const t of xT) out += '<text class="ax" x="' + sx(t) + '" y="' + (H - m.b + 15) + '" text-anchor="middle">' + (spec.xFmt ? spec.xFmt(t) : t) + '</text>';
  out += '<text class="ax" x="' + (m.l + iw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + spec.xLabel + '</text>';
  out += '<text class="ax" transform="translate(11 ' + (m.t + ih / 2) + ') rotate(-90)" text-anchor="middle">' + (narrow && spec.yLabelShort ? spec.yLabelShort : spec.yLabel) + '</text>';
  for (const b of spec.bands || []) out += '<rect class="band" x="' + sx(b[0]) + '" y="' + m.t + '" width="' + (sx(b[1]) - sx(b[0])) + '" height="' + ih + '" style="fill:' + b[2] + '"/>';
  for (const r of spec.rects || []) out += '<rect x="' + sx(r.x0) + '" y="' + sy(r.y1) + '" width="' + Math.max(1, sx(r.x1) - sx(r.x0)) + '" height="' + Math.max(1, sy(r.y0) - sy(r.y1)) + '" rx="2" style="fill:' + r.color + '"><title>' + (r.title || "") + '</title></rect>';
  for (const s of spec.series || []) {
    const d = s.pts.map((p, i) => (i ? "L" : "M") + sx(p[0]).toFixed(1) + " " + sy(p[1]).toFixed(1)).join("");
    out += '<path class="s" d="' + d + '" style="stroke:' + s.color + (s.dash ? ';stroke-dasharray:6 4' : '') + (s.width ? ';stroke-width:' + s.width : '') + '"/>';
  }
  for (const p of spec.points || []) out += '<circle cx="' + sx(p[0]) + '" cy="' + sy(p[1]) + '" r="4.5" style="fill:' + p[2] + ';stroke:var(--tri-surface);stroke-width:2"><title>' + (p[3] || "") + '</title></circle>';
  for (const n of spec.notes || []) { const nx = sx(n.x), ny = sy(n.y), right = nx > m.l + iw * 0.62; out += '<circle cx="' + nx + '" cy="' + ny + '" r="3" class="note-dot" style="fill:' + (n.color || "var(--tri-ink)") + '"/><text class="note" x="' + (nx + (right ? -7 : 7)) + '" y="' + (ny + (n.dy || -7)) + '" text-anchor="' + (right ? "end" : "start") + '">' + n.text + '</text>'; }
  if (spec.cursor !== undefined) out += '<line class="cur" x1="' + sx(spec.cursor) + '" x2="' + sx(spec.cursor) + '" y1="' + m.t + '" y2="' + (m.t + ih) + '"/>';
  out += '<line class="hair" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ih) + '" style="display:none"/>';
  out += '<rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '"/></svg>';
  host.querySelector(".tri-plot").innerHTML = out;
  const svgEl = host.querySelector(".tri-plot svg"), hair = svgEl.querySelector(".hair"), tip = host.querySelector(".tri-tip");
  svgEl.querySelector(".hit").addEventListener("pointermove", (e) => {
    const b = svgEl.getBoundingClientRect();
    const px = ((e.clientX - b.left) / b.width) * W;
    const x = spec.x[0] + ((px - m.l) / iw) * (spec.x[1] - spec.x[0]);
    hair.setAttribute("x1", px); hair.setAttribute("x2", px); hair.style.display = "";
    tip.innerHTML = spec.tip ? spec.tip(x) : "";
    tip.style.display = "block";
    const hb = host.getBoundingClientRect();
    tip.style.left = Math.min(hb.width - tip.offsetWidth - 4, Math.max(4, e.clientX - hb.left + 12)) + "px";
    tip.style.top = (e.clientY - hb.top - tip.offsetHeight - 10) + "px";
  });
  svgEl.querySelector(".hit").addEventListener("pointerleave", () => { hair.style.display = "none"; tip.style.display = "none"; });
}
function legend(host, items) {
  host.querySelector(".tri-legend").innerHTML = items.map((i) => '<span><i style="background:' + i.color + (i.dash ? ';background:repeating-linear-gradient(90deg,' + i.color + ' 0 5px,transparent 5px 9px)' : '') + '"></i>' + i.label + '</span>').join("");
}
`;

// One figure: geometry drawn into a scene for any projection, plus the page plumbing.
export function makeFigure(spec) {
  const view = makeView(spec.bounds, spec.W, spec.H, { pad: spec.pad ?? 26 });
  const callouts = (spec.callouts || []).map((c) => ({ ...c, role: c.role ?? (spec.info[c.p] || [])[2] }));
  const body = (P, order) => {
    const sc = scene(P);
    const extras = spec.geometry(sc, P);
    return sc.emit({ order }) + (extras || "") + calloutsSvg(callouts, P, spec.W, spec.H);
  };
  // Node: the settled order for one view, and the full build.
  const orderAt = (az, el) => {
    const P = view(az, el);
    const sc = scene(P);
    spec.geometry(sc, P);
    return sc.settledOrder();
  };
  // Stage aspect: the default view's tight box, but never flatter than 1.7 : 1 (room for badges).
  const t0 = view.tight(spec.view[0], spec.view[1]);
  const aspect = Math.min(1.7, Math.max(1.15, t0[2] / t0[3]));
  const frame0 = view.tight(spec.view[0], spec.view[1], aspect);
  const build = () => {
    const P = view(spec.view[0], spec.view[1]);
    const sc = scene(P);
    const extras = spec.geometry(sc, P);
    const svgBody = sc.emit({ settle: true }) + (extras || "") + calloutsSvg(callouts, P, spec.W, spec.H);
    const svg = k.figureSvg({ width: spec.W, height: spec.H, label: spec.label, body: svgBody }).replace(/viewBox="[^"]*"/, 'viewBox="' + frame0.join(" ") + '"');
    const c = spec.control;
    const controls = `<div class="tri-controls">
<label class="tri-param"><span>${c.label}</span><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"><output>${c.text}</output></label>
<div class="tri-view" role="group" aria-label="Viewpoint"><button type="button" data-v="left" aria-label="Rotate left">⟲</button><button type="button" data-v="right" aria-label="Rotate right">⟳</button><button type="button" data-v="up" aria-label="Look from higher">▲</button><button type="button" data-v="down" aria-label="Look from lower">▼</button><button type="button" data-v="in" aria-label="Zoom in">+</button><button type="button" data-v="out" aria-label="Zoom out">−</button><button type="button" data-v="reset">Reset</button><span class="tri-angle"></span></div>
</div>
<p class="tri-hint">Drag to turn · pinch, scroll with Ctrl or use + / − to zoom · tap a part or a number to read about it.</p>
<div class="tri-info" aria-live="polite"><span class="tri-info-empty">Tap a numbered part, or a part of the drawing, for its role.</span></div>
<ol class="tri-key">${callouts.map((c, i) => { const inf = spec.info[c.p] || [c.p, ""]; return `<li data-k="${i + 1}" data-p="${c.p}" tabindex="0" role="button"><span class="tri-num" style="border-color:${c.role ? "var(--role-" + c.role + ")" : "var(--tri-ink-2)"}">${i + 1}</span><span><b>${inf[0]}</b>${c.short ? " — " + c.short : ""}</span></li>`; }).join("")}</ol>
<div class="tri-chartbox"><div class="tri-charthead">${spec.chartTitle}</div><div class="tri-plot"></div><div class="tri-legend"></div><div class="tri-tip" role="status"></div><p class="tri-now" aria-live="polite"></p><p class="tri-what">${spec.what}</p></div>
<div class="tri-tooltip" role="tooltip"></div>`;
    const brief = spec.brief ? `<div class="tri-brief"><div><span>What it shows</span>${spec.brief.shows}</div><div><span>Key number</span>${spec.brief.key}</div><div><span>Try this</span>${spec.brief.try}</div></div>` : "";
    const keys = `<span class="iso-keys">${spec.keys.map((x) => `<span class="iso-key"><i class="tri-sw" style="background:var(--role-${x.role})"></i>${x.label}</span>`).join("")}</span>`;
    const plate = k.plateHtml({
      fig: spec.fig, title: spec.title, hint: spec.hint, readout: spec.readout, keys: [], caption: spec.caption,
      body: `<div class="iso-stage" tabindex="0" role="${spec.role ?? "slider"}" aria-label="${spec.aria}">${svg}</div>`,
    }).replace("</div><figcaption", () => `</div>${controls}<figcaption`).replace(/<figcaption class="iso-legend">(<span class="iso-keys"><\/span>)?/, () => `<figcaption class="iso-legend">${keys}`);
    const script = scoped(spec.id, `let P = ${JSON.stringify(P)};\n${spec.consts ?? ""}\n${HARNESS}\n${CHART}\n${spec.live}\nbindSlider();\n`);
    return { plate: brief + plate, script, sc, P };
  };
  return { id: spec.id, view, body, orderAt, build, info: spec.info, view0: spec.view, W: spec.W, H: spec.H, box: view.box, aspect, tight: (az, el) => view.tight(az, el, aspect), callouts };
}

// Shared helpers for the TRITONE Anatomy figures.
// A Scene wraps the kit's audit recorder: every drawn part is put as an item with its true
// recorded shape, keys are settled from measured depth, and the figure is emitted back to front.
import { writeFileSync } from "node:fs";
import * as k from "../ext/anatomy/kit/iso-kit.mjs";
import * as G from "../ext/anatomy/kit/lathe.mjs";
import * as A from "../ext/anatomy/kit/audit.mjs";
import { tubePieces, tubeSvg } from "../ext/anatomy/kit/tube.mjs";
import { kitScript } from "../ext/anatomy/scripts/inline-kit.mjs";

export { k, G, A, tubePieces, tubeSvg, kitScript };
// Live builders are written against the kit's bare names (as inlined in the page); make them resolve in Node too.
Object.assign(globalThis, k);

export const frame = (o, a, u, v) => ({ o, a, u, v });
export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);

export function scene(P, { order = [], spring = {} } = {}) {
  const R = A.recorder(P, { order, spring });
  const V = G.viewOf(P);
  const at = (p) => k.iso(p, P);
  const centreOfPlan = (plan, z0, z1) => [plan.x + plan.w / 2, plan.y + plan.d / 2, (z0 + z1) / 2];
  const wrap = (svg, part, piece) => (part ? `<g data-part="${part}">${svg}</g>` : svg);
  const sc = {
    P, R, V, at,
    // A rounded box on the floor.
    slab(name, plan, z, h, style = {}, { steps = 4, bevel = 0.5, extra = "", bias = 0, piece = "", move, part, ground = false, key } = {}) {
      const paths = k.slabOf(plan, z, h, P, steps, bevel);
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.slab(plan, z, h, { name, ground }, steps));
      return R.put({ name, at: centreOfPlan(plan, z, z + h), bias, key, piece, move, svg, shapes: [shape] });
    },
    // A vertical cylinder.
    cyl(name, cx, cy, r, z, h, style = {}, { steps = 32, bevel = 0, extra = "", bias = 0, piece = "", move, part, ground = false } = {}) {
      const paths = k.cylinder(cx, cy, r, z, h, P, steps, bevel);
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.cylinder(cx, cy, r, z, h, { name, ground }));
      return R.put({ name, at: [cx, cy, z + h / 2], bias, piece, move, svg, shapes: [shape] });
    },
    // Any convex floor polygon extruded up.
    prism(name, ring, z, h, style = {}, { extra = "", bias = 0, piece = "", move, part, bevel } = {}) {
      const paths = k.extrude(ring, z, h, P, { bevel });
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.extruded(ring, z, h, { name }));
      const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length;
      const cy = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      return R.put({ name, at: [cx, cy, z + h / 2], bias, piece, move, svg, shapes: [shape] });
    },
    // A turned disc on any axis.
    disc(name, F, s0, s1, r, style = {}, { extra = "", bias = 0, piece = "", move, part, steps } = {}) {
      const paths = G.disc(s0, s1, r, F, P, steps ? { steps } : {});
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.disc(F, s0, s1, r, { name }));
      return R.put({ name, at: G.pointOf(F, (s0 + s1) / 2, 0, 0), bias, piece, move, svg, shapes: [shape] });
    },
    // A turned part from a profile.
    turned(name, profile, F, style = {}, { extra = "", bias = 0, piece = "", move, part, options = {} } = {}) {
      const paths = G.solidOf(profile, F, P, options);
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.solid(F, profile, { name }));
      const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
      return R.put({ name, at: G.pointOf(F, mid, 0, 0), bias, piece, move, svg, shapes: [shape] });
    },
    // A prism of any convex polygon in a frame's u, v plane, along its axis.
    fprism(name, F, polygon, s0, s1, style = {}, { extra = "", bias = 0, piece = "", move, part } = {}) {
      const paths = G.prismOf(F, polygon, s0, s1, P);
      const svg = wrap(S(paths, style) + extra, part);
      const shape = R.solid(A.prism(F, polygon, s0, s1, { name }));
      return R.put({ name, at: G.pointOf(F, (s0 + s1) / 2, 0, 0), bias, piece, move, svg, shapes: [shape] });
    },
    ball(name, c, r, style = {}, { bias = 0, piece = "", move, part } = {}) {
      const paths = G.sphereOf(c, r, P);
      const svg = wrap(S(paths, style), part);
      const shape = R.solid(A.ball(c, r, { name }));
      return R.put({ name, at: c, bias, piece, move, svg, shapes: [shape] });
    },
    // A pipe or cable: chunks are items, the route is recorded.
    route(name, points, r, { tone = "hi", gaps = [], maxLength = 14, caps = true, rings = null, limp = false, touch, owner, piece = "", move, part, free } = {}) {
      R.route(name, points, r, { gaps, limp, touch, owner, piece, move, free });
      const pieces = tubePieces(points, r, P, { maxLength, gaps, caps, rings });
      pieces.forEach((pc, i) => {
        const shape = A.tube(pc.points, pc.radii ?? r, { name, owner: owner ?? name, limp, touch, joined: true });
        R.put({ name: `${name}.chunk${i}`, at: pc.mid, piece, move, chunk: true, route: name, svg: wrap(tubeSvg(pc, { tone }), part), shapes: [shape] });
      });
      return pieces;
    },
    emit({ settle = true, states } = {}) {
      if (settle) A.settle(R, P, states ? { states } : {});
      const items = R.items.slice().sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0) || a.key - b.key);
      return items.map((item) => item.svg).join("");
    },
  };
  return sc;
}

// The standard surface plate on feet, with groove, corner screws, ruler strip and label plate.
export function basePlate(sc, PLATE, { H = 10, FOOT = 5, ruler = true, label = true, rulerAt = "front", labelAt } = {}) {
  const { P, at } = sc;
  const halo = `<path class="iso-halo" d="${k.haloOf(PLATE, -H - FOOT, H, P)}"/>`;
  const base = [];
  k.corners(PLATE, 20).forEach(([x, y], i) => {
    const f1 = sc.cyl(`stand.foot${i}`, x, y, 6.4, -H - FOOT, 1.6, { tone: "lo" }, { steps: 28, ground: true });
    const f2 = sc.cyl(`stand.foot${i}b`, x, y, 5, -H - FOOT + 1.6, FOOT - 1.6, { tone: "mid" }, { steps: 28, ground: true });
    base.push(f1, f2);
  });
  const screws = k.corners(PLATE, 9);
  let extra = L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" });
  extra += L(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" });
  extra += D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 });
  const plate = sc.slab("stand.plate", PLATE, -H, H, { tone: "mid" }, { steps: 8, bevel: 1.6, extra: "", ground: true });
  plate.svg = halo + plate.svg + extra;
  plate.layer = -1; // the plate is the floor: always first
  base.forEach((b) => (b.layer = -2));
  const parts = [plate];
  if (ruler) {
    const strip = rulerAt === "front"
      ? { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 13, w: PLATE.w - 32, d: 6, r: 1 }
      : { x: PLATE.x + PLATE.w - 13, y: PLATE.y + 16, w: 6, d: PLATE.d - 32, r: 1 };
    const axis = rulerAt === "front" ? "x" : "y";
    const t = axis === "x"
      ? k.topTicks(strip.x + 3, strip.x + strip.w - 3, 4, 5, strip.y + 0.6, 0.6, [1.8, 3.4], P)
      : k.topTicks(strip.y + 3, strip.y + strip.d - 3, 4, 5, strip.x + 0.6, 0.6, [1.8, 3.4], P, "y");
    const r = sc.slab("stand.ruler", strip, 0, 0.6, { tone: "lo", crease: "none" }, { steps: 3, bevel: 0, extra: L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) });
    r.layer = -0.5;
    parts.push(r);
  }
  if (label) {
    const lp = labelAt ?? { x: PLATE.x + 12, y: PLATE.y + 12, w: 30, d: 14, r: 1 };
    let lx = L(k.planOutline(k.insetPlan(lp, 1.4), 0.8, P, 3), { tone: "faint" });
    lx += L([0.62, 0.45, 0.3].map((f, i) => k.lineOnTop([lp.x + 4, lp.y + 4 + i * 3], [lp.x + 4 + (lp.w - 8) * (i === 0 ? 1 : f + 0.25), lp.y + 4 + i * 3], 0.8, P)).join(""), { tone: "lo", free: true });
    lx += D([at([lp.x + 2.2, lp.y + lp.d / 2, 0.8]), at([lp.x + lp.w - 2.2, lp.y + lp.d / 2, 0.8])], { size: 0.4 });
    const l = sc.slab("stand.label", lp, 0, 0.8, { tone: "lo" }, { steps: 3, bevel: 0, extra: lx });
    l.layer = -0.5;
    parts.push(l);
  }
  return parts;
}

// A face-up dial gauge puck. Returns the static svg pieces and a needle builder (pure; also inlined live).
export function dialFace(sc, name, [x, y], R, z, h, { ticks = 40, every = 5, style = { tone: "hi", crease: "lo" }, from = 0, span = Math.PI * 2, extra = "", crown = true } = {}) {
  const { P } = sc;
  const top = z + h;
  let deco = L(k.knurl(x, y, R, top - 3, top, Math.round(R * 4), P, 0.3), { tone: "lo" });
  deco += L(k.sideArc(x, y, R, top - 3, P, 40), { tone: "faint" });
  deco += L(k.ring(x, y, R - 2, top, P, 64), { tone: "lo" });
  const t = k.radialTicks(x, y, R - 2.8, ticks, every, top, [1.2, 2.6], P, from, span);
  deco += L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" });
  deco += L(k.ring(x, y, 1.5, top, P, 16), { tone: "mid" });
  deco += extra;
  const item = sc.cyl(name, x, y, R, z, h, style, { steps: 64, bevel: 0.8, extra: deco });
  if (crown) {
    sc.slab(`${name}.crown`, { x: x + R - 0.1, y: y - 2, w: 4, d: 4, r: 1 }, z + h / 2 - 2, 4, { tone: "mid" }, { steps: 3, bevel: 0.3 });
  }
  return { item, top };
}

// Needle on a face-up dial: angle 0 points to −y, clockwise from above (same as radialTicks).
export function needleD(x, y, len, tail, angle, z, P) {
  return lineOnTop([x - Math.sin(angle) * tail, y + Math.cos(angle) * tail], [x + Math.sin(angle) * len, y - Math.cos(angle) * len], z, P);
}

// Knurled knob with a pointer line, face up.
export function knob(sc, name, [x, y], r, z, h, { pointer = 0, style = { tone: "mid" } } = {}) {
  const { P } = sc;
  let extra = L(k.knurl(x, y, r, z, z + h, Math.round(r * 6), P), { tone: "lo" });
  extra += L(k.lineOnTop([x, y], [x + Math.sin(pointer) * (r - 1), y - Math.cos(pointer) * (r - 1)], z + h, P), { tone: "hi" });
  return sc.cyl(name, x, y, r, z, h, style, { steps: 32, extra });
}

// Screw dots in a ring on a top face.
export const screwDots = (sc, pts, z, size = 0.45) => D(pts.map(([x, y]) => sc.at([x, y, z])), { size });

// A standalone page for checks, and the plate html for the guide.
export function writePage(file, { title, plate, script }) {
  writeFileSync(file, k.pageHtml({ title, theme: "light", body: plate, script: kitScript() + script, width: 720 }));
}

// Wrap a figure's live code so it only touches its own root, and only starts once.
export function scoped(id, code) {
  return `\n;(() => { const ROOT = document.getElementById(${JSON.stringify(id)}); if (!ROOT) return;\n${code}\n})();\n`;
}

// Common live harness pieces (as source): loop, visibility, stillness, tour/idle.
export const HARNESS = `
const stage = ROOT.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = ROOT.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let frame = 0, last = 0, visible = false, touring = !still.matches, clock = 0, idleTimer = 0;
const say = (t) => { if (readout.textContent !== t) readout.textContent = t; };
function loop(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const busy = step(dt, still.matches);
  frame = visible && (busy || touring) ? requestAnimationFrame(loop) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(loop); } };
const takeOver = () => { touring = false; clearTimeout(idleTimer); idleTimer = setTimeout(() => { touring = !still.matches; clock = 0; run(); }, 3600); run(); };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
`;

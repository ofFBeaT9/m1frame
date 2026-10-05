// Shared page plumbing for the orbitable TRITONE figures: bundle, CSS, view manager and tooltips.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { k, ROLES } from "./core.mjs";

const HERE = new URL(".", import.meta.url).pathname;
const ESBUILD = "/opt/npm-tools/node_modules/esbuild/bin/esbuild";

const mix = (hex, t) => { // t = share of white
  const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return "#" + c.map((v) => Math.round(v + (255 - v) * t).toString(16).padStart(2, "0")).join("");
};

export function css() {
  let s = `${k.ISO_CSS}\n.tri-iso{max-width:780px;margin:34px auto;--tri-surface:#fcfcfb;--tri-ink:#1b1b1d;--tri-ink-2:#52514e;--tri-ink-3:#8a8986;--tri-grid:#e7e6e2;--role-meas-ink:#a87300}\n`;
  for (const [role, { hex }] of Object.entries(ROLES)) {
    s += `.tri-iso{--role-${role}:${hex};--role-${role}-soft:${mix(hex, 0.82)}}\n`;
    s += `.tri-iso .t-${role}{--anatomy-paper:${mix(hex, 0.9)};--anatomy-face:${mix(hex, 0.94)};--anatomy-top:${mix(hex, 0.86)};--anatomy-shade-0:${mix(hex, 0.58)};--anatomy-shade-1:${mix(hex, 0.66)};--anatomy-shade-2:${mix(hex, 0.73)};--anatomy-shade-3:${mix(hex, 0.8)};--anatomy-lit-top:${mix(hex, 0.8)};--anatomy-lit-shade:${mix(hex, 0.62)}}\n`;
  }
  s += `
.tri-iso>h3.figure-title{margin:0 0 12px}
.tri-iso figure.iso-figure{margin:0;padding:0;border:0}
.tri-iso .iso-legend{max-width:none;margin-top:12px}
.tri-iso .iso-stage{outline-offset:6px;touch-action:pan-y;cursor:grab;user-select:none}
.tri-iso .iso-stage.dragging{cursor:grabbing}
.tri-iso .iso-stage:focus-visible{outline:1px solid var(--anatomy-muted)}
.tri-iso .iso-stage [data-n]:hover{filter:drop-shadow(0 0 1.5px var(--role-drug))}
.tri-controls{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin:12px 0 4px}
.tri-param{display:flex;align-items:center;gap:10px;font-size:.92rem;color:var(--tri-ink-2);flex:1 1 280px}
.tri-param input{flex:1 1 160px;accent-color:var(--role-drug)}
.tri-param output{font-family:var(--anatomy-mono);font-size:.85rem;color:var(--tri-ink);min-width:7ch;text-align:right}
.tri-view{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.tri-view button{font:inherit;font-size:.85rem;border:1px solid #d6d5d1;background:#fff;color:var(--tri-ink);border-radius:6px;padding:4px 10px;cursor:pointer;min-height:32px}
.tri-view button:hover{border-color:var(--role-drug)}
.tri-view button:focus-visible{outline:2px solid var(--role-drug);outline-offset:2px}
.tri-angle{font-family:var(--anatomy-mono);font-size:.8rem;color:var(--tri-ink-3);min-width:13ch}
.tri-hint{font-size:.85rem;color:var(--tri-ink-3);margin:2px 0 10px}
.tri-chartbox{position:relative;border:1px solid #e3e2de;background:var(--tri-surface);padding:12px 14px 6px;margin:6px 0 4px}
.tri-charthead{font-weight:600;font-size:.95rem;color:var(--tri-ink);margin-bottom:4px}
.tri-plot svg{display:block;width:100%;height:auto;overflow:visible}
.tri-plot text.ax{font:11px var(--anatomy-mono);fill:var(--tri-ink-3)}
.tri-plot .g{stroke:var(--tri-grid);stroke-width:1}
.tri-plot .s{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.tri-plot .cur{stroke:var(--tri-ink);stroke-width:1;stroke-dasharray:3 3}
.tri-plot .hair{stroke:var(--tri-ink-3);stroke-width:1}
.tri-plot .hit{fill:transparent}
.tri-plot .band{opacity:1}
.tri-sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px;border:1px solid #0000001f}
.tri-legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.84rem;color:var(--tri-ink-2);margin:4px 0}
.tri-legend i{display:inline-block;width:16px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}
.tri-tip{position:absolute;display:none;pointer-events:none;background:#fff;border:1px solid #d6d5d1;box-shadow:0 2px 8px #0000001a;padding:6px 9px;font-size:.82rem;line-height:1.45;color:var(--tri-ink);z-index:3;white-space:nowrap}
.tri-now{font-size:.95rem;color:var(--tri-ink);margin:8px 0 4px;min-height:1.5em}
.tri-what{font-size:.9rem;color:var(--tri-ink-2);margin:4px 0 8px}
.tri-tooltip{position:absolute;display:none;pointer-events:none;max-width:300px;background:#fff;border:1px solid #d6d5d1;border-left:4px solid var(--tri-tt,#8a8986);box-shadow:0 4px 14px #0000001f;padding:8px 10px;font-size:.84rem;line-height:1.45;color:var(--tri-ink);z-index:5}
.tri-tooltip b{display:block;margin-bottom:2px}
.tri-iso{position:relative}
@media (max-width:560px){.tri-iso .iso-plate{padding-bottom:84px}.tri-iso .iso-plate-corner[data-corner="readout"]{left:0;white-space:normal;text-align:right;line-height:1.4}.tri-iso .iso-plate-corner[data-corner="hint"]{bottom:36px;white-space:normal;max-width:calc(100% - 8px)}.tri-view .tri-angle{display:none}}
@media (prefers-reduced-motion:reduce){.tri-iso .iso-stage [data-n]:hover{filter:none}}
`;
  return s;
}

// Bundle the figure geometry for the page (esbuild, IIFE): window.TRI[id] = { view, body, info, view0 }.
export function bundle(names) {
  const entry = `${HERE}out/_entry.mjs`;
  writeFileSync(entry, names.map((n, i) => `import { FIG as F${i} } from "../fig_${n}.mjs";`).join("\n")
    + `\nwindow.TRI = {${names.map((_, i) => `[F${i}.id]: { view: F${i}.view, body: F${i}.body, info: F${i}.info, view0: F${i}.view0 }`).join(", ")}};\n`);
  return execFileSync(ESBUILD, [entry, "--bundle", "--format=iife", "--minify", "--platform=browser", "--log-level=warning"], { encoding: "utf8", maxBuffer: 64 << 20 });
}

export function orders(names, mods) {
  const out = {};
  for (const m of mods) {
    const f = `${HERE}orders/${m.FIG.id}.json`;
    if (!existsSync(f)) throw new Error(`missing ${f}: run node orders.mjs <name>`);
    out[m.FIG.id] = JSON.parse(readFileSync(f, "utf8"));
  }
  return out;
}

// View manager and part tooltips, shared by every figure (module script after the figures' own code).
export const VIEWER = `
(() => {
  const AZ = Array.from({ length: 12 }, (_, i) => i * 30), EL = [15, 30, 45, 60];
  const near = (list, v, wrap) => list.reduce((b, x) => { const d = wrap ? Math.abs(((v - x + 540) % 360) - 180) : Math.abs(v - x); return d < b.d ? { x, d } : b; }, { x: list[0], d: 1e9 }).x;
  for (const [id, fig] of Object.entries(window.TRI || {})) {
    const ROOT = document.getElementById(id); if (!ROOT) continue;
    const stage = ROOT.querySelector(".iso-stage"), svg = stage.querySelector("svg");
    const angle = ROOT.querySelector(".tri-angle"), tip = ROOT.querySelector(".tri-tooltip");
    const ORD = (window.TRI_ORDERS || {})[id] || {};
    let az = fig.view0[0], el = fig.view0[1], want = null, raf = 0, dirty = false;
    const label = () => { if (angle) angle.textContent = "view " + Math.round(((az % 360) + 360) % 360) + "° · " + Math.round(el) + "° up"; };
    const render = () => {
      const a = ((az % 360) + 360) % 360;
      const P = fig.view(a, el);
      const order = ORD[near(AZ, a, true) + "," + near(EL, el, false)] || null;
      svg.innerHTML = fig.body(P, order);
      if (ROOT.__setView) ROOT.__setView(P);
      label();
    };
    const tick = () => {
      raf = 0;
      if (want) {
        const da = ((want[0] - az + 540) % 360) - 180, de = want[1] - el;
        const f = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.22;
        az += da * f; el += de * f;
        if (Math.abs(da) < 0.5 && Math.abs(de) < 0.5) { az = want[0]; el = want[1]; want = null; }
        dirty = true;
      }
      if (dirty) { dirty = false; render(); }
      if (want) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    label();
    // Drag to orbit: horizontal turns, vertical tilts.
    let drag = null;
    stage.addEventListener("pointerdown", (e) => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, az, el, moved: false }; stage.dataset.dragged = ""; });
    stage.addEventListener("pointermove", (e) => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; stage.dataset.dragged = "1"; stage.classList.add("dragging"); try { stage.setPointerCapture(e.pointerId); } catch (_) {} if (tip) tip.style.display = "none"; }
        if (drag.moved) { want = null; az = drag.az - dx * 0.45; el = Math.max(10, Math.min(70, drag.el + dy * 0.3)); dirty = true; kick(); }
        return;
      }
      if (!tip) return;
      const n = e.target.closest && e.target.closest("[data-n]");
      const info = n && fig.info && Object.entries(fig.info).filter(([p]) => n.dataset.n === p || n.dataset.n.startsWith(p + ".") || n.dataset.n.startsWith(p)).sort((a, b) => b[0].length - a[0].length)[0];
      if (!info) { tip.style.display = "none"; return; }
      const [title, text, role] = info[1];
      tip.innerHTML = "<b>" + title + "</b>" + text;
      tip.style.setProperty("--tri-tt", role ? "var(--role-" + role + ")" : "#8a8986");
      tip.style.display = "block";
      const rb = ROOT.getBoundingClientRect();
      tip.style.left = Math.min(rb.width - tip.offsetWidth - 6, Math.max(6, e.clientX - rb.left + 14)) + "px";
      tip.style.top = (e.clientY - rb.top + 16) + "px";
    });
    const end = () => { if (drag && drag.moved) { stage.classList.remove("dragging"); } drag = null; };
    stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
    stage.addEventListener("pointerleave", () => { if (tip) tip.style.display = "none"; });
    // Buttons: 30° turns, 15° tilts, reset.
    ROOT.querySelectorAll(".tri-view button").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.v, base = want || [az, el];
      if (v === "left") want = [base[0] + 30, base[1]];
      if (v === "right") want = [base[0] - 30, base[1]];
      if (v === "up") want = [base[0], Math.min(70, base[1] + 15)];
      if (v === "down") want = [base[0], Math.max(10, base[1] - 15)];
      if (v === "reset") want = [fig.view0[0], fig.view0[1]];
      kick();
    }));
  }
})();
`;

export function scriptsFor(mods, names) {
  const builds = mods.map((m) => m.FIG.build());
  const bundleJs = bundle(names);
  const ord = orders(names, mods);
  const head = `<script>${bundleJs.replace(/<\/(script)/gi, "<\\/$1")}\nwindow.TRI_ORDERS=${JSON.stringify(ord)};</script>`;
  const live = builds.map((b) => b.script).join("") + VIEWER;
  const body = `<script type="module">${live.replace(/<\/(script)/gi, "<\\/$1")}</script>`;
  return { builds, head, body };
}

// Put the Anatomy figures into the TRITONE guide: one kit script, one scoped live script per figure.
import { readFileSync, writeFileSync } from "node:fs";
import { k, kitScript } from "./common.mjs";

const [, , src, out, ...names] = process.argv;
let html = readFileSync(src, "utf8");
const mods = await Promise.all(names.map((n) => import(`./fig_${n}.mjs`)));

const CSS = `
${k.ISO_CSS}
.tri-iso{max-width:780px;margin:34px auto}
.tri-iso>h3.figure-title{margin:0 0 12px}
.tri-iso figure.iso-figure{margin:0;padding:0;border:0}
.tri-iso .iso-legend{max-width:none;margin-top:12px}
.tri-iso .iso-stage{outline-offset:6px;touch-action:pan-y}
.tri-iso .iso-stage:focus-visible{outline:1px solid var(--anatomy-muted)}
@media (max-width:560px){.tri-iso .iso-plate{padding-bottom:84px}.tri-iso .iso-plate-corner[data-corner="readout"]{left:0;white-space:normal;text-align:right;line-height:1.4}.tri-iso .iso-plate-corner[data-corner="hint"]{bottom:36px}}
`;

let scripts = "";
for (const m of mods) {
  const { plate, script } = m.build();
  const id = m.ID;
  const re = new RegExp(`<figure id="${id}">([\\s\\S]*?)</figure>`);
  const found = html.match(re);
  if (!found) throw new Error(`figure ${id} not found`);
  const title = (found[1].match(/<h3 class="figure-title">([\s\S]*?)<\/h3>/) || [])[1] || "";
  const wrapped = `<div class="iso tri-iso" data-theme="light" id="${id}"><h3 class="figure-title">${title}</h3>${plate}</div>`;
  if (m.KEEP_ORIGINAL) {
    // Keep the original (a data plot) below the machine, under a new id.
    const kept = found[0].replace(`<figure id="${id}">`, `<figure id="${id}-plot">`).replace(/<h3 class="figure-title">[\s\S]*?<\/h3>/, `<h3 class="figure-title">${m.KEEP_ORIGINAL}</h3>`);
    html = html.replace(found[0], () => wrapped + kept);
  } else {
    html = html.replace(found[0], () => wrapped);
  }
  scripts += script;
}
html = html.replace("</style>", () => CSS + "</style>");
const NOTE = "The OpenPlanter adapter could not run in this pass; its investigation method was applied manually and is labelled as such.";
if (!html.includes(NOTE)) throw new Error("status note anchor missing");
html = html.replace(NOTE, () => NOTE + " All seven figures are now interactive isometric machines built with the Anatomy skill: hover, tap or use the arrow keys, and each readout is computed from a stated model or example schedule named in its caption; band widths in Fig 7 are schematic.");
// Escape closing tags inside the script text, as the kit's own pageHtml does.
const SCRIPT = `<script type="module">${(kitScript() + scripts).replace(/<\/(script)/gi, "<\\/$1")}</script></body>`;
html = html.replace("</body>", () => SCRIPT);
writeFileSync(out, html);
console.log("wrote", out, html.length, "bytes;", names.length, "figures");

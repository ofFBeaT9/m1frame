// Put the orbitable figures into the TRITONE guide.
// node assemble.mjs <guide-in.html> <guide-out.html> instrument modalities boundary transport range clocks twin
import { readFileSync, writeFileSync } from "node:fs";
import { css, scriptsFor } from "./page.mjs";
import { build2d } from "./fig2d.mjs";

const [, , src, out, ...names] = process.argv;
let html = readFileSync(src, "utf8");
const mods = await Promise.all(names.map((n) => import(`./fig_${n}.mjs`)));
const { builds, head, body } = scriptsFor(mods, names);

mods.forEach((m, i) => {
  const id = m.FIG.id;
  const re = new RegExp(`<figure id="${id}">([\\s\\S]*?)</figure>`);
  const found = html.match(re);
  if (!found) throw new Error(`figure ${id} not found`);
  const title = (found[1].match(/<h3 class="figure-title">([\s\S]*?)<\/h3>/) || [])[1] || "";
  const wrapped = `<div class="iso tri-iso" data-theme="light" id="${id}"><h3 class="figure-title">${title}</h3>${builds[i].plate}</div>`;
  if (m.KEEP_ORIGINAL) {
    const kept = found[0].replace(`<figure id="${id}">`, `<figure id="${id}-plot">`).replace(/<h3 class="figure-title">[\s\S]*?<\/h3>/, `<h3 class="figure-title">${m.KEEP_ORIGINAL}</h3>`);
    html = html.replace(found[0], () => wrapped + kept);
  } else html = html.replace(found[0], () => wrapped);
});

// 2-D figures: fill the placeholders written by the text pass.
const D = build2d();
for (const [name, f] of Object.entries(D.figs)) {
  const tag = `<!--FIG2D:${name}-->`;
  if (!html.includes(tag)) throw new Error(`placeholder ${tag} missing`);
  html = html.replace(tag, () => f.html);
}
if (/<!--FIG2D:/.test(html)) throw new Error("unfilled 2-D placeholder");
const i = html.indexOf("</style>");
if (i < 0 || i > html.indexOf("</head>")) throw new Error("head style not found");
html = html.slice(0, i) + css() + D.css + html.slice(i);
html = html.replace("</head>", () => head + "</head>");
const j = html.lastIndexOf("</body>");
const s2d = `<script>${D.script.replace(/<\/(script)/gi, "<\\/$1")}</script>`;
html = html.slice(0, j) + body + s2d + html.slice(j);
writeFileSync(out, html);
console.log("wrote", out, html.length, "bytes;", names.length, "figures");

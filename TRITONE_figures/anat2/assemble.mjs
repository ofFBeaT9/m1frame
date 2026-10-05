// Put the orbitable figures into the TRITONE guide.
// node assemble.mjs <guide-in.html> <guide-out.html> instrument modalities boundary transport range clocks twin
import { readFileSync, writeFileSync } from "node:fs";
import { css, scriptsFor } from "./page.mjs";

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

const i = html.indexOf("</style>");
if (i < 0 || i > html.indexOf("</head>")) throw new Error("head style not found");
html = html.slice(0, i) + css() + html.slice(i);
html = html.replace("</head>", () => head + "</head>");
const j = html.lastIndexOf("</body>");
html = html.slice(0, j) + body + html.slice(j);
writeFileSync(out, html);
console.log("wrote", out, html.length, "bytes;", names.length, "figures");

// Build a standalone test page for one or more figures: node standalone.mjs out/test.html range transport
import { writeFileSync } from "node:fs";
import { css, scriptsFor } from "./page.mjs";

const [, , out, ...names] = process.argv;
const mods = await Promise.all(names.map((n) => import(`./fig_${n}.mjs`)));
const { builds, head, body } = scriptsFor(mods, names);
const figs = mods.map((m, i) => `<div class="iso tri-iso" data-theme="light" id="${m.FIG.id}"><h3 class="figure-title">${m.FIG.id}</h3>${builds[i].plate}</div>`).join("");
writeFileSync(out, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>figures</title><style>body{margin:0;background:#fff;font:16px/1.6 system-ui,sans-serif;color:#1b1b1d}main{max-width:820px;margin:20px auto;padding:0 16px}${css()}</style>${head}</head><body><main>${figs}</main>${body}</body></html>`);
console.log("wrote", out);

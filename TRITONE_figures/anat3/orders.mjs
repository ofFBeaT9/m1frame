// Precompute the measured painter's order for every viewpoint on the grid (Node only).
import { writeFileSync } from "node:fs";
export const AZ = Array.from({ length: 12 }, (_, i) => i * 30);
export const EL = [15, 30, 45, 60];
const name = process.argv[2];
const { FIG } = await import(`./fig_${name}.mjs`);
const out = {};
let problems = 0;
for (const el of EL) for (const az of AZ) {
  out[`${az},${el}`] = FIG.orderAt(az, el);
}
writeFileSync(new URL(`./orders/${FIG.id}.json`, import.meta.url), JSON.stringify(out));
console.log(FIG.id, Object.keys(out).length, "views");

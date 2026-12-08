// Builds a hex-packed dot grid of the African continent from Natural Earth (world-atlas 50m).
// Output: src/data/africa.json  { step, lon0, lat0, cols, rows, pts: base64(Uint8 pairs i,j) }
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoContains } from "d3-geo";

const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/countries-50m.json", import.meta.url)));
const ids = new Set("012 024 204 072 854 108 120 132 140 148 174 178 180 262 818 226 232 748 231 266 270 288 324 624 384 404 426 430 434 450 454 466 478 480 504 508 516 562 566 646 678 686 690 694 706 710 728 729 834 768 788 800 732 894 716".split(" "));
const names = new Set(["Somaliland", "W. Sahara"]);
const all = feature(topo, topo.objects.countries).features;
const africa = all.filter((f) => ids.has(String(f.id).padStart(3, "0")) || names.has(f.properties.name));
console.log("countries:", africa.length);

const step = 0.62, lon0 = -18.5, lat0 = -35.5, lon1 = 52.5, lat1 = 38;
const cols = Math.ceil((lon1 - lon0) / step), rows = Math.ceil((lat1 - lat0) / step);
const bytes = [];
for (let j = 0; j < rows; j++) {
  for (let i = 0; i < cols; i++) {
    const lon = lon0 + (i + (j % 2) * 0.5) * step, lat = lat0 + j * step;
    if (africa.some((f) => geoContains(f, [lon, lat]))) bytes.push(i, j);
  }
}
writeFileSync(new URL("../src/data/africa.json", import.meta.url),
  JSON.stringify({ step, lon0, lat0, cols, rows, pts: Buffer.from(bytes).toString("base64") }));
console.log("points:", bytes.length / 2, "cols", cols, "rows", rows);

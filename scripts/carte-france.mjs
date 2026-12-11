// Génère src/lib/carte-france.json : le tracé SVG de chaque département de
// France métropolitaine, pour la carte de la zone d'intervention des fiches.
//
// Source : contours simplifiés de france-geojson (IGN Admin Express COG,
// Licence Ouverte), simplifiés encore avec mapshaper :
//
//   curl -LO https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson
//   npx mapshaper departements-version-simplifiee.geojson -simplify 8% keep-shapes \
//     -o format=geojson precision=0.001 departements.geojson
//   node scripts/carte-france.mjs departements.geojson
//
// Node 22.18 ou plus (il charge projection.ts directement).

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { lambert } from "../src/lib/projection.ts";

const LARGEUR = 1000;
const MARGE = 12;

const source = process.argv[2];
if (!source) {
  console.error("Usage : node scripts/carte-france.mjs <departements.geojson>");
  process.exit(1);
}

const geojson = JSON.parse(readFileSync(source, "utf8"));
const features = geojson.features.filter((f) => /^(\d{2}|2[AB])$/.test(f.properties.code));

const anneaux = (geometry) =>
  geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();

// Emprise projetée de la métropole.
let minX = Infinity;
let maxX = -Infinity;
let minY = Infinity;
let maxY = -Infinity;
for (const f of features) {
  for (const anneau of anneaux(f.geometry)) {
    for (const [lng, lat] of anneau) {
      const [x, y] = lambert(lng, lat);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
}

const k = (LARGEUR - 2 * MARGE) / (maxX - minX);
const cadre = { x0: minX - MARGE / k, y0: maxY + MARGE / k, k };
const hauteur = Math.ceil((maxY - minY) * k + 2 * MARGE);

const tracer = (anneau) => {
  const points = [];
  for (const [lng, lat] of anneau) {
    const [x, y] = lambert(lng, lat);
    const p = [Math.round((x - cadre.x0) * k), Math.round((cadre.y0 - y) * k)];
    const last = points[points.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) points.push(p);
  }
  if (points.length < 3) return "";
  return "M" + points.map((p) => p.join(" ")).join("L") + "Z";
};

const departements = {};
for (const f of features.sort((a, b) => a.properties.code.localeCompare(b.properties.code))) {
  departements[f.properties.code] = anneaux(f.geometry).map(tracer).join("");
}

const out = path.join(import.meta.dirname, "..", "src", "lib", "carte-france.json");
writeFileSync(
  out,
  JSON.stringify({
    source: "IGN Admin Express COG 2018 (Licence Ouverte), via france-geojson",
    largeur: LARGEUR,
    hauteur,
    cadre,
    departements,
  }) + "\n",
);
console.log(`${Object.keys(departements).length} départements, ${LARGEUR}×${hauteur} → ${out}`);

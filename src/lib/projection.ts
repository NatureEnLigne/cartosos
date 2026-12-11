/**
 * Projection conique conforme de Lambert, aux paramètres de Lambert-93 (la
 * projection officielle de la France métropolitaine) mais sur une sphère :
 * à l'échelle d'une vignette, l'écart avec l'ellipsoïde est invisible.
 *
 * Utilisée par scripts/carte-france.mjs pour tracer les départements et par
 * la fiche pour placer le point de la structure : ce fichier ne doit rien
 * importer, le script le charge directement avec Node.
 */

const RAD = Math.PI / 180;
const PHI1 = 44 * RAD;
const PHI2 = 49 * RAD;
const PHI0 = 46.5 * RAD;
const LAMBDA0 = 3 * RAD;

const t = (phi: number) => Math.tan(Math.PI / 4 + phi / 2);
const N = Math.log(Math.cos(PHI1) / Math.cos(PHI2)) / Math.log(t(PHI2) / t(PHI1));
const F = (Math.cos(PHI1) * Math.pow(t(PHI1), N)) / N;
const RHO0 = F / Math.pow(t(PHI0), N);

/** Coordonnées projetées (unité arbitraire, y vers le nord). */
export function lambert(lng: number, lat: number): [number, number] {
  const rho = F / Math.pow(t(lat * RAD), N);
  const theta = N * (lng * RAD - LAMBDA0);
  return [rho * Math.sin(theta), RHO0 - rho * Math.cos(theta)];
}

/** Passage des coordonnées projetées au repère de l'image (y vers le bas). */
export type Cadre = { x0: number; y0: number; k: number };

export function versImage(lng: number, lat: number, { x0, y0, k }: Cadre): [number, number] {
  const [x, y] = lambert(lng, lat);
  return [(x - x0) * k, (y0 - y) * k];
}

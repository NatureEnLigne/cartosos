import "server-only";

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import {
  ParcoursSchema,
  type Parcours,
  type ParcoursDerived,
  type Statut,
} from "@/types/parcours";

const CONTENT_DIR = path.join(process.cwd(), "content", "parcours");

export function deriveStatut(
  anneeScolaire: string | undefined,
  override: Statut | undefined,
  now: Date = new Date(),
): Statut {
  if (override) return override;
  if (!anneeScolaire) return "en-cours";
  const match = anneeScolaire.match(/^(\d{4})-(\d{4})$/);
  if (!match) return "en-cours";
  const yearEnd = Number(match[2]);
  const finAnnee = new Date(Date.UTC(yearEnd, 5, 30, 23, 59, 59));
  return now > finAnnee ? "termine" : "en-cours";
}

function deriveEffectif(niveaux: Parcours["niveaux"]): number {
  return niveaux.reduce((sum, n) => sum + n.effectif, 0);
}

function enrich(p: Parcours, now: Date): ParcoursDerived {
  return {
    ...p,
    effectifTotal: deriveEffectif(p.niveaux),
    statut: deriveStatut(p.anneeScolaire, p.statutOverride, now),
  };
}

export function loadAllParcours(now: Date = new Date()): ParcoursDerived[] {
  let files: string[];
  try {
    files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  const valid: Parcours[] = [];
  for (const file of files) {
    const raw = readFileSync(path.join(CONTENT_DIR, file), "utf8");
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch (err) {
      console.warn(`[parcours] JSON invalide dans ${file} — fichier ignoré`, err);
      continue;
    }
    const result = ParcoursSchema.safeParse(json);
    if (!result.success) {
      const issues = result.error.issues
        .map((i) => `  • ${i.path.join(".") || "(racine)"} : ${i.message}`)
        .join("\n");
      console.warn(
        `[parcours] ${file} ignoré (validation Zod échouée) :\n${issues}`,
      );
      continue;
    }
    valid.push(result.data);
  }
  return valid.map((p) => enrich(p, now));
}

export function loadParcoursBySlug(
  slug: string,
  now: Date = new Date(),
): ParcoursDerived | null {
  const all = loadAllParcours(now);
  return all.find((p) => p.slug === slug) ?? null;
}

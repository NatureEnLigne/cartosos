import "server-only";

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { zoneDepartements, zoneRegions } from "@/lib/zone";
import { StructureSchema, type Structure } from "@/types/structure";

const DIR = path.join(process.cwd(), "content", "structures");

/**
 * Lit et valide une structure. Un fichier invalide est signalé dans les logs
 * du build puis ignoré : une saisie ratée dans l'admin ne doit pas faire
 * tomber toute la carte.
 */
function readStructure(file: string): Structure | null {
  const rel = path.join("structures", file);
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(path.join(DIR, file), "utf8"));
  } catch (err) {
    console.warn(`[contenu] JSON illisible dans ${rel}, fichier ignoré`, err);
    return null;
  }
  const result = StructureSchema.safeParse(json);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join(".") || "(racine)"} : ${i.message}`)
      .join("\n");
    console.warn(`[contenu] ${rel} ignoré (données invalides) :\n${issues}`);
    return null;
  }
  const data = result.data;
  return {
    ...data,
    slug: file.replace(/\.json$/, ""),
    zoneDepartements: zoneDepartements(data),
    zoneRegions: zoneRegions(data),
  };
}

export function loadStructures(): Structure[] {
  let files: string[];
  try {
    files = readdirSync(DIR).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  return files
    .flatMap((f) => readStructure(f) ?? [])
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

export function loadStructureBySlug(slug: string): Structure | null {
  return loadStructures().find((s) => s.slug === slug) ?? null;
}

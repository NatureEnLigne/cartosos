import "server-only";

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import type { z } from "zod";

import {
  EvenementSchema,
  ReglagesTypesSchema,
  StructureSchema,
  type EvenementCarte,
  type Organisateur,
  type Structure,
  type TypeEvenement,
} from "@/types/evenement";

const CONTENT_DIR = path.join(process.cwd(), "content");

/**
 * Lit et valide un fichier JSON. Un fichier invalide est signalé dans les
 * logs du build puis ignoré : une saisie ratée dans l'admin ne doit pas
 * faire tomber toute la carte.
 */
function readJson<S extends z.ZodType>(file: string, schema: S): z.infer<S> | null {
  const rel = path.relative(CONTENT_DIR, file);
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    console.warn(`[contenu] JSON illisible dans ${rel}, fichier ignoré`, err);
    return null;
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join(".") || "(racine)"} : ${i.message}`)
      .join("\n");
    console.warn(`[contenu] ${rel} ignoré (données invalides) :\n${issues}`);
    return null;
  }
  return result.data;
}

/** Fichiers d'un dossier de collection ; le nom de fichier sert d'identifiant. */
function readFolder<S extends z.ZodType>(dir: string, schema: S) {
  let files: string[];
  try {
    files = readdirSync(path.join(CONTENT_DIR, dir)).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  return files.sort().flatMap((f) => {
    const data = readJson(path.join(CONTENT_DIR, dir, f), schema);
    return data ? [{ slug: f.replace(/\.json$/, ""), data }] : [];
  });
}

export function loadTypes(): TypeEvenement[] {
  const data = readJson(
    path.join(CONTENT_DIR, "reglages", "types-evenements.json"),
    ReglagesTypesSchema,
  );
  return data?.types ?? [];
}

export function loadStructures(): Structure[] {
  return readFolder("structures", StructureSchema)
    .map(({ slug, data }) => ({ ...data, slug }))
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

function toOrganisateur(s: Structure): Organisateur {
  return {
    slug: s.slug,
    nom: s.nom,
    categorie: s.categorie,
    logo: s.logo,
    zoneIntervention: s.zoneIntervention,
    email: s.email,
    contacts: s.contacts,
    pageContact: s.pageContact,
    telephone: s.telephone,
    siteWeb: s.siteWeb,
  };
}

export function loadEvenements(): EvenementCarte[] {
  const structures = new Map(loadStructures().map((s) => [s.slug, s]));
  return readFolder("evenements", EvenementSchema)
    .map(({ slug, data }) => {
      const s = data.structure ? structures.get(data.structure) : undefined;
      if (data.structure && !s) {
        console.warn(`[contenu] ${slug} : structure « ${data.structure} » introuvable`);
      }
      return { ...data, slug, organisateur: s ? toOrganisateur(s) : undefined };
    })
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));
}

export function loadEvenementBySlug(slug: string): EvenementCarte | null {
  return loadEvenements().find((e) => e.slug === slug) ?? null;
}

import { z } from "zod";

import { CODES_DEPARTEMENTS } from "@/lib/departements";

/**
 * Valeurs fermées du modèle. Leurs libellés sont dans src/lib/labels.ts et
 * les mêmes listes figurent dans public/admin/config.yml : un test vérifie
 * l'accord des trois.
 */
export const CATEGORIES = ["contact-sos", "centre-de-soins"] as const;

export const ESPECES = ["serpent", "tortue", "grenouille-crapaud", "autre"] as const;

/** Les 13 régions métropolitaines puis les 5 régions d'outre-mer. */
export const REGIONS = [
  "auvergne-rhone-alpes",
  "bourgogne-franche-comte",
  "bretagne",
  "centre-val-de-loire",
  "corse",
  "grand-est",
  "hauts-de-france",
  "ile-de-france",
  "normandie",
  "nouvelle-aquitaine",
  "occitanie",
  "pays-de-la-loire",
  "provence-alpes-cote-d-azur",
  "guadeloupe",
  "martinique",
  "guyane",
  "la-reunion",
  "mayotte",
] as const;

/** Decap écrit "" (ou null) pour un champ facultatif laissé vide. */
const blankToUndefined = (v: unknown) =>
  v === "" || v === null ? undefined : v;

const optionalText = z.preprocess(blankToUndefined, z.string().trim().min(1).optional());
const optionalUrl = z.preprocess(blankToUndefined, z.url().optional());
const optionalEmail = z.preprocess(blankToUndefined, z.email().optional());

/** Liste à choix multiples : vide ou absente = [], doublons retirés. */
const choixMultiples = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess(
    blankToUndefined,
    z
      .array(z.enum(values))
      .default([])
      .transform((arr) => Array.from(new Set(arr))),
  );

const ContactSchema = z.object({
  territoire: z.string().trim().min(1),
  email: z.email(),
});

// ---------------------------------------------------------------------------
// Structures (content/structures/*.json) : le nom de fichier sert d'identifiant
// ---------------------------------------------------------------------------

export const StructureSchema = z.object({
  nom: z.string().trim().min(1),
  categorie: z.enum(CATEGORIES),
  logo: optionalText,
  presentation: optionalText,
  especes: choixMultiples(ESPECES),
  zoneIntervention: optionalText,
  /** Zone d'intervention : régions couvertes entièrement… */
  regions: choixMultiples(REGIONS),
  /** …et départements choisis un à un, quand la zone ne couvre pas une région entière. */
  departements: choixMultiples(CODES_DEPARTEMENTS),
  adresse: optionalText,
  codePostal: optionalText,
  commune: z.string().trim().min(1),
  lat: z.number().gte(-90).lte(90),
  lng: z.number().gte(-180).lte(180),
  email: optionalEmail,
  contacts: z.preprocess(blankToUndefined, z.array(ContactSchema).default([])),
  pageContact: optionalUrl,
  telephone: optionalText,
  siteWeb: optionalUrl,
});

export type Categorie = (typeof CATEGORIES)[number];
export type Espece = (typeof ESPECES)[number];
export type Region = (typeof REGIONS)[number];
export type Structure = z.infer<typeof StructureSchema> & {
  slug: string;
  /** Tous les départements de la zone d'intervention (cf. src/lib/zone.ts). */
  zoneDepartements: string[];
  /** Régions touchées par la zone : filtre « Région » et fiche. */
  zoneRegions: Region[];
};

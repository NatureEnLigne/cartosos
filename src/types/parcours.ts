import { z } from "zod";

export const THEMATIQUES = ["faune", "flore", "fonge"] as const;

export const MILIEUX = [
  "bocage",
  "bois-foret",
  "cours-d-eau",
  "dunes",
  "estuaires",
  "falaises-cotes-rocheuses",
  "grandes-cultures",
  "landes",
  "marais",
  "mer",
  "milieu-urbain",
  "pelouses-calcicoles",
  "prairies",
  "rochers-eboulis-cavites",
  "terrils",
  "tourbieres",
  "vallees-alluviales",
] as const;

export const SUPPORTS_PRESETS = [
  "bande-dessinee",
  "conte",
  "cyanotype",
  "dessin",
  "herbier",
  "litterature-poesie",
  "musique",
  "peinture-aquarelle",
  "photographie",
  "podcast",
  "sculpture",
  "tataki-zome",
  "video",
] as const;

export const CADRES = ["scolaire", "hors-scolaire"] as const;

export const STATUTS = ["en-cours", "termine"] as const;

const SupportSchema = z.union([
  z.enum(SUPPORTS_PRESETS),
  z.object({
    type: z.literal("autre"),
    libelle: z.string().min(1),
  }),
]);

const NiveauSchema = z.object({
  libelle: z.string().min(1),
  effectif: z.number().int().nonnegative(),
});

const StructureSchema = z.object({
  nom: z.string().min(1).optional(),
  url: z.url().optional(),
});

const EtablissementSchema = z.object({
  nom: z.string().min(1),
  adresse: z.string().min(1),
  commune: z.string().min(1),
  departement: z.string().regex(/^\d{2,3}$/, "Code département (ex: 02, 59, 80)"),
  lat: z.number().gte(-90).lte(90),
  lng: z.number().gte(-180).lte(180),
  siteWeb: z.url().optional(),
});

const IllustrationSchema = z.object({
  url: z.url(),
  alt: z.string().optional().default(""),
  credit: z.string().optional(),
});

const LiensSchema = z.object({
  production: z.url().optional(),
  articleActu: z.url().optional(),
  siteEcole: z.url().optional(),
});

export const ParcoursSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Slug en kebab-case (ex: montdidier-2025-2026)"),
  etablissement: EtablissementSchema,
  cadre: z.enum(CADRES),
  anneeScolaire: z
    .string()
    .regex(/^\d{4}-\d{4}$/, "Format YYYY-YYYY (ex: 2025-2026)")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v === "" ? undefined : v)),
  niveaux: z.array(NiveauSchema).default([]),
  thematique: z.enum(THEMATIQUES),
  sousThematique: z.string().min(1).optional(),
  milieux: z.array(z.enum(MILIEUX)).min(1),
  especeMenacee: z.boolean().optional().default(false),
  aireProtegee: z.boolean().optional().default(false),
  supports: z.array(SupportSchema).min(1),
  structureEEDD: StructureSchema.optional(),
  structureCulturelle: StructureSchema.optional(),
  statutOverride: z.enum(STATUTS).optional(),
  description: z.string().min(1),
  illustration: IllustrationSchema,
  liens: LiensSchema.optional(),
});

export type Parcours = z.infer<typeof ParcoursSchema>;
export type Thematique = (typeof THEMATIQUES)[number];
export type Milieu = (typeof MILIEUX)[number];
export type Cadre = (typeof CADRES)[number];
export type Statut = (typeof STATUTS)[number];
export type Support = z.infer<typeof SupportSchema>;
export type Niveau = z.infer<typeof NiveauSchema>;
export type Structure = z.infer<typeof StructureSchema>;

export type ParcoursDerived = Parcours & {
  effectifTotal: number;
  statut: Statut;
};

import { z } from "zod";

/**
 * Couleurs proposées dans l'admin pour les types d'événements. Les quatre
 * premières sont la charte SHF ; les trois suivantes complètent la palette
 * quand il y a plus de quatre types. Toute modification doit être reportée
 * dans public/admin/config.yml (un test vérifie l'accord des deux).
 */
export const PALETTE = [
  { value: "#5B8727", label: "Vert SHF" },
  { value: "#1F6B3E", label: "Vert forêt" },
  { value: "#943F2B", label: "Brique" },
  { value: "#7F2548", label: "Bordeaux" },
  { value: "#B07A1F", label: "Ocre" },
  { value: "#2E6F8E", label: "Bleu canard" },
  { value: "#6B7280", label: "Gris" },
] as const;

export const CATEGORIES_STRUCTURE = ["association", "centre-de-soins"] as const;

export const STATUTS = ["a-venir", "en-cours", "passe"] as const;

/** Decap écrit "" (ou null) pour un champ facultatif laissé vide. */
const blankToUndefined = (v: unknown) =>
  v === "" || v === null ? undefined : v;

const optionalText = z.preprocess(blankToUndefined, z.string().trim().min(1).optional());
const optionalUrl = z.preprocess(blankToUndefined, z.url().optional());
const optionalEmail = z.preprocess(blankToUndefined, z.email().optional());

const DateIso = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date au format AAAA-MM-JJ");

const Departement = z
  .string()
  .trim()
  .regex(/^(\d{2,3}|2[AaBb])$/, "Code département (ex : 07, 2A, 974)")
  .transform((v) => v.toUpperCase());

const Latitude = z.number().gte(-90).lte(90);
const Longitude = z.number().gte(-180).lte(180);

// ---------------------------------------------------------------------------
// Types d'événements (content/reglages/types-evenements.json)
// ---------------------------------------------------------------------------

export const TypeEvenementSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/, "Identifiant en minuscules et tirets (ex : sortie-nature)"),
  libelle: z.string().trim().min(1),
  couleur: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Couleur hexadécimale (#RRGGBB)"),
});

export const ReglagesTypesSchema = z.object({
  types: z.array(TypeEvenementSchema).default([]),
});

// ---------------------------------------------------------------------------
// Structures (content/structures/*.json) : le nom de fichier sert d'identifiant
// ---------------------------------------------------------------------------

const ContactSchema = z.object({
  territoire: z.string().trim().min(1),
  email: z.email(),
});

export const StructureSchema = z.object({
  nom: z.string().trim().min(1),
  categorie: z.enum(CATEGORIES_STRUCTURE),
  adresse: optionalText,
  codePostal: optionalText,
  commune: z.string().trim().min(1),
  lat: z.preprocess(blankToUndefined, Latitude.optional()),
  lng: z.preprocess(blankToUndefined, Longitude.optional()),
  zoneIntervention: optionalText,
  email: optionalEmail,
  contacts: z.preprocess(blankToUndefined, z.array(ContactSchema).default([])),
  pageContact: optionalUrl,
  telephone: optionalText,
  siteWeb: optionalUrl,
  logo: optionalText,
});

// ---------------------------------------------------------------------------
// Événements (content/evenements/*.json) : le nom de fichier sert d'identifiant
// ---------------------------------------------------------------------------

const LieuSchema = z.object({
  nom: optionalText,
  adresse: optionalText,
  codePostal: optionalText,
  commune: z.string().trim().min(1),
  departement: Departement,
  lat: Latitude,
  lng: Longitude,
});

const IllustrationSchema = z.object({
  image: z.string().trim().min(1),
  alt: optionalText,
  credit: optionalText,
});

/** Un objet « Illustration » sans image (laissé vide dans l'admin) = pas d'illustration. */
const optionalIllustration = z.preprocess((v) => {
  if (v == null) return undefined;
  if (typeof v === "object" && !(v as { image?: unknown }).image) return undefined;
  return v;
}, IllustrationSchema.optional());

export const EvenementSchema = z
  .object({
    titre: z.string().trim().min(1),
    type: z.string().trim().min(1),
    dateDebut: DateIso,
    dateFin: z.preprocess(blankToUndefined, DateIso.optional()),
    horaires: optionalText,
    lieu: LieuSchema,
    structure: optionalText,
    description: z.string().trim().min(1),
    illustration: optionalIllustration,
    lienInscription: optionalUrl,
    lienInfos: optionalUrl,
  })
  .refine((e) => !e.dateFin || e.dateFin >= e.dateDebut, {
    message: "La date de fin précède la date de début",
    path: ["dateFin"],
  });

export type TypeEvenement = z.infer<typeof TypeEvenementSchema>;
export type Structure = z.infer<typeof StructureSchema> & { slug: string };
export type CategorieStructure = (typeof CATEGORIES_STRUCTURE)[number];
export type Evenement = z.infer<typeof EvenementSchema>;
export type Statut = (typeof STATUTS)[number];

/** Ce que la carte et la fiche affichent de la structure organisatrice. */
export type Organisateur = Pick<
  Structure,
  | "slug"
  | "nom"
  | "categorie"
  | "logo"
  | "zoneIntervention"
  | "email"
  | "contacts"
  | "pageContact"
  | "telephone"
  | "siteWeb"
>;

/** Un événement prêt pour la carte : identifiant + organisateur résolu. */
export type EvenementCarte = Evenement & {
  slug: string;
  organisateur?: Organisateur;
};

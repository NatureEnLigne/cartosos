import type { Categorie, Espece, Region } from "@/types/structure";

export const CATEGORIE_LABELS: Record<Categorie, string> = {
  "contact-sos": "Contact SOS",
  "centre-de-soins": "Centre de soins de la faune sauvage",
};

/**
 * Couleur des points sur la carte, reprise de la charte du site SOS : vert
 * principal pour les contacts SOS, bleu pour les centres de soins.
 */
export const CATEGORIE_COULEURS: Record<Categorie, string> = {
  "contact-sos": "#708957",
  "centre-de-soins": "#2D549B",
};

export const ESPECE_LABELS: Record<Espece, string> = {
  serpent: "Serpent",
  tortue: "Tortue",
  "grenouille-crapaud": "Grenouille / crapaud",
  autre: "Autre amphibien ou reptile",
};

export const REGION_LABELS: Record<Region, string> = {
  "auvergne-rhone-alpes": "Auvergne-Rhône-Alpes",
  "bourgogne-franche-comte": "Bourgogne-Franche-Comté",
  bretagne: "Bretagne",
  "centre-val-de-loire": "Centre-Val de Loire",
  corse: "Corse",
  "grand-est": "Grand Est",
  "hauts-de-france": "Hauts-de-France",
  "ile-de-france": "Île-de-France",
  normandie: "Normandie",
  "nouvelle-aquitaine": "Nouvelle-Aquitaine",
  occitanie: "Occitanie",
  "pays-de-la-loire": "Pays de la Loire",
  "provence-alpes-cote-d-azur": "Provence-Alpes-Côte d'Azur",
  guadeloupe: "Guadeloupe",
  martinique: "Martinique",
  guyane: "Guyane",
  "la-reunion": "La Réunion",
  mayotte: "Mayotte",
};

export function pluriel(n: number, singulier: string, plurielForme = `${singulier}s`) {
  return n > 1 ? plurielForme : singulier;
}

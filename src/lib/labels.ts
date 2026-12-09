import type {
  Cadre,
  Milieu,
  Statut,
  Thematique,
} from "@/types/parcours";
import type { Particularite, SupportFilterValue } from "@/lib/filters";

export const THEMATIQUE_LABELS: Record<Thematique, string> = {
  flore: "Flore",
  fonge: "Fonge",
  faune: "Faune",
};

export const CADRE_LABELS: Record<Cadre, string> = {
  scolaire: "Scolaire",
  "hors-scolaire": "Hors-scolaire",
};

export const STATUT_LABELS: Record<Statut, string> = {
  "en-cours": "En cours",
  termine: "Terminé",
};

export const MILIEU_LABELS: Record<Milieu, string> = {
  bocage: "Bocage",
  "bois-foret": "Bois ou forêt",
  "cours-d-eau": "Cours d'eau",
  dunes: "Dunes",
  estuaires: "Estuaires",
  "falaises-cotes-rocheuses": "Falaises et côtes rocheuses",
  "grandes-cultures": "Grandes cultures",
  landes: "Landes",
  marais: "Marais",
  mer: "Mer",
  "milieu-urbain": "Milieu urbain",
  "pelouses-calcicoles": "Pelouses calcicoles",
  prairies: "Prairies",
  "rochers-eboulis-cavites": "Rochers, éboulis et cavités",
  terrils: "Terrils",
  tourbieres: "Tourbières",
  "vallees-alluviales": "Vallées alluviales",
};

export const SUPPORT_LABELS: Record<SupportFilterValue, string> = {
  "bande-dessinee": "Bande dessinée",
  conte: "Conte",
  cyanotype: "Cyanotype",
  dessin: "Dessin",
  herbier: "Herbier",
  "litterature-poesie": "Littérature / Poésie",
  musique: "Musique",
  "peinture-aquarelle": "Peinture / aquarelle",
  photographie: "Photographie",
  podcast: "Podcast",
  sculpture: "Sculpture",
  "tataki-zome": "Tataki Zomé",
  video: "Vidéo",
  autre: "Autre",
};

export const PARTICULARITE_LABELS: Record<Particularite, string> = {
  "espece-menacee": "Espèce menacée",
  "aire-protegee": "Aire protégée",
};

export const DEPARTEMENT_LABELS: Record<string, string> = {
  "02": "Aisne",
  "59": "Nord",
  "60": "Oise",
  "62": "Pas-de-Calais",
  "80": "Somme",
};

export function departementLabel(code: string): string {
  return DEPARTEMENT_LABELS[code] ?? code;
}

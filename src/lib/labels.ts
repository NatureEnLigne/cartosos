import { DEPARTEMENTS } from "@/lib/departements";
import type { CategorieStructure, Statut } from "@/types/evenement";

export const STATUT_LABELS: Record<Statut, string> = {
  "a-venir": "À venir",
  "en-cours": "En cours",
  passe: "Passé",
};

export const CATEGORIE_LABELS: Record<CategorieStructure, string> = {
  association: "Association SOS",
  "centre-de-soins": "Centre de soins",
};

export function departementLabel(code: string): string {
  return DEPARTEMENTS[code] ?? code;
}

export function pluriel(n: number, singulier: string, plurielForme = `${singulier}s`) {
  return n > 1 ? plurielForme : singulier;
}

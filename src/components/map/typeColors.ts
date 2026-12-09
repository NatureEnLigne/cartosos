import type { ExpressionSpecification } from "maplibre-gl";

import type { TypeEvenement } from "@/types/evenement";

/** Couleur d'un événement dont le type a été supprimé des réglages. */
export const FALLBACK_COLOR = "#6b7280";

/**
 * Expression MapLibre qui colore chaque point selon son type. Les types et
 * leurs couleurs viennent des réglages de l'admin : l'expression est donc
 * construite à partir des données, pas écrite en dur.
 */
export function typeColorExpression(
  types: TypeEvenement[],
): ExpressionSpecification | string {
  // `match` exige au moins une paire libellé → couleur.
  if (types.length === 0) return FALLBACK_COLOR;
  const pairs = types.flatMap((t) => [t.id, t.couleur]);
  // Le typage de MapLibre ne sait pas décrire un nombre variable de paires.
  return ["match", ["get", "type"], ...pairs, FALLBACK_COLOR] as unknown as ExpressionSpecification;
}

/**
 * Adresse du style chargée par la carte. Les navigateurs gardent le style
 * en cache une heure : changer de fond sans changer cette adresse laisserait
 * l'ancien fond affiché chez qui est déjà venu. À chaque changement de fond
 * ou de traitement du style, incrémenter la version.
 */
export const STYLE_URL = "/api/style?v=liberty-fr-1";

type Layer = { id: string; layout?: Record<string, unknown>; [k: string]: unknown };
type Style = { layers: Layer[]; [k: string]: unknown };

const NOMS_ANGLAIS = new Set(["name_en", "name:en"]);

function remplacer(expr: unknown): unknown {
  if (!Array.isArray(expr)) return expr;
  if (expr.length === 2 && expr[0] === "get" && NOMS_ANGLAIS.has(expr[1] as string)) {
    return ["get", "name:fr"];
  }
  return expr.map(remplacer);
}

/**
 * Le style OpenFreeMap affiche le nom anglais d'un lieu quand il existe
 * (« Belgium », « Switzerland »). On lui substitue le nom français ; les
 * expressions retombent déjà sur le nom local (`name`) quand il manque.
 */
export function nomsEnFrancais<S extends Style>(style: S): S {
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const textField = layer.layout?.["text-field"];
      if (textField === undefined) return layer;
      return { ...layer, layout: { ...layer.layout, "text-field": remplacer(textField) } };
    }),
  };
}

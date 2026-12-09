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

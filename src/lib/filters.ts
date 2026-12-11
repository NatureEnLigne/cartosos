import { CATEGORIES, ESPECES, REGIONS, type Structure } from "@/types/structure";

export type FilterState = {
  regions: string[];
  categories: string[];
  especes: string[];
};

type Key = keyof FilterState;

const KEYS: Key[] = ["regions", "categories", "especes"];

const PARAM_KEYS = {
  regions: "region",
  categories: "type",
  especes: "animal",
} as const satisfies Record<Key, string>;

/** Seules les valeurs connues du modèle sont gardées quand on lit l'URL. */
const VALID: Record<Key, readonly string[]> = {
  regions: REGIONS,
  categories: CATEGORIES,
  especes: ESPECES,
};

export function emptyFilters(): FilterState {
  return { regions: [], categories: [], especes: [] };
}

export function isFiltersEmpty(state: FilterState): boolean {
  return KEYS.every((k) => state[k].length === 0);
}

export function countActiveFilters(state: FilterState): number {
  return KEYS.reduce((sum, k) => sum + state[k].length, 0);
}

/**
 * ET entre les facettes, OU dans une facette. Une structure dont les espèces
 * ne sont pas encore renseignées reste affichée quel que soit l'animal
 * choisi : mieux vaut la proposer que la cacher faute de saisie.
 */
export function filterStructures(items: Structure[], state: FilterState): Structure[] {
  return items.filter((s) => {
    if (state.regions.length && !s.zoneRegions.some((r) => state.regions.includes(r)))
      return false;
    if (state.categories.length && !state.categories.includes(s.categorie)) return false;
    if (
      state.especes.length &&
      s.especes.length > 0 &&
      !s.especes.some((e) => state.especes.includes(e))
    )
      return false;
    return true;
  });
}

/** Régions où intervient au moins une structure, seules proposées au filtre. */
export function regionsPresentes(items: Structure[]): string[] {
  const set = new Set(items.flatMap((s) => s.zoneRegions));
  return REGIONS.filter((r) => set.has(r));
}

function splitCsv(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseFiltersFromSearchParams(params: URLSearchParams): FilterState {
  const state = emptyFilters();
  for (const key of KEYS) {
    const values = splitCsv(params.get(PARAM_KEYS[key])).filter((v) => VALID[key].includes(v));
    state[key] = Array.from(new Set(values));
  }
  return state;
}

export function serializeFiltersToSearchParams(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of KEYS) {
    if (state[key].length > 0) params.set(PARAM_KEYS[key], state[key].join(","));
  }
  return params;
}

export const FILTER_PARAM_KEYS = PARAM_KEYS;

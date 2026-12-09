import { deriveStatut, moisCouverts } from "@/lib/dates";
import type { EvenementCarte } from "@/types/evenement";

export type FilterState = {
  types: string[];
  structures: string[];
  departements: string[];
  mois: string[];
  /** Les événements passés sont masqués tant que ce n'est pas demandé. */
  passes: boolean;
};

type ListKey = Exclude<keyof FilterState, "passes">;

const LIST_KEYS: ListKey[] = ["types", "structures", "departements", "mois"];

const PARAM_KEYS = {
  types: "type",
  structures: "structure",
  departements: "dep",
  mois: "mois",
  passes: "passes",
} as const satisfies Record<keyof FilterState, string>;

/** Les valeurs lues dans l'URL sont filtrées par forme : rien d'autre n'est gardé. */
const VALID: Record<ListKey, RegExp> = {
  types: /^[a-z0-9-]+$/,
  structures: /^[a-z0-9-]+$/,
  departements: /^(\d{2,3}|2[AB])$/,
  mois: /^\d{4}-(0[1-9]|1[0-2])$/,
};

export function emptyFilters(): FilterState {
  return { types: [], structures: [], departements: [], mois: [], passes: false };
}

export function isFiltersEmpty(state: FilterState): boolean {
  return LIST_KEYS.every((k) => state[k].length === 0) && !state.passes;
}

export function countActiveFilters(state: FilterState): number {
  return LIST_KEYS.reduce((sum, k) => sum + state[k].length, 0) + (state.passes ? 1 : 0);
}

export function statutOf(e: EvenementCarte, today: string) {
  return deriveStatut(e.dateDebut, e.dateFin, today);
}

/** Événements visibles selon le seul réglage « inclure les passés ». */
export function selonPeriode(
  items: EvenementCarte[],
  passes: boolean,
  today: string,
): EvenementCarte[] {
  return passes ? items : items.filter((e) => statutOf(e, today) !== "passe");
}

export function filterEvenements(
  items: EvenementCarte[],
  state: FilterState,
  today: string,
): EvenementCarte[] {
  return selonPeriode(items, state.passes, today).filter((e) => {
    if (state.types.length && !state.types.includes(e.type)) return false;
    if (state.structures.length && !(e.structure && state.structures.includes(e.structure)))
      return false;
    if (state.departements.length && !state.departements.includes(e.lieu.departement))
      return false;
    if (state.mois.length && !moisCouverts(e.dateDebut, e.dateFin).some((m) => state.mois.includes(m)))
      return false;
    return true;
  });
}

function uniqSorted(arr: string[]): string[] {
  return Array.from(new Set(arr)).sort((a, b) => a.localeCompare(b, "fr"));
}

export type FilterOptions = Record<ListKey, string[]>;

export function extractFilterOptions(items: EvenementCarte[]): FilterOptions {
  return {
    types: uniqSorted(items.map((e) => e.type)),
    structures: uniqSorted(items.flatMap((e) => (e.structure ? [e.structure] : []))),
    departements: uniqSorted(items.map((e) => e.lieu.departement)),
    mois: uniqSorted(items.flatMap((e) => moisCouverts(e.dateDebut, e.dateFin))),
  };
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
  for (const key of LIST_KEYS) {
    const values = splitCsv(params.get(PARAM_KEYS[key])).filter((v) => VALID[key].test(v));
    state[key] = Array.from(new Set(values));
  }
  state.passes = params.get(PARAM_KEYS.passes) === "1";
  return state;
}

export function serializeFiltersToSearchParams(state: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of LIST_KEYS) {
    if (state[key].length > 0) params.set(PARAM_KEYS[key], state[key].join(","));
  }
  if (state.passes) params.set(PARAM_KEYS.passes, "1");
  return params;
}

export const FILTER_PARAM_KEYS = PARAM_KEYS;

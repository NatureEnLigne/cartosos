import {
  CADRES,
  MILIEUX,
  STATUTS,
  SUPPORTS_PRESETS,
  THEMATIQUES,
  type Cadre,
  type Milieu,
  type ParcoursDerived,
  type Statut,
  type Support,
  type Thematique,
} from "@/types/parcours";

export type SupportFilterValue = (typeof SUPPORTS_PRESETS)[number] | "autre";

export const PARTICULARITES = ["espece-menacee", "aire-protegee"] as const;
export type Particularite = (typeof PARTICULARITES)[number];

export type FilterState = {
  annees: string[];
  thematiques: Thematique[];
  milieux: Milieu[];
  departements: string[];
  communes: string[];
  cadres: Cadre[];
  supports: SupportFilterValue[];
  statuts: Statut[];
  particularites: Particularite[];
};

const PARAM_KEYS = {
  annees: "annee",
  thematiques: "theme",
  milieux: "milieu",
  departements: "dep",
  communes: "commune",
  cadres: "cadre",
  supports: "support",
  statuts: "statut",
  particularites: "particularite",
} as const satisfies Record<keyof FilterState, string>;

const SUPPORT_FILTER_VALUES: readonly SupportFilterValue[] = [
  ...SUPPORTS_PRESETS,
  "autre",
];

export function emptyFilters(): FilterState {
  return {
    annees: [],
    thematiques: [],
    milieux: [],
    departements: [],
    communes: [],
    cadres: [],
    supports: [],
    statuts: [],
    particularites: [],
  };
}

export function isFiltersEmpty(state: FilterState): boolean {
  return (Object.keys(state) as (keyof FilterState)[]).every(
    (k) => state[k].length === 0,
  );
}

export function countActiveFilters(state: FilterState): number {
  return (Object.keys(state) as (keyof FilterState)[]).reduce(
    (sum, k) => sum + state[k].length,
    0,
  );
}

export function supportToFilterValue(s: Support): SupportFilterValue {
  return typeof s === "string" ? s : "autre";
}

function particularitesOf(p: ParcoursDerived): Particularite[] {
  const out: Particularite[] = [];
  if (p.especeMenacee) out.push("espece-menacee");
  if (p.aireProtegee) out.push("aire-protegee");
  return out;
}

export function filterParcours(
  items: ParcoursDerived[],
  state: FilterState,
): ParcoursDerived[] {
  return items.filter((p) => {
    if (state.annees.length && (!p.anneeScolaire || !state.annees.includes(p.anneeScolaire))) return false;
    if (state.thematiques.length && !state.thematiques.includes(p.thematique)) return false;
    if (state.milieux.length && !p.milieux.some((m) => state.milieux.includes(m))) return false;
    if (state.departements.length && !state.departements.includes(p.etablissement.departement)) return false;
    if (state.communes.length && !state.communes.includes(p.etablissement.commune)) return false;
    if (state.cadres.length && !state.cadres.includes(p.cadre)) return false;
    if (state.statuts.length && !state.statuts.includes(p.statut)) return false;
    if (state.supports.length) {
      const have = p.supports.map(supportToFilterValue);
      if (!have.some((s) => state.supports.includes(s))) return false;
    }
    if (state.particularites.length) {
      const have = particularitesOf(p);
      if (!have.some((x) => state.particularites.includes(x))) return false;
    }
    return true;
  });
}

export function sumEffectif(items: ParcoursDerived[]): number {
  return items.reduce((sum, p) => sum + p.effectifTotal, 0);
}

function splitCsv(raw: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function uniq<T>(arr: T[]): T[] {
  return Array.from(new Set(arr));
}

export function parseFiltersFromSearchParams(
  params: URLSearchParams,
): FilterState {
  const allowed = <T extends string>(values: string[], allowedSet: readonly T[]): T[] =>
    uniq(values.filter((v): v is T => (allowedSet as readonly string[]).includes(v)));

  return {
    annees: uniq(splitCsv(params.get(PARAM_KEYS.annees))),
    thematiques: allowed(splitCsv(params.get(PARAM_KEYS.thematiques)), THEMATIQUES),
    milieux: allowed(splitCsv(params.get(PARAM_KEYS.milieux)), MILIEUX),
    departements: uniq(splitCsv(params.get(PARAM_KEYS.departements))),
    communes: uniq(splitCsv(params.get(PARAM_KEYS.communes))),
    cadres: allowed(splitCsv(params.get(PARAM_KEYS.cadres)), CADRES),
    supports: allowed(splitCsv(params.get(PARAM_KEYS.supports)), SUPPORT_FILTER_VALUES),
    statuts: allowed(splitCsv(params.get(PARAM_KEYS.statuts)), STATUTS),
    particularites: allowed(splitCsv(params.get(PARAM_KEYS.particularites)), PARTICULARITES),
  };
}

export function serializeFiltersToSearchParams(
  state: FilterState,
): URLSearchParams {
  const params = new URLSearchParams();
  (Object.keys(PARAM_KEYS) as (keyof FilterState)[]).forEach((field) => {
    const values = state[field];
    if (values.length > 0) {
      params.set(PARAM_KEYS[field], values.join(","));
    }
  });
  return params;
}

export type FilterOptions = {
  annees: string[];
  thematiques: Thematique[];
  milieux: Milieu[];
  departements: string[];
  communes: string[];
  cadres: Cadre[];
  supports: SupportFilterValue[];
  statuts: Statut[];
  particularites: Particularite[];
};

export function extractFilterOptions(items: ParcoursDerived[]): FilterOptions {
  const sorted = <T extends string>(arr: T[]): T[] =>
    uniq(arr).sort((a, b) => a.localeCompare(b, "fr"));
  return {
    annees: sorted(items.map((p) => p.anneeScolaire).filter((a): a is string => Boolean(a))),
    thematiques: sorted(items.map((p) => p.thematique)),
    milieux: sorted(items.flatMap((p) => p.milieux)),
    departements: sorted(items.map((p) => p.etablissement.departement)),
    communes: sorted(items.map((p) => p.etablissement.commune)),
    cadres: sorted(items.map((p) => p.cadre)),
    supports: sorted(items.flatMap((p) => p.supports.map(supportToFilterValue))),
    statuts: sorted(items.map((p) => p.statut)),
    particularites: sorted(items.flatMap(particularitesOf)),
  };
}

export const FILTER_PARAM_KEYS = PARAM_KEYS;

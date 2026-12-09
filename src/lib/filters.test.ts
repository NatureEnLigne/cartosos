import { describe, expect, it } from "vitest";

import type { EvenementCarte } from "@/types/evenement";

import {
  type FilterState,
  countActiveFilters,
  emptyFilters,
  extractFilterOptions,
  filterEvenements,
  isFiltersEmpty,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "./filters";

const TODAY = "2027-01-15";

function makeEvt(overrides: Partial<EvenementCarte> = {}): EvenementCarte {
  return {
    slug: "demo",
    titre: "Sortie",
    type: "sortie-nature",
    dateDebut: "2027-02-20",
    lieu: { commune: "Strasbourg", departement: "67", lat: 48.5, lng: 7.7 },
    structure: "bufo",
    description: "x",
    ...overrides,
  };
}

const slugs = (items: EvenementCarte[]) => items.map((e) => e.slug).sort();

describe("filterEvenements", () => {
  it("masque les événements passés par défaut", () => {
    const items = [
      makeEvt({ slug: "passe", dateDebut: "2027-01-10" }),
      makeEvt({ slug: "en-cours", dateDebut: "2027-01-10", dateFin: "2027-01-20" }),
      makeEvt({ slug: "a-venir", dateDebut: "2027-03-01" }),
    ];
    expect(slugs(filterEvenements(items, emptyFilters(), TODAY))).toEqual([
      "a-venir",
      "en-cours",
    ]);
  });

  it("montre aussi les événements passés quand on le demande", () => {
    const items = [
      makeEvt({ slug: "passe", dateDebut: "2027-01-10" }),
      makeEvt({ slug: "a-venir", dateDebut: "2027-03-01" }),
    ];
    const state = { ...emptyFilters(), passes: true };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["a-venir", "passe"]);
  });

  it("filtre par type (OU entre les valeurs)", () => {
    const items = [
      makeEvt({ slug: "a", type: "sortie-nature" }),
      makeEvt({ slug: "b", type: "conference" }),
      makeEvt({ slug: "c", type: "stand" }),
    ];
    const state = { ...emptyFilters(), types: ["conference", "stand"] };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["b", "c"]);
  });

  it("filtre par structure organisatrice", () => {
    const items = [
      makeEvt({ slug: "a", structure: "bufo" }),
      makeEvt({ slug: "b", structure: "soptom" }),
      makeEvt({ slug: "c", structure: undefined }),
    ];
    const state = { ...emptyFilters(), structures: ["soptom"] };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["b"]);
  });

  it("filtre par département du lieu", () => {
    const items = [
      makeEvt({ slug: "a" }),
      makeEvt({ slug: "b", lieu: { ...makeEvt().lieu, departement: "83" } }),
    ];
    const state = { ...emptyFilters(), departements: ["83"] };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["b"]);
  });

  it("filtre par mois : un événement sur plusieurs mois correspond à chacun", () => {
    const items = [
      makeEvt({ slug: "fevrier", dateDebut: "2027-02-20" }),
      makeEvt({ slug: "fev-mars", dateDebut: "2027-02-27", dateFin: "2027-03-02" }),
      makeEvt({ slug: "avril", dateDebut: "2027-04-10" }),
    ];
    const state = { ...emptyFilters(), mois: ["2027-03"] };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["fev-mars"]);
  });

  it("combine les facettes en ET", () => {
    const items = [
      makeEvt({ slug: "a", type: "stand", structure: "soptom" }),
      makeEvt({ slug: "b", type: "stand", structure: "bufo" }),
      makeEvt({ slug: "c", type: "conference", structure: "soptom" }),
    ];
    const state = { ...emptyFilters(), types: ["stand"], structures: ["soptom"] };
    expect(slugs(filterEvenements(items, state, TODAY))).toEqual(["a"]);
  });
});

describe("extractFilterOptions", () => {
  it("renvoie les valeurs uniques triées de chaque facette", () => {
    const items = [
      makeEvt({ slug: "a", type: "stand", structure: "soptom", dateDebut: "2027-04-10" }),
      makeEvt({
        slug: "b",
        type: "conference",
        structure: "bufo",
        dateDebut: "2027-02-27",
        dateFin: "2027-03-02",
        lieu: { ...makeEvt().lieu, departement: "2A" },
      }),
      makeEvt({ slug: "c", type: "stand", structure: undefined, dateDebut: "2027-04-12" }),
    ];
    const opts = extractFilterOptions(items);
    expect(opts.types).toEqual(["conference", "stand"]);
    expect(opts.structures).toEqual(["bufo", "soptom"]);
    expect(opts.departements).toEqual(["2A", "67"]);
    expect(opts.mois).toEqual(["2027-02", "2027-03", "2027-04"]);
  });
});

describe("parseFiltersFromSearchParams", () => {
  it("renvoie des filtres vides sans paramètre", () => {
    expect(parseFiltersFromSearchParams(new URLSearchParams())).toEqual(emptyFilters());
  });

  it("lit chaque facette en CSV", () => {
    const params = new URLSearchParams(
      "type=stand,conference&structure=bufo&dep=67,2A&mois=2027-03&passes=1",
    );
    expect(parseFiltersFromSearchParams(params)).toEqual({
      types: ["stand", "conference"],
      structures: ["bufo"],
      departements: ["67", "2A"],
      mois: ["2027-03"],
      passes: true,
    });
  });

  it("ignore les valeurs mal formées", () => {
    const params = new URLSearchParams(
      "type=stand,<script>&dep=67,abc&mois=2027-03,mars&passes=oui",
    );
    const state = parseFiltersFromSearchParams(params);
    expect(state.types).toEqual(["stand"]);
    expect(state.departements).toEqual(["67"]);
    expect(state.mois).toEqual(["2027-03"]);
    expect(state.passes).toBe(false);
  });
});

describe("serializeFiltersToSearchParams", () => {
  it("n'émet rien pour des filtres vides", () => {
    expect(serializeFiltersToSearchParams(emptyFilters()).toString()).toBe("");
  });

  it("fait l'aller-retour parse(serialize(x))", () => {
    const state: FilterState = {
      types: ["stand"],
      structures: ["bufo", "soptom"],
      departements: ["83"],
      mois: ["2027-04"],
      passes: true,
    };
    expect(
      parseFiltersFromSearchParams(serializeFiltersToSearchParams(state)),
    ).toEqual(state);
  });
});

describe("isFiltersEmpty / countActiveFilters", () => {
  it("vide par défaut", () => {
    expect(isFiltersEmpty(emptyFilters())).toBe(true);
    expect(countActiveFilters(emptyFilters())).toBe(0);
  });

  it("compte chaque valeur choisie, et l'affichage des événements passés", () => {
    const state: FilterState = {
      ...emptyFilters(),
      types: ["stand", "conference"],
      departements: ["67"],
      passes: true,
    };
    expect(isFiltersEmpty(state)).toBe(false);
    expect(countActiveFilters(state)).toBe(4);
  });
});

import { describe, expect, it } from "vitest";

import type { Structure } from "@/types/structure";

import { zoneDepartements, zoneRegions } from "./zone";

import {
  type FilterState,
  countActiveFilters,
  emptyFilters,
  filterStructures,
  isFiltersEmpty,
  parseFiltersFromSearchParams,
  regionsPresentes,
  serializeFiltersToSearchParams,
} from "./filters";

type Saisie = Omit<Structure, "zoneDepartements" | "zoneRegions">;

/** Structure de test, zone calculée comme dans content.ts. */
function makeStructure(overrides: Partial<Saisie> = {}): Structure {
  const s: Saisie = {
    slug: "demo",
    nom: "Demo",
    categorie: "contact-sos",
    especes: ["serpent"],
    regions: ["grand-est"],
    departements: [],
    commune: "Strasbourg",
    lat: 48.5,
    lng: 7.7,
    contacts: [],
    ...overrides,
  };
  return { ...s, zoneDepartements: zoneDepartements(s), zoneRegions: zoneRegions(s) };
}

const slugs = (items: Structure[]) => items.map((s) => s.slug).sort();

describe("filterStructures", () => {
  it("renvoie tout sans filtre", () => {
    const items = [makeStructure({ slug: "a" }), makeStructure({ slug: "b" })];
    expect(slugs(filterStructures(items, emptyFilters()))).toEqual(["a", "b"]);
  });

  it("filtre par région : une structure sur plusieurs régions correspond à chacune", () => {
    const items = [
      makeStructure({ slug: "est", regions: ["grand-est"] }),
      makeStructure({ slug: "deux", regions: ["occitanie", "nouvelle-aquitaine"] }),
      makeStructure({ slug: "sud", regions: ["occitanie"] }),
    ];
    const state = { ...emptyFilters(), regions: ["nouvelle-aquitaine"] };
    expect(slugs(filterStructures(items, state))).toEqual(["deux"]);
  });

  it("filtre par région aussi d'après les départements choisis", () => {
    const items = [
      makeStructure({ slug: "limousin", regions: [], departements: ["19", "23", "87"] }),
      makeStructure({ slug: "alsace", regions: [], departements: ["67", "68"] }),
    ];
    const state = { ...emptyFilters(), regions: ["nouvelle-aquitaine"] };
    expect(slugs(filterStructures(items, state))).toEqual(["limousin"]);
  });

  it("filtre par type de structure", () => {
    const items = [
      makeStructure({ slug: "sos", categorie: "contact-sos" }),
      makeStructure({ slug: "soins", categorie: "centre-de-soins" }),
    ];
    const state = { ...emptyFilters(), categories: ["centre-de-soins"] };
    expect(slugs(filterStructures(items, state))).toEqual(["soins"]);
  });

  it("filtre par animal (OU entre les valeurs)", () => {
    const items = [
      makeStructure({ slug: "serpents", especes: ["serpent"] }),
      makeStructure({ slug: "tortues", especes: ["tortue"] }),
      makeStructure({ slug: "amphibiens", especes: ["grenouille-crapaud", "autre"] }),
    ];
    const state = { ...emptyFilters(), especes: ["tortue", "autre"] };
    expect(slugs(filterStructures(items, state))).toEqual(["amphibiens", "tortues"]);
  });

  it("garde une structure dont les espèces ne sont pas renseignées", () => {
    const items = [
      makeStructure({ slug: "serpents", especes: ["serpent"] }),
      makeStructure({ slug: "inconnu", especes: [] }),
    ];
    const state = { ...emptyFilters(), especes: ["tortue"] };
    expect(slugs(filterStructures(items, state))).toEqual(["inconnu"]);
  });

  it("combine les facettes en ET", () => {
    const items = [
      makeStructure({ slug: "a", categorie: "contact-sos", regions: ["occitanie"] }),
      makeStructure({ slug: "b", categorie: "centre-de-soins", regions: ["occitanie"] }),
      makeStructure({ slug: "c", categorie: "contact-sos", regions: ["grand-est"] }),
    ];
    const state = { ...emptyFilters(), regions: ["occitanie"], categories: ["contact-sos"] };
    expect(slugs(filterStructures(items, state))).toEqual(["a"]);
  });
});

describe("regionsPresentes", () => {
  it("renvoie les régions couvertes, dans l'ordre de la liste officielle", () => {
    const items = [
      makeStructure({ regions: ["occitanie", "grand-est"] }),
      makeStructure({ regions: ["auvergne-rhone-alpes", "occitanie"] }),
    ];
    expect(regionsPresentes(items)).toEqual(["auvergne-rhone-alpes", "grand-est", "occitanie"]);
  });
});

describe("parseFiltersFromSearchParams", () => {
  it("renvoie des filtres vides sans paramètre", () => {
    expect(parseFiltersFromSearchParams(new URLSearchParams())).toEqual(emptyFilters());
  });

  it("lit chaque facette en CSV", () => {
    const params = new URLSearchParams(
      "region=occitanie,grand-est&type=centre-de-soins&animal=serpent,tortue",
    );
    expect(parseFiltersFromSearchParams(params)).toEqual({
      regions: ["occitanie", "grand-est"],
      categories: ["centre-de-soins"],
      especes: ["serpent", "tortue"],
    });
  });

  it("ignore les valeurs inconnues", () => {
    const params = new URLSearchParams("region=occitanie,<script>&type=club&animal=lezard,tortue");
    const state = parseFiltersFromSearchParams(params);
    expect(state.regions).toEqual(["occitanie"]);
    expect(state.categories).toEqual([]);
    expect(state.especes).toEqual(["tortue"]);
  });
});

describe("serializeFiltersToSearchParams", () => {
  it("n'émet rien pour des filtres vides", () => {
    expect(serializeFiltersToSearchParams(emptyFilters()).toString()).toBe("");
  });

  it("fait l'aller-retour parse(serialize(x))", () => {
    const state: FilterState = {
      regions: ["pays-de-la-loire"],
      categories: ["contact-sos", "centre-de-soins"],
      especes: ["grenouille-crapaud"],
    };
    expect(parseFiltersFromSearchParams(serializeFiltersToSearchParams(state))).toEqual(state);
  });
});

describe("isFiltersEmpty / countActiveFilters", () => {
  it("vide par défaut", () => {
    expect(isFiltersEmpty(emptyFilters())).toBe(true);
    expect(countActiveFilters(emptyFilters())).toBe(0);
  });

  it("compte chaque valeur choisie", () => {
    const state: FilterState = {
      regions: ["occitanie"],
      categories: [],
      especes: ["serpent", "tortue"],
    };
    expect(isFiltersEmpty(state)).toBe(false);
    expect(countActiveFilters(state)).toBe(3);
  });
});

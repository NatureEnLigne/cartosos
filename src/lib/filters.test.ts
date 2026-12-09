import { describe, expect, it } from "vitest";

import type { ParcoursDerived } from "@/types/parcours";

import {
  type FilterState,
  emptyFilters,
  extractFilterOptions,
  filterParcours,
  countActiveFilters,
  isFiltersEmpty,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  sumEffectif,
  supportToFilterValue,
} from "./filters";

function makeParcours(overrides: Partial<ParcoursDerived> = {}): ParcoursDerived {
  return {
    slug: "demo-2025-2026",
    etablissement: {
      nom: "École X",
      adresse: "1 rue Y",
      commune: "Lille",
      departement: "59",
      lat: 50.6,
      lng: 3.05,
    },
    cadre: "scolaire",
    anneeScolaire: "2025-2026",
    niveaux: [{ libelle: "CM2", effectif: 24 }],
    thematique: "flore",
    milieux: ["milieu-urbain"],
    supports: ["dessin"],
    especeMenacee: false,
    aireProtegee: false,
    description: "x",
    illustration: { url: "https://example.com/x.jpg", alt: "x" },
    effectifTotal: 24,
    statut: "en-cours",
    ...overrides,
  };
}

describe("filterParcours", () => {
  it("returns all parcours when filters are empty", () => {
    const items = [makeParcours({ slug: "a" }), makeParcours({ slug: "b" })];
    expect(filterParcours(items, emptyFilters())).toHaveLength(2);
  });

  it("filters by anneeScolaire (OR within field)", () => {
    const items = [
      makeParcours({ slug: "a", anneeScolaire: "2025-2026" }),
      makeParcours({ slug: "b", anneeScolaire: "2026-2027" }),
      makeParcours({ slug: "c", anneeScolaire: "2024-2025" }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      annees: ["2025-2026", "2026-2027"],
    });
    expect(result.map((p) => p.slug).sort()).toEqual(["a", "b"]);
  });

  it("filters by thematique", () => {
    const items = [
      makeParcours({ slug: "a", thematique: "flore" }),
      makeParcours({ slug: "b", thematique: "faune" }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      thematiques: ["faune"],
    });
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by milieux as overlap (OR)", () => {
    const items = [
      makeParcours({ slug: "a", milieux: ["milieu-urbain", "prairies"] }),
      makeParcours({ slug: "b", milieux: ["bois-foret"] }),
      makeParcours({ slug: "c", milieux: ["marais"] }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      milieux: ["prairies", "marais"],
    });
    expect(result.map((p) => p.slug).sort()).toEqual(["a", "c"]);
  });

  it("filters by departement", () => {
    const items = [
      makeParcours({ slug: "a", etablissement: { ...makeParcours().etablissement, departement: "59" } }),
      makeParcours({ slug: "b", etablissement: { ...makeParcours().etablissement, departement: "80" } }),
    ];
    const result = filterParcours(items, { ...emptyFilters(), departements: ["80"] });
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by commune", () => {
    const items = [
      makeParcours({ slug: "a", etablissement: { ...makeParcours().etablissement, commune: "Lille" } }),
      makeParcours({ slug: "b", etablissement: { ...makeParcours().etablissement, commune: "Amiens" } }),
    ];
    const result = filterParcours(items, { ...emptyFilters(), communes: ["Amiens"] });
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by cadre", () => {
    const items = [
      makeParcours({ slug: "a", cadre: "scolaire" }),
      makeParcours({ slug: "b", cadre: "hors-scolaire" }),
    ];
    const result = filterParcours(items, { ...emptyFilters(), cadres: ["hors-scolaire"] });
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by statut", () => {
    const items = [
      makeParcours({ slug: "a", statut: "en-cours" }),
      makeParcours({ slug: "b", statut: "termine" }),
    ];
    const result = filterParcours(items, { ...emptyFilters(), statuts: ["termine"] });
    expect(result.map((p) => p.slug)).toEqual(["b"]);
  });

  it("filters by support preset (handles 'autre' as type 'autre')", () => {
    const items = [
      makeParcours({ slug: "a", supports: ["dessin", "video"] }),
      makeParcours({ slug: "b", supports: ["peinture-aquarelle"] }),
      makeParcours({ slug: "c", supports: [{ type: "autre", libelle: "BD géante" }] }),
    ];
    const onlyVideo = filterParcours(items, { ...emptyFilters(), supports: ["video"] });
    expect(onlyVideo.map((p) => p.slug)).toEqual(["a"]);

    const onlyAutre = filterParcours(items, { ...emptyFilters(), supports: ["autre"] });
    expect(onlyAutre.map((p) => p.slug)).toEqual(["c"]);
  });

  it("combines multiple fields with AND", () => {
    const items = [
      makeParcours({
        slug: "a",
        anneeScolaire: "2025-2026",
        thematique: "flore",
        etablissement: { ...makeParcours().etablissement, departement: "59" },
      }),
      makeParcours({
        slug: "b",
        anneeScolaire: "2025-2026",
        thematique: "faune",
        etablissement: { ...makeParcours().etablissement, departement: "59" },
      }),
      makeParcours({
        slug: "c",
        anneeScolaire: "2024-2025",
        thematique: "flore",
        etablissement: { ...makeParcours().etablissement, departement: "59" },
      }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      annees: ["2025-2026"],
      thematiques: ["flore"],
      departements: ["59"],
    });
    expect(result.map((p) => p.slug)).toEqual(["a"]);
  });
});

describe("filterParcours — particularités", () => {
  it("filtre par espèce menacée", () => {
    const items = [
      makeParcours({ slug: "a", especeMenacee: true }),
      makeParcours({ slug: "b" }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      particularites: ["espece-menacee"],
    });
    expect(result.map((p) => p.slug)).toEqual(["a"]);
  });

  it("filtre par aire protégée", () => {
    const items = [
      makeParcours({ slug: "a", aireProtegee: true }),
      makeParcours({ slug: "b" }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      particularites: ["aire-protegee"],
    });
    expect(result.map((p) => p.slug)).toEqual(["a"]);
  });

  it("combine les deux particularités en OU", () => {
    const items = [
      makeParcours({ slug: "a", especeMenacee: true }),
      makeParcours({ slug: "b", aireProtegee: true }),
      makeParcours({ slug: "c" }),
      makeParcours({ slug: "d", especeMenacee: true, aireProtegee: true }),
    ];
    const result = filterParcours(items, {
      ...emptyFilters(),
      particularites: ["espece-menacee", "aire-protegee"],
    });
    expect(result.map((p) => p.slug).sort()).toEqual(["a", "b", "d"]);
  });

  it("n'exclut aucun parcours quand la facette est vide", () => {
    const items = [
      makeParcours({ slug: "a", especeMenacee: true }),
      makeParcours({ slug: "b" }),
    ];
    expect(filterParcours(items, emptyFilters())).toHaveLength(2);
  });
});

describe("parseFiltersFromSearchParams", () => {
  it("returns empty filters for empty params", () => {
    const state = parseFiltersFromSearchParams(new URLSearchParams());
    expect(state).toEqual(emptyFilters());
  });

  it("parses CSV values per field", () => {
    const params = new URLSearchParams(
      "annee=2025-2026,2026-2027&theme=flore&milieu=prairies,bois-foret&dep=59,80&commune=Lille&cadre=scolaire&support=video,autre&statut=en-cours&particularite=aire-protegee",
    );
    expect(parseFiltersFromSearchParams(params)).toEqual({
      annees: ["2025-2026", "2026-2027"],
      thematiques: ["flore"],
      milieux: ["prairies", "bois-foret"],
      departements: ["59", "80"],
      communes: ["Lille"],
      cadres: ["scolaire"],
      supports: ["video", "autre"],
      statuts: ["en-cours"],
      particularites: ["aire-protegee"],
    });
  });

  it("ignores unknown thematique / milieu / cadre / statut / support values", () => {
    const params = new URLSearchParams(
      "theme=flore,bogus&milieu=prairies,nope&cadre=scolaire,xx&statut=foo&support=video,wrong",
    );
    const state = parseFiltersFromSearchParams(params);
    expect(state.thematiques).toEqual(["flore"]);
    expect(state.milieux).toEqual(["prairies"]);
    expect(state.cadres).toEqual(["scolaire"]);
    expect(state.statuts).toEqual([]);
    expect(state.supports).toEqual(["video"]);
  });

  it("trims whitespace around CSV tokens", () => {
    const params = new URLSearchParams("dep=59, 80 ,02&commune=Lille , Amiens");
    const state = parseFiltersFromSearchParams(params);
    expect(state.departements).toEqual(["59", "80", "02"]);
    expect(state.communes).toEqual(["Lille", "Amiens"]);
  });

  it("parse les particularités", () => {
    const params = new URLSearchParams(
      "particularite=espece-menacee,aire-protegee",
    );
    expect(parseFiltersFromSearchParams(params).particularites).toEqual([
      "espece-menacee",
      "aire-protegee",
    ]);
  });

  it("ignore une particularité inconnue", () => {
    const params = new URLSearchParams("particularite=espece-menacee,bogus");
    expect(parseFiltersFromSearchParams(params).particularites).toEqual([
      "espece-menacee",
    ]);
  });
});

describe("serializeFiltersToSearchParams", () => {
  it("returns empty params when filters are empty", () => {
    const params = serializeFiltersToSearchParams(emptyFilters());
    expect(params.toString()).toBe("");
  });

  it("emits CSV per field, omitting empty arrays", () => {
    const state: FilterState = {
      ...emptyFilters(),
      annees: ["2025-2026"],
      thematiques: ["flore", "faune"],
      departements: ["59"],
    };
    const params = serializeFiltersToSearchParams(state);
    expect(params.get("annee")).toBe("2025-2026");
    expect(params.get("theme")).toBe("flore,faune");
    expect(params.get("dep")).toBe("59");
    expect(params.get("milieu")).toBeNull();
    expect(params.get("statut")).toBeNull();
  });

  it("round-trips through parse(serialize(x))", () => {
    const state: FilterState = {
      annees: ["2025-2026"],
      thematiques: ["flore"],
      milieux: ["prairies", "marais"],
      departements: ["59", "80"],
      communes: ["Lille"],
      cadres: ["hors-scolaire"],
      supports: ["video", "autre"],
      statuts: ["termine"],
      particularites: ["espece-menacee"],
    };
    const params = serializeFiltersToSearchParams(state);
    expect(parseFiltersFromSearchParams(params)).toEqual(state);
  });
});

describe("supportToFilterValue", () => {
  it("renvoie le support préréglé tel quel", () => {
    expect(supportToFilterValue("conte")).toBe("conte");
  });

  it("renvoie « autre » pour un support libre", () => {
    expect(supportToFilterValue({ type: "autre", libelle: "BD géante" })).toBe(
      "autre",
    );
  });
});

describe("isFiltersEmpty", () => {
  it("is true for emptyFilters()", () => {
    expect(isFiltersEmpty(emptyFilters())).toBe(true);
  });

  it("is false when any field has a value", () => {
    expect(isFiltersEmpty({ ...emptyFilters(), annees: ["2025-2026"] })).toBe(false);
  });
});

describe("extractFilterOptions", () => {
  it("returns sorted unique values per dimension", () => {
    const items = [
      makeParcours({
        slug: "a",
        anneeScolaire: "2025-2026",
        thematique: "flore",
        milieux: ["prairies", "marais"],
        etablissement: { ...makeParcours().etablissement, commune: "Lille", departement: "59" },
        cadre: "scolaire",
        supports: ["video"],
      }),
      makeParcours({
        slug: "b",
        anneeScolaire: "2024-2025",
        thematique: "faune",
        milieux: ["prairies"],
        etablissement: { ...makeParcours().etablissement, commune: "Amiens", departement: "80" },
        cadre: "hors-scolaire",
        supports: [{ type: "autre", libelle: "Fresque murale" }],
      }),
    ];
    const opts = extractFilterOptions(items);
    expect(opts.annees).toEqual(["2024-2025", "2025-2026"]);
    expect(opts.thematiques).toEqual(["faune", "flore"]);
    expect(opts.milieux).toEqual(["marais", "prairies"]);
    expect(opts.departements).toEqual(["59", "80"]);
    expect(opts.communes).toEqual(["Amiens", "Lille"]);
    expect(opts.cadres).toEqual(["hors-scolaire", "scolaire"]);
    expect(opts.supports).toEqual(["autre", "video"]);
    expect(opts.statuts).toEqual(["en-cours"]);
  });

  it("n'expose une particularité que si un parcours la porte", () => {
    expect(
      extractFilterOptions([makeParcours({ slug: "a" })]).particularites,
    ).toEqual([]);

    const opts = extractFilterOptions([
      makeParcours({ slug: "a", especeMenacee: true }),
      makeParcours({ slug: "b", aireProtegee: true }),
    ]);
    expect(opts.particularites).toEqual(["aire-protegee", "espece-menacee"]);
  });
});

describe("sumEffectif", () => {
  it("retourne 0 pour une liste vide", () => {
    expect(sumEffectif([])).toBe(0);
  });

  it("additionne les effectifs totaux des parcours", () => {
    expect(
      sumEffectif([
        makeParcours({ slug: "a", effectifTotal: 19 }),
        makeParcours({ slug: "b", effectifTotal: 23 }),
      ]),
    ).toBe(42);
  });
});

describe("countActiveFilters", () => {
  it("retourne 0 quand aucun filtre n'est actif", () => {
    expect(countActiveFilters(emptyFilters())).toBe(0);
  });

  it("compte chaque valeur sélectionnée, pas chaque facette", () => {
    const state: FilterState = {
      ...emptyFilters(),
      thematiques: ["flore", "faune"],
      departements: ["59"],
    };
    expect(countActiveFilters(state)).toBe(3);
  });

  it("additionne les valeurs de toutes les facettes", () => {
    const state: FilterState = {
      annees: ["2024-2025", "2025-2026"],
      thematiques: ["flore"],
      milieux: ["milieu-urbain"],
      departements: ["59", "62"],
      communes: ["Lille"],
      cadres: ["scolaire"],
      supports: ["dessin"],
      statuts: ["en-cours"],
      particularites: ["espece-menacee"],
    };
    expect(countActiveFilters(state)).toBe(11);
  });
});

import { describe, expect, it } from "vitest";

import { ParcoursSchema } from "./parcours";

function makeRawParcours(overrides: Record<string, unknown> = {}) {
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
    cadre: "hors-scolaire",
    niveaux: [],
    thematique: "flore",
    milieux: ["milieu-urbain"],
    supports: ["dessin"],
    description: "x",
    illustration: { url: "https://example.com/x.jpg" },
    ...overrides,
  };
}

describe("ParcoursSchema anneeScolaire", () => {
  it("accepte un format YYYY-YYYY valide", () => {
    const result = ParcoursSchema.safeParse(
      makeRawParcours({ anneeScolaire: "2025-2026" }),
    );
    expect(result.success).toBe(true);
  });

  it("accepte l'absence du champ (parcours hors cadre scolaire)", () => {
    const result = ParcoursSchema.safeParse(makeRawParcours());
    expect(result.success).toBe(true);
  });

  it("accepte une chaîne vide comme équivalente à l'absence du champ (cas produit par le CMS quand le champ optionnel est laissé vide)", () => {
    const result = ParcoursSchema.safeParse(
      makeRawParcours({ anneeScolaire: "" }),
    );
    expect(result.success).toBe(true);
  });
});

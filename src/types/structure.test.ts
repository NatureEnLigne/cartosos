import { describe, expect, it } from "vitest";

import { StructureSchema } from "./structure";

function rawStructure(overrides: Record<string, unknown> = {}) {
  return {
    nom: "BUFO",
    categorie: "contact-sos",
    regions: ["grand-est"],
    commune: "Strasbourg",
    lat: 48.59,
    lng: 7.74,
    ...overrides,
  };
}

describe("StructureSchema", () => {
  it("accepte une structure minimale, listes vides par défaut", () => {
    const r = StructureSchema.safeParse(rawStructure({ regions: undefined }));
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.especes).toEqual([]);
    expect(r.data.regions).toEqual([]);
    expect(r.data.contacts).toEqual([]);
  });

  it("accepte une structure complète avec contacts par territoire", () => {
    const r = StructureSchema.safeParse(
      rawStructure({
        nom: "LPO AURA / GHRA",
        presentation: "Premier paragraphe.\n\nSecond paragraphe.",
        especes: ["serpent", "tortue", "grenouille-crapaud", "autre"],
        zoneIntervention: "Rhône-Alpes",
        regions: ["auvergne-rhone-alpes"],
        email: "ghra.contact@gmail.com",
        contacts: [{ territoire: "Ain", email: "ain@lpo.fr" }],
        siteWeb: "https://auvergne-rhone-alpes.lpo.fr/",
        logo: "/logos/structures/lpo-aura-ghra.jpg",
      }),
    );
    expect(r.success).toBe(true);
  });

  it("traite les champs facultatifs vides laissés par l'admin comme absents", () => {
    const r = StructureSchema.safeParse(
      rawStructure({ presentation: "", especes: null, email: "", siteWeb: "", logo: "" }),
    );
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.presentation).toBeUndefined();
    expect(r.data.especes).toEqual([]);
    expect(r.data.email).toBeUndefined();
    expect(r.data.siteWeb).toBeUndefined();
    expect(r.data.logo).toBeUndefined();
  });

  it("retire les doublons des choix multiples", () => {
    const r = StructureSchema.safeParse(rawStructure({ especes: ["tortue", "tortue"] }));
    expect(r.success && r.data.especes).toEqual(["tortue"]);
  });

  it("refuse un type de structure, une espèce, une région ou un département inconnus", () => {
    expect(StructureSchema.safeParse(rawStructure({ categorie: "association" })).success).toBe(false);
    expect(StructureSchema.safeParse(rawStructure({ especes: ["lezard"] })).success).toBe(false);
    expect(StructureSchema.safeParse(rawStructure({ regions: ["alsace"] })).success).toBe(false);
    expect(StructureSchema.safeParse(rawStructure({ departements: ["1"] })).success).toBe(false);
  });

  it("accepte les départements corses et d'outre-mer", () => {
    const r = StructureSchema.safeParse(rawStructure({ departements: ["2A", "2B", "974"] }));
    expect(r.success && r.data.departements).toEqual(["2A", "2B", "974"]);
  });

  it("exige des coordonnées pour placer le point", () => {
    expect(StructureSchema.safeParse(rawStructure({ lat: undefined })).success).toBe(false);
    expect(StructureSchema.safeParse(rawStructure({ lng: "" })).success).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import {
  EvenementSchema,
  ReglagesTypesSchema,
  StructureSchema,
} from "./evenement";

function rawEvenement(overrides: Record<string, unknown> = {}) {
  return {
    titre: "Sortie nocturne",
    type: "sortie-nature",
    dateDebut: "2027-02-20",
    lieu: {
      commune: "Strasbourg",
      departement: "67",
      lat: 48.57,
      lng: 7.77,
    },
    description: "Observer la migration des amphibiens.",
    ...overrides,
  };
}

describe("EvenementSchema", () => {
  it("accepte un événement minimal", () => {
    expect(EvenementSchema.safeParse(rawEvenement()).success).toBe(true);
  });

  it("refuse une date mal formée", () => {
    const r = EvenementSchema.safeParse(rawEvenement({ dateDebut: "20/02/2027" }));
    expect(r.success).toBe(false);
  });

  it("traite les champs facultatifs vides laissés par le CMS comme absents", () => {
    const r = EvenementSchema.safeParse(
      rawEvenement({
        dateFin: "",
        horaires: "",
        structure: "",
        lienInscription: "",
        illustration: { image: "", alt: "" },
      }),
    );
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.dateFin).toBeUndefined();
    expect(r.data.horaires).toBeUndefined();
    expect(r.data.structure).toBeUndefined();
    expect(r.data.lienInscription).toBeUndefined();
    expect(r.data.illustration).toBeUndefined();
  });

  it("refuse une date de fin antérieure à la date de début", () => {
    const r = EvenementSchema.safeParse(
      rawEvenement({ dateDebut: "2027-02-20", dateFin: "2027-02-19" }),
    );
    expect(r.success).toBe(false);
  });

  it("accepte les départements corses et d'outre-mer, en majuscules", () => {
    const corse = EvenementSchema.safeParse(
      rawEvenement({ lieu: { ...rawEvenement().lieu, departement: "2a" } }),
    );
    expect(corse.success && corse.data.lieu.departement).toBe("2A");
    const reunion = EvenementSchema.safeParse(
      rawEvenement({ lieu: { ...rawEvenement().lieu, departement: "974" } }),
    );
    expect(reunion.success).toBe(true);
  });
});

describe("StructureSchema", () => {
  it("accepte une structure avec contacts par territoire", () => {
    const r = StructureSchema.safeParse({
      nom: "LPO AURA / GHRA",
      categorie: "association",
      commune: "Lyon",
      email: "ghra.contact@gmail.com",
      contacts: [{ territoire: "Ain", email: "ain@lpo.fr" }],
      logo: "/logos/structures/lpo-aura-ghra.jpg",
    });
    expect(r.success).toBe(true);
  });

  it("refuse une catégorie inconnue", () => {
    const r = StructureSchema.safeParse({
      nom: "X",
      categorie: "club",
      commune: "Lyon",
    });
    expect(r.success).toBe(false);
  });
});

describe("ReglagesTypesSchema", () => {
  it("accepte une liste de types avec couleur hexadécimale", () => {
    const r = ReglagesTypesSchema.safeParse({
      types: [{ id: "sortie-nature", libelle: "Sortie nature", couleur: "#5B8727" }],
    });
    expect(r.success).toBe(true);
  });

  it("refuse un identifiant de type avec espaces ou majuscules", () => {
    const r = ReglagesTypesSchema.safeParse({
      types: [{ id: "Sortie nature", libelle: "Sortie nature", couleur: "#5B8727" }],
    });
    expect(r.success).toBe(false);
  });
});

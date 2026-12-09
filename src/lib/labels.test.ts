import { describe, expect, it } from "vitest";

import { MILIEUX, SUPPORTS_PRESETS } from "@/types/parcours";

import { MILIEU_LABELS, SUPPORT_LABELS } from "./labels";

describe("SUPPORT_LABELS", () => {
  it("fournit un libellé non vide pour chaque support de SUPPORTS_PRESETS", () => {
    for (const support of SUPPORTS_PRESETS) {
      expect(
        SUPPORT_LABELS[support],
        `libellé manquant pour « ${support} »`,
      ).toBeTruthy();
    }
  });

  it("inclut le support « conte »", () => {
    expect(SUPPORTS_PRESETS).toContain("conte");
    expect(SUPPORT_LABELS.conte).toBe("Conte");
  });

  it("inclut les supports ajoutés en juillet 2026", () => {
    expect(SUPPORTS_PRESETS).toContain("herbier");
    expect(SUPPORTS_PRESETS).toContain("musique");
    expect(SUPPORTS_PRESETS).toContain("sculpture");
    expect(SUPPORT_LABELS["tataki-zome"]).toBe("Tataki Zomé");
    expect(SUPPORT_LABELS["litterature-poesie"]).toBe("Littérature / Poésie");
    expect(SUPPORT_LABELS["peinture-aquarelle"]).toBe("Peinture / aquarelle");
  });

  it("n'expose plus « illustration » ni « peinture », remplacés par « dessin » et « peinture-aquarelle »", () => {
    const valeurs: readonly string[] = SUPPORTS_PRESETS;
    expect(valeurs).not.toContain("illustration");
    expect(valeurs).not.toContain("peinture");
    expect(valeurs).toContain("dessin");
    expect(valeurs).toContain("peinture-aquarelle");
  });

  it("conserve « Autre » pour les supports hors liste", () => {
    expect(SUPPORT_LABELS.autre).toBe("Autre");
  });
});

describe("MILIEU_LABELS", () => {
  it("fournit un libellé non vide pour chaque milieu de MILIEUX", () => {
    for (const milieu of MILIEUX) {
      expect(
        MILIEU_LABELS[milieu],
        `libellé manquant pour « ${milieu} »`,
      ).toBeTruthy();
    }
  });

  it("inclut les milieux régionaux ajoutés en juillet 2026", () => {
    expect(MILIEUX).toContain("terrils");
    expect(MILIEUX).toContain("tourbieres");
    expect(MILIEUX).toContain("pelouses-calcicoles");
    expect(MILIEU_LABELS.terrils).toBe("Terrils");
    expect(MILIEU_LABELS["rochers-eboulis-cavites"]).toBe(
      "Rochers, éboulis et cavités",
    );
  });

  it("n'expose plus les anciennes catégories génériques", () => {
    const valeurs: readonly string[] = MILIEUX;
    expect(valeurs).not.toContain("villes-et-villages");
    expect(valeurs).not.toContain("zones-humides");
    expect(valeurs).not.toContain("agricole");
    expect(valeurs).not.toContain("littoral");
  });
});

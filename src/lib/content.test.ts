import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { loadEvenements, loadStructures, loadTypes } from "./content";

const CONTENT = path.join(process.cwd(), "content");
const countJson = (dir: string) =>
  readdirSync(path.join(CONTENT, dir)).filter((f) => f.endsWith(".json")).length;

// Ces tests lisent les vrais contenus du dépôt : ils échouent si une saisie
// dans l'admin produit un fichier que la carte ignorerait.
describe("contenus du dépôt", () => {
  const types = loadTypes();
  const structures = loadStructures();
  const evenements = loadEvenements();

  it("les types d'événements sont valides et leurs identifiants uniques", () => {
    expect(types.length).toBeGreaterThan(0);
    const ids = types.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("toutes les structures sont valides", () => {
    expect(structures).toHaveLength(countJson("structures"));
  });

  it("chaque logo de structure existe dans public/", () => {
    for (const s of structures) {
      if (!s.logo) continue;
      expect(
        existsSync(path.join(process.cwd(), "public", s.logo)),
        `logo manquant pour ${s.slug} : ${s.logo}`,
      ).toBe(true);
    }
  });

  it("tous les événements sont valides", () => {
    expect(evenements).toHaveLength(countJson("evenements"));
  });

  it("chaque événement pointe vers un type et une structure qui existent", () => {
    const typeIds = new Set(types.map((t) => t.id));
    const structureSlugs = new Set(structures.map((s) => s.slug));
    for (const e of evenements) {
      expect(typeIds.has(e.type), `type inconnu pour ${e.slug} : ${e.type}`).toBe(true);
      if (e.structure) {
        expect(
          structureSlugs.has(e.structure),
          `structure inconnue pour ${e.slug} : ${e.structure}`,
        ).toBe(true);
      }
    }
  });

  it("résout l'organisateur de chaque événement rattaché à une structure", () => {
    for (const e of evenements) {
      if (!e.structure) continue;
      expect(e.organisateur?.slug).toBe(e.structure);
    }
  });
});

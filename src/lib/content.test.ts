import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { loadStructures } from "./content";

const CONTENT = path.join(process.cwd(), "content");

// Ces tests lisent les vrais contenus du dépôt : ils échouent si une saisie
// dans l'admin produit un fichier que la carte ignorerait.
describe("contenus du dépôt", () => {
  const structures = loadStructures();

  it("toutes les structures sont valides", () => {
    const fichiers = readdirSync(path.join(CONTENT, "structures")).filter((f) =>
      f.endsWith(".json"),
    );
    expect(structures.length).toBeGreaterThan(0);
    expect(structures).toHaveLength(fichiers.length);
  });

  it("chaque structure est rattachée à au moins une région (filtre Région)", () => {
    for (const s of structures) {
      expect(s.regions.length, `aucune région pour ${s.slug}`).toBeGreaterThan(0);
    }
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

  it("aucun dossier de contenu hérité de la version « événements »", () => {
    expect(existsSync(path.join(CONTENT, "evenements"))).toBe(false);
  });
});

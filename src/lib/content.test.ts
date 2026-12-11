import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import carte from "./carte-france.json";
import { loadStructures } from "./content";
import { versImage } from "./projection";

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

  it("chaque structure a une zone d'intervention (carte de la fiche, filtre Région)", () => {
    for (const s of structures) {
      expect(s.zoneDepartements.length, `zone vide pour ${s.slug}`).toBeGreaterThan(0);
      expect(s.zoneRegions.length, `aucune région pour ${s.slug}`).toBeGreaterThan(0);
    }
  });

  it("l'adresse de chaque structure tombe dans le cadre de la carte de France", () => {
    for (const s of structures) {
      const [x, y] = versImage(s.lng, s.lat, carte.cadre);
      expect(x >= 0 && x <= carte.largeur && y >= 0 && y <= carte.hauteur, s.slug).toBe(true);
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

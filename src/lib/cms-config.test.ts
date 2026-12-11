import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { CATEGORIES, ESPECES, REGIONS, StructureSchema } from "@/types/structure";

import { DEPARTEMENTS } from "./departements";
import { CATEGORIE_LABELS, ESPECE_LABELS, REGION_LABELS } from "./labels";

type CmsOption = { label: string; value: string };
type CmsField = {
  name: string;
  widget?: string;
  options?: CmsOption[];
  multiple?: boolean;
  fields?: CmsField[];
};
type CmsCollection = { name: string; folder?: string; fields?: CmsField[] };
type CmsConfig = { collections: CmsCollection[] };

const config = parse(
  readFileSync(path.resolve(process.cwd(), "public/admin/config.yml"), "utf8"),
) as CmsConfig;

const structures = config.collections.find((c) => c.name === "structures");

function field(name: string): CmsField {
  const f = structures?.fields?.find((x) => x.name === name);
  if (!f) throw new Error(`champ « ${name} » introuvable dans config.yml`);
  return f;
}

describe("config.yml ↔ code", () => {
  it("une seule collection, celle des structures, dans le dossier lu par la carte", () => {
    expect(config.collections.map((c) => c.name)).toEqual(["structures"]);
    expect(structures?.folder).toBe("content/structures");
  });

  it("chaque champ du formulaire existe dans le modèle, et inversement", () => {
    const champs = (structures?.fields ?? [])
      .map((f) => f.name)
      .filter((n) => !n.startsWith("_"))
      .sort();
    expect(champs).toEqual(Object.keys(StructureSchema.shape).sort());
  });

  it("les types de structure sont ceux de CATEGORIES, avec les mêmes libellés", () => {
    expect(field("categorie").options).toEqual(
      CATEGORIES.map((value) => ({ label: CATEGORIE_LABELS[value], value })),
    );
  });

  it("les espèces sont celles de ESPECES, avec les mêmes libellés", () => {
    expect(field("especes").multiple).toBe(true);
    expect(field("especes").options).toEqual(
      ESPECES.map((value) => ({ label: ESPECE_LABELS[value], value })),
    );
  });

  it("les départements sont ceux de DEPARTEMENTS, libellés « Nom (code) »", () => {
    expect(field("departements").multiple).toBe(true);
    expect(field("departements").options).toEqual(
      DEPARTEMENTS.map((d) => ({ label: `${d.nom} (${d.code})`, value: d.code })),
    );
  });

  it("les régions sont celles de REGIONS, avec les mêmes libellés", () => {
    expect(field("regions").multiple).toBe(true);
    expect(field("regions").options).toEqual(
      REGIONS.map((value) => ({ label: REGION_LABELS[value], value })),
    );
  });
});

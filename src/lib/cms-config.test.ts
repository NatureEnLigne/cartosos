import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { CATEGORIES_STRUCTURE, PALETTE } from "@/types/evenement";

import { CATEGORIE_LABELS } from "./labels";

type CmsOption = { label: string; value: string };
type CmsField = {
  name: string;
  widget?: string;
  options?: CmsOption[];
  fields?: CmsField[];
  field?: CmsField;
  collection?: string;
  file?: string;
  value_field?: string;
};
type CmsFile = { name: string; file: string; fields: CmsField[] };
type CmsCollection = {
  name: string;
  folder?: string;
  fields?: CmsField[];
  files?: CmsFile[];
};
type CmsConfig = { collections: CmsCollection[] };

const config = parse(
  readFileSync(path.resolve(process.cwd(), "public/admin/config.yml"), "utf8"),
) as CmsConfig;

function collection(name: string): CmsCollection {
  const c = config.collections.find((x) => x.name === name);
  if (!c) throw new Error(`collection « ${name} » introuvable dans config.yml`);
  return c;
}

function field(fields: CmsField[] | undefined, name: string): CmsField {
  const f = fields?.find((x) => x.name === name);
  if (!f) throw new Error(`champ « ${name} » introuvable dans config.yml`);
  return f;
}

describe("config.yml ↔ code", () => {
  it("les dossiers des collections correspondent à ceux lus par la carte", () => {
    expect(collection("evenements").folder).toBe("content/evenements");
    expect(collection("structures").folder).toBe("content/structures");
    const typesFile = collection("reglages").files?.find((f) => f.name === "types-evenements");
    expect(typesFile?.file).toBe("content/reglages/types-evenements.json");
  });

  it("les couleurs proposées pour les types sont celles de PALETTE, dans l'ordre", () => {
    const typesFile = collection("reglages").files?.find((f) => f.name === "types-evenements");
    const liste = field(typesFile?.fields, "types");
    expect(field(liste.fields, "couleur").options).toEqual(
      PALETTE.map(({ value, label }) => ({ value, label })),
    );
  });

  it("les catégories de structure sont celles de CATEGORIES_STRUCTURE", () => {
    expect(field(collection("structures").fields, "categorie").options).toEqual(
      CATEGORIES_STRUCTURE.map((value) => ({ label: CATEGORIE_LABELS[value], value })),
    );
  });

  it("le type et la structure d'un événement sont des listes liées aux bonnes sources", () => {
    const champs = collection("evenements").fields;
    const type = field(champs, "type");
    expect(type.widget).toBe("relation");
    expect(type.collection).toBe("reglages");
    expect(type.file).toBe("types-evenements");
    expect(type.value_field).toBe("types.*.id");

    const structure = field(champs, "structure");
    expect(structure.widget).toBe("relation");
    expect(structure.collection).toBe("structures");
    expect(structure.value_field).toBe("{{slug}}");
  });
});

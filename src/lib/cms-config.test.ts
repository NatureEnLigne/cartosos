import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { MILIEUX, SUPPORTS_PRESETS } from "@/types/parcours";

import { MILIEU_LABELS, SUPPORT_LABELS } from "./labels";

type CmsOption = { label: string; value: string };
type CmsField = { name: string; options?: CmsOption[] };
type CmsConfig = { collections: { name: string; fields: CmsField[] }[] };

function cmsOptions(fieldName: string): CmsOption[] {
  const raw = readFileSync(
    path.resolve(process.cwd(), "public/admin/config.yml"),
    "utf8",
  );
  const config = parse(raw) as CmsConfig;
  const parcours = config.collections.find((c) => c.name === "parcours");
  if (!parcours) {
    throw new Error("collection « parcours » introuvable dans config.yml");
  }
  const field = parcours.fields.find((f) => f.name === fieldName);
  if (!field) {
    throw new Error(`champ « ${fieldName} » introuvable dans config.yml`);
  }
  if (!field.options) {
    throw new Error(`champ « ${fieldName} » sans options dans config.yml`);
  }
  return field.options;
}

describe("config.yml ↔ constantes TypeScript", () => {
  it("les milieux du CMS correspondent à MILIEUX / MILIEU_LABELS, dans le même ordre", () => {
    expect(cmsOptions("milieux")).toEqual(
      MILIEUX.map((value) => ({ label: MILIEU_LABELS[value], value })),
    );
  });

  it("les supports du CMS correspondent à SUPPORTS_PRESETS / SUPPORT_LABELS, dans le même ordre", () => {
    expect(cmsOptions("supports")).toEqual(
      SUPPORTS_PRESETS.map((value) => ({ label: SUPPORT_LABELS[value], value })),
    );
  });
});

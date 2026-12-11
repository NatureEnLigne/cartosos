import { describe, expect, it } from "vitest";

import carte from "./carte-france.json";
import { DEPARTEMENTS } from "./departements";
import { zoneDepartements, zoneRegions } from "./zone";

describe("zoneDepartements", () => {
  it("développe une région entière en ses départements", () => {
    expect(zoneDepartements({ regions: ["bretagne"], departements: [] })).toEqual([
      "22",
      "29",
      "35",
      "56",
    ]);
  });

  it("ajoute les départements choisis un à un, sans doublon, dans l'ordre INSEE", () => {
    expect(
      zoneDepartements({ regions: ["corse"], departements: ["87", "2A", "19", "23"] }),
    ).toEqual(["19", "2A", "2B", "23", "87"]);
  });

  it("est vide sans saisie", () => {
    expect(zoneDepartements({ regions: [], departements: [] })).toEqual([]);
  });
});

describe("zoneRegions", () => {
  it("ajoute la région de chaque département choisi", () => {
    expect(zoneRegions({ regions: [], departements: ["19", "23", "87"] })).toEqual([
      "nouvelle-aquitaine",
    ]);
  });

  it("réunit régions entières et régions des départements, dans l'ordre officiel", () => {
    expect(zoneRegions({ regions: ["occitanie"], departements: ["67", "34"] })).toEqual([
      "grand-est",
      "occitanie",
    ]);
  });
});

describe("DEPARTEMENTS et carte-france.json", () => {
  it("chaque département métropolitain a un tracé, et seulement eux", () => {
    const metropole = DEPARTEMENTS.filter((d) => d.code.length === 2).map((d) => d.code);
    expect(metropole).toHaveLength(96);
    expect(Object.keys(carte.departements).sort()).toEqual([...metropole].sort());
  });
});

import { describe, expect, it } from "vitest";

import { nomsEnFrancais } from "./map-style";

describe("nomsEnFrancais", () => {
  it("remplace le nom anglais par le nom français dans les libellés", () => {
    const style = {
      version: 8,
      layers: [
        {
          id: "label_country",
          type: "symbol",
          layout: {
            "text-field": ["coalesce", ["get", "name_en"], ["get", "name"]],
            "text-font": ["Noto Sans Bold"],
          },
        },
        { id: "water", type: "fill", paint: { "fill-color": "#aad" } },
      ],
    };
    const out = nomsEnFrancais(style);
    expect(out.layers[0].layout?.["text-field"]).toEqual([
      "coalesce",
      ["get", "name:fr"],
      ["get", "name"],
    ]);
    expect(out.layers[1]).toEqual(style.layers[1]);
  });

  it("traite aussi les expressions imbriquées et la forme name:en", () => {
    const style = {
      layers: [
        {
          id: "x",
          layout: {
            "text-field": [
              "case",
              ["has", "name:nonlatin"],
              ["concat", ["get", "name:latin"], "\n", ["get", "name:nonlatin"]],
              ["coalesce", ["get", "name:en"], ["get", "name"]],
            ],
          },
        },
      ],
    };
    const tf = nomsEnFrancais(style).layers[0].layout?.["text-field"];
    expect(JSON.stringify(tf)).toContain('["get","name:fr"]');
    expect(JSON.stringify(tf)).not.toContain("name:en");
  });

  it("ne modifie pas l'objet reçu", () => {
    const style = {
      layers: [{ id: "x", layout: { "text-field": ["get", "name_en"] } }],
    };
    nomsEnFrancais(style);
    expect(style.layers[0].layout["text-field"]).toEqual(["get", "name_en"]);
  });
});

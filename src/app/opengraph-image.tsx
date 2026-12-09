import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Carto Super-Espèces — GRAINE Hauts-de-France";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "linear-gradient(135deg, #2f7d3a 0%, #217179 50%, #b3833f 100%)",
          color: "white",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "white",
              color: "#217179",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            SE
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 22, opacity: 0.9 }}>Super-Espèces</div>
            <div style={{ fontSize: 16, opacity: 0.75 }}>
              GRAINE Hauts-de-France
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            La carte des parcours
            <br />
            éducatifs Super-Espèces
          </div>
          <div style={{ fontSize: 28, opacity: 0.9, maxWidth: 980 }}>
            Faune, flore, fonge — partout en Hauts-de-France, des jeunes
            documentent le vivant qui les entoure.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            opacity: 0.85,
          }}
        >
          <div>cartographie.grainehdf.fr</div>
          <div>Stratégie Nationale Biodiversité 2030</div>
        </div>
      </div>
    ),
    size,
  );
}

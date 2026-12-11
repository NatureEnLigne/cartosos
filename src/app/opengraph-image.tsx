import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SOS Serpents, tortues, grenouilles : trouver une structure près de chez vous";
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
          background: "linear-gradient(135deg, #445733 0%, #708957 100%)",
          color: "white",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, opacity: 0.9, letterSpacing: 2 }}>
          SOCIÉTÉ HERPÉTOLOGIQUE DE FRANCE
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 84,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-2px",
            }}
          >
            <span style={{ color: "#ddaf58" }}>SOS</span>
            <span>Serpents, tortues, grenouilles</span>
          </div>
          <div style={{ fontSize: 32, opacity: 0.92, maxWidth: 980 }}>
            Contacts SOS et centres de soins de la faune sauvage près de chez vous.
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 22, opacity: 0.85 }}>sosserpentstortuesgrenouilles.org</div>
      </div>
    ),
    size,
  );
}

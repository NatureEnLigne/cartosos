import { NextResponse } from "next/server";

import { nomsEnFrancais } from "@/lib/map-style";

/** Fond par défaut : OpenStreetMap via OpenFreeMap, gratuit, sans clé ni quota. */
const OPENFREEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
/** Facultatif : avec MAPTILER_API_KEY, on bascule sur Maptiler (clé gardée côté serveur). */
const MAPTILER_STYLE = "streets-v2";

export const revalidate = 3600;

export async function GET() {
  const key = process.env.MAPTILER_API_KEY?.trim();
  const upstream = key
    ? `https://api.maptiler.com/maps/${MAPTILER_STYLE}/style.json?key=${key}`
    : OPENFREEMAP_STYLE;

  const res = await fetch(upstream, { next: { revalidate: 3600 } });
  if (!res.ok) {
    return NextResponse.json({ error: "Fond de carte indisponible" }, { status: 502 });
  }
  const style = await res.json();

  return NextResponse.json(key ? style : nomsEnFrancais(style), {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}

import { NextResponse } from "next/server";

const MAPTILER_STYLE = "streets-v2";
const DEMOTILES_URL = "https://demotiles.maplibre.org/style.json";

export const revalidate = 3600;

export async function GET() {
  const key = process.env.MAPTILER_API_KEY;

  if (!key) {
    const res = await fetch(DEMOTILES_URL, { next: { revalidate: 86400 } });
    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch fallback style" },
        { status: 502 },
      );
    }
    const json = await res.json();
    return NextResponse.json(json, {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    });
  }

  const upstream = `https://api.maptiler.com/maps/${MAPTILER_STYLE}/style.json?key=${key}`;
  const res = await fetch(upstream, { next: { revalidate: 3600 } });
  if (!res.ok) {
    return NextResponse.json(
      { error: "Failed to fetch Maptiler style" },
      { status: 502 },
    );
  }
  const json = await res.json();
  return NextResponse.json(json, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}

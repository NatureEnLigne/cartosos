import type { MetadataRoute } from "next";

import { loadAllParcours } from "@/lib/parcours";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const home: MetadataRoute.Sitemap[number] = {
    url: `${SITE_URL}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 1,
  };
  const parcours = loadAllParcours().map((p) => ({
    url: `${SITE_URL}/parcours/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [home, ...parcours];
}

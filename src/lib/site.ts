const FALLBACK = "https://carto-superespeces.netlify.app";

function readSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const netlify = process.env.URL?.trim();
  if (netlify) return netlify.replace(/\/$/, "");

  const deployPrime = process.env.DEPLOY_PRIME_URL?.trim();
  if (deployPrime) return deployPrime.replace(/\/$/, "");

  return FALLBACK;
}

export const SITE_URL = readSiteUrl();
export const SITE_NAME = "Carto Super-Espèces";
export const SITE_DESCRIPTION =
  "Carte interactive des parcours éducatifs Super-Espèces pilotés par le GRAINE Hauts-de-France.";
export const SITE_LOCALE = "fr_FR";

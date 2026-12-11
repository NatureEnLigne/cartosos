/** Adresse provisoire, à remplacer par NEXT_PUBLIC_SITE_URL une fois le domaine choisi. */
const FALLBACK = "https://carto-sos-shf.netlify.app";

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
export const SITE_NAME = "SOS Serpents, tortues, grenouilles";
export const SITE_ORG = "Société herpétologique de France";
export const SITE_DESCRIPTION =
  "Un serpent, une tortue ou une grenouille chez vous ? Trouvez le contact SOS ou le centre de soins de la faune sauvage le plus proche, sur la carte du réseau SOS Serpents, tortues, grenouilles de la Société herpétologique de France.";
export const SOS_URL = "https://sosserpentstortuesgrenouilles.org/";
export const SITE_LOCALE = "fr_FR";

/**
 * Code du compte GoatCounter (compteur de visites sans cookie), par exemple
 * « sos-shf » pour https://sos-shf.goatcounter.com. Vide = pas de comptage.
 */
export const GOATCOUNTER_CODE = (() => {
  const code = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE?.trim() ?? "";
  return /^[a-z0-9-]+$/.test(code) ? code : "";
})();

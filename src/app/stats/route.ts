import { GOATCOUNTER_CODE } from "@/lib/site";

/**
 * Point d'entrée des statistiques de fréquentation, lié depuis l'admin :
 * renvoie vers le tableau de bord GoatCounter du site. Passer par cette
 * adresse évite d'écrire le nom du compte en dur dans l'admin.
 */
export function GET() {
  if (!GOATCOUNTER_CODE) {
    return new Response(
      "Statistiques non configurées : renseigner NEXT_PUBLIC_GOATCOUNTER_CODE dans les variables d'environnement Netlify, puis redéployer.",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }
  return Response.redirect(`https://${GOATCOUNTER_CODE}.goatcounter.com/`, 302);
}

"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type GoatCounterApi = { count: (vars: { path: string }) => void };

declare global {
  interface Window {
    goatcounter?: GoatCounterApi;
  }
}

function count(path: string) {
  window.goatcounter?.count({ path });
}

/**
 * Compteur de visites GoatCounter : sans cookie ni donnée personnelle, il ne
 * demande pas de bandeau de consentement. Le comptage automatique est coupé
 * (`no_onload`) pour compter nous-mêmes chaque page, y compris quand on passe
 * de la carte à une fiche sans recharger.
 */
export function GoatCounter({ code }: { code: string }) {
  const pathname = usePathname();

  // Au premier rendu le script n'est pas encore chargé : `onLoad` compte la
  // page d'arrivée, cet effet compte les navigations suivantes.
  useEffect(() => {
    count(pathname);
  }, [pathname]);

  return (
    <Script
      src="https://gc.zgo.at/count.js"
      strategy="afterInteractive"
      data-goatcounter={`https://${code}.goatcounter.com/count`}
      data-goatcounter-settings='{"no_onload": true}'
      onLoad={() => count(window.location.pathname)}
    />
  );
}

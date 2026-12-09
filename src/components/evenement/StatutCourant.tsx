"use client";

import { useSyncExternalStore } from "react";

import { StatutBadge } from "@/components/evenement/Badges";
import { deriveStatut, todayInParis } from "@/lib/dates";

const noSubscription = () => () => {};

/**
 * La fiche est générée une fois au build : un statut calculé à ce moment-là
 * serait faux quelques jours plus tard. Le badge est donc calculé dans le
 * navigateur avec la date du jour ; côté serveur, rien n'est rendu.
 */
export function StatutCourant({
  dateDebut,
  dateFin,
  className,
}: {
  dateDebut: string;
  dateFin?: string;
  className?: string;
}) {
  const today = useSyncExternalStore(noSubscription, todayInParis, () => null);
  if (!today) return null;
  return <StatutBadge statut={deriveStatut(dateDebut, dateFin, today)} className={className} />;
}

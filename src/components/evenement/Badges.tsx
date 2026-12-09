import { Badge } from "@/components/ui/badge";
import { FALLBACK_COLOR } from "@/components/map/typeColors";
import { STATUT_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Statut, TypeEvenement } from "@/types/evenement";

export function TypeBadge({
  type,
  className,
}: {
  type?: TypeEvenement;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn("gap-1.5 border-zinc-200 bg-white text-zinc-800", className)}
    >
      <span
        aria-hidden
        className="inline-block size-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: type?.couleur ?? FALLBACK_COLOR }}
      />
      {type?.libelle ?? "Événement"}
    </Badge>
  );
}

const STATUT_CLASSES: Record<Statut, string> = {
  "a-venir": "bg-shf-soft text-shf-foret",
  "en-cours": "bg-shf-foret text-white",
  passe: "bg-zinc-200 text-zinc-700",
};

export function StatutBadge({
  statut,
  className,
}: {
  statut: Statut;
  className?: string;
}) {
  return (
    <Badge className={cn(STATUT_CLASSES[statut], className)}>
      {STATUT_LABELS[statut]}
    </Badge>
  );
}

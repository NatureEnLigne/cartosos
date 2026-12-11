import { CATEGORIE_COULEURS, CATEGORIE_LABELS, ESPECE_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Categorie, Espece } from "@/types/structure";

/** Type de structure, avec la pastille de la couleur du point sur la carte. */
export function CategorieBadge({
  categorie,
  className,
}: {
  categorie: Categorie;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-sos-clair px-2.5 py-0.5 text-[12px] font-semibold leading-5 text-zinc-800",
        className,
      )}
    >
      <span
        aria-hidden
        className="inline-block size-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: CATEGORIE_COULEURS[categorie] }}
      />
      {CATEGORIE_LABELS[categorie]}
    </span>
  );
}

export function EspecesListe({
  especes,
  className,
}: {
  especes: Espece[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {especes.map((e) => (
        <li
          key={e}
          className="rounded-full border border-sos-vert/35 bg-white px-2.5 py-0.5 text-[12px] font-medium leading-5 text-sos-olive"
        >
          {ESPECE_LABELS[e]}
        </li>
      ))}
    </ul>
  );
}

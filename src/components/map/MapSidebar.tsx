"use client";

import { FilterBar } from "@/components/filters/FilterBar";
import type { FilterOptions, FilterState } from "@/lib/filters";
import type { TypeEvenement } from "@/types/evenement";

export type SidebarProps = {
  filterState: FilterState;
  options: FilterOptions;
  onFiltersChange: (next: FilterState) => void;
  types: TypeEvenement[];
  structureNames: Record<string, string>;
  filteredCount: number;
  totalPasses: number;
  /** Intégration en iframe : la page hôte porte déjà le titre, on le retire. */
  compact?: boolean;
  /** Le titre principal n'existe qu'une fois dans la page : la version
   *  mobile est rendue dans un dialogue, donc en <p> plutôt qu'en <h1>. */
  headingLevel?: "h1" | "p";
};

/**
 * Contenu de la colonne de gauche, partagé entre l'aside du desktop et le
 * panneau plein écran du mobile. Le composant est volontairement sans état :
 * MapShell reste la seule source de vérité des filtres.
 */
export function MapSidebar({ compact = false, headingLevel = "h1", ...props }: SidebarProps) {
  const Heading = headingLevel;

  return (
    <>
      {compact ? (
        <Heading className="sr-only">Carte des événements SOS Serpents, tortues, grenouilles</Heading>
      ) : (
        <header className="border-b border-shf-vert/15 bg-gradient-to-br from-shf-soft via-white to-shf-paper px-6 pb-5 pt-6">
          <a
            href="https://lashf.org"
            target="_blank"
            rel="noreferrer"
            className="text-[12px] font-medium uppercase tracking-[0.14em] text-shf-foret underline-offset-2 hover:underline"
          >
            Société herpétologique de France
          </a>
          <Heading className="mt-2 font-serif text-[27px] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-900">
            <span className="text-shf-brique">SOS</span> Serpents, tortues,
            grenouilles
          </Heading>
          <p className="mt-2 text-[14px] leading-snug text-zinc-600">
            Sorties, conférences et animations du réseau SOS près de chez vous.
          </p>
        </header>
      )}

      {/* Sur desktop cette zone est le seul élément défilant, en-tête et pied
          restant épinglés. En mobile c'est le panneau entier qui défile. */}
      <div className="cse-sidebar-scroll flex flex-1 flex-col overflow-visible bg-gradient-to-br from-shf-soft via-white to-shf-paper md:overflow-y-auto md:overscroll-contain">
        <section className="px-6 py-4">
          <h2 className="mb-3 font-serif text-[20px] font-medium leading-tight text-shf-foret">
            Filtres
          </h2>
          <FilterBar
            state={props.filterState}
            options={props.options}
            onChange={props.onFiltersChange}
            types={props.types}
            structureNames={props.structureNames}
            filteredCount={props.filteredCount}
            totalPasses={props.totalPasses}
          />
        </section>
      </div>

      <footer className="border-t border-shf-vert/15 bg-gradient-to-br from-shf-soft via-white to-shf-paper px-6 py-3">
        <div className="flex items-center justify-center gap-3">
          <a
            href="https://natureenligne.fr/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nature en Ligne"
            className="block shrink-0 transition-opacity hover:opacity-75"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/logo-nel-rondblc.svg" alt="" className="h-10 w-auto" />
          </a>
          <p className="text-[13px] leading-snug text-zinc-600">
            Réalisation{" "}
            <a
              href="https://natureenligne.fr/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-900 underline-offset-2 hover:underline"
            >
              Nature en Ligne
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}

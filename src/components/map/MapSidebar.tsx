"use client";

import { FilterBar } from "@/components/filters/FilterBar";
import type { FilterState } from "@/lib/filters";
import { CATEGORIE_COULEURS } from "@/lib/labels";
import { SOS_URL } from "@/lib/site";

export type SidebarProps = {
  filterState: FilterState;
  regions: string[];
  onFiltersChange: (next: FilterState) => void;
  filteredCount: number;
  /** Intégration en iframe : la page hôte porte déjà le titre, on le retire. */
  compact?: boolean;
  /** Le titre principal n'existe qu'une fois dans la page : la version
   *  mobile est rendue dans un dialogue, donc en <p> plutôt qu'en <h1>. */
  headingLevel?: "h1" | "p";
};

/** Terme du texte d'accueil repris en couleur, comme dans la légende. */
function Repere({ couleur, children }: { couleur: string; children: React.ReactNode }) {
  return (
    <strong className="font-semibold text-zinc-900">
      <span
        aria-hidden
        className="mr-1 inline-block size-2.5 rounded-full align-[0.05em]"
        style={{ backgroundColor: couleur }}
      />
      {children}
    </strong>
  );
}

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
        <Heading className="sr-only">
          Carte des structures SOS Serpents, tortues, grenouilles
        </Heading>
      ) : (
        <header className="border-b border-zinc-200 bg-white px-6 pb-4 pt-5 text-center">
          <a
            href={SOS_URL}
            target="_blank"
            rel="noreferrer"
            className="mx-auto block w-fit transition-opacity hover:opacity-80"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logos/shf-logo-vert.png"
              alt="Société herpétologique de France"
              width={600}
              height={334}
              className="h-[112px] w-auto"
            />
          </a>
          <Heading className="mt-3 text-balance font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.01em] text-zinc-900">
            <span className="text-sos-vert">SOS</span> Serpents, tortues, grenouilles
          </Heading>
        </header>
      )}

      {/* Sur desktop cette zone est le seul élément défilant, en-tête et pied
          restant épinglés. En mobile c'est le panneau entier qui défile. */}
      <div className="cse-sidebar-scroll flex flex-1 flex-col overflow-visible bg-white md:overflow-y-auto md:overscroll-contain">
        <section className="space-y-2.5 px-6 pt-4 text-[14px] leading-[1.55] text-zinc-700">
          <p>
            Vous avez trouvé un serpent, une tortue ou une grenouille et avez
            besoin de conseils ? Consultez notre carte interactive pour
            identifier la structure ressource la plus proche de chez vous.
          </p>
          <p>
            Si l&apos;animal se trouve dans votre jardin ou votre habitation,
            les{" "}
            <Repere couleur={CATEGORIE_COULEURS["contact-sos"]}>contacts SOS</Repere>{" "}
            sont là pour vous accompagner. En revanche, s&apos;il est blessé,
            contactez directement un{" "}
            <Repere couleur={CATEGORIE_COULEURS["centre-de-soins"]}>
              centre de soins de la faune sauvage
            </Repere>
            .
          </p>
        </section>

        <section className="px-6 pb-5 pt-5">
          <h2 className="mb-3 font-display text-[17px] font-semibold leading-tight text-sos-olive">
            Rechercher une structure
          </h2>
          <FilterBar
            state={props.filterState}
            regions={props.regions}
            onChange={props.onFiltersChange}
            filteredCount={props.filteredCount}
          />
        </section>
      </div>

      <footer className="border-t border-zinc-200 bg-sos-papier px-6 py-3">
        <div className="flex items-center justify-center gap-3">
          <a
            href="https://natureenligne.fr/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nature en Ligne"
            className="block shrink-0 transition-opacity hover:opacity-75"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/logo-nel-rondblc.svg" alt="" className="h-9 w-auto" />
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

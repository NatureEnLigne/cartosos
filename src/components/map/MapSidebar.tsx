"use client";

import { FilterBar } from "@/components/filters/FilterBar";
import {
  COLOR_MODES,
  COLOR_MODE_LABELS,
  type ColorMode,
} from "@/components/map/colorMode";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FilterOptions, FilterState } from "@/lib/filters";

type Props = {
  filterState: FilterState;
  options: FilterOptions;
  onFiltersChange: (next: FilterState) => void;
  colorMode: ColorMode;
  onColorModeChange: (next: ColorMode) => void;
  totalCount: number;
  filteredCount: number;
  filteredEffectif: number;
  /** Le titre principal n'existe qu'une fois dans la page : la version
   *  mobile est rendue dans un dialogue, donc en <p> plutôt qu'en <h1>. */
  headingLevel?: "h1" | "p";
};

/**
 * Contenu de la colonne de gauche, partagé entre l'aside du desktop et le
 * panneau plein écran du mobile. Le composant est volontairement sans état :
 * MapShell reste la seule source de vérité des filtres et de la coloration.
 */
export function MapSidebar({
  filterState,
  options,
  onFiltersChange,
  colorMode,
  onColorModeChange,
  totalCount,
  filteredCount,
  filteredEffectif,
  headingLevel = "h1",
}: Props) {
  const Heading = headingLevel;

  return (
    <>
      <header className="flex flex-col items-center gap-2 border-b border-super-vert/15 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-6 pb-4 pt-5 text-center">
        <a
          href="https://grainehdf.fr/super-especes/"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="/logos/logo-superespeces.png"
            alt="Super-Espèces"
            className="h-32 w-auto md:h-44"
          />
        </a>
        <div className="space-y-0.5">
          <Heading className="font-serif text-[26px] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-900">
            Cartographie
          </Heading>
          <a
            href="https://grainehdf.fr"
            target="_blank"
            rel="noreferrer"
            className="font-serif text-[13px] text-super-vert-deep underline decoration-super-vert-deep/30 underline-offset-2 hover:text-super-vert-deep/80"
          >
            GRAINE Hauts-de-France
          </a>
        </div>
      </header>

      {/* Sur desktop cette zone est le seul élément défilant, en-tête et pied
          restant épinglés. En mobile c'est le panneau entier qui défile :
          garder le logo épinglé y coûterait la moitié de l'écran. */}
      <div className="cse-sidebar-scroll flex flex-1 flex-col overflow-visible bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper md:overflow-y-auto md:overscroll-contain">
        <section className="border-b border-super-vert/15 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-6 py-4">
          <h2 className="mb-3 font-serif text-[20px] font-medium leading-tight text-super-vert-deep">
            Filtres
          </h2>
          <FilterBar
            state={filterState}
            options={options}
            onChange={onFiltersChange}
            totalCount={totalCount}
            filteredCount={filteredCount}
            filteredEffectif={filteredEffectif}
          />
        </section>

        <section className="flex-1 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-6 py-4">
          <h2 className="mb-3 font-serif text-[20px] font-medium leading-tight text-super-vert-deep">
            Coloration sur la carte
          </h2>
          <Select
            value={colorMode}
            onValueChange={(v) => onColorModeChange(v as ColorMode)}
          >
            <SelectTrigger className="h-9 w-full text-sm">
              <SelectValue>
                {(value: ColorMode) => COLOR_MODE_LABELS[value]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {COLOR_MODES.map((m) => (
                <SelectItem key={m} value={m}>
                  {COLOR_MODE_LABELS[m]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </section>
      </div>

      <footer className="border-t border-super-vert/15 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-6 py-4">
        <div className="flex items-center justify-center gap-3">
          <a
            href="https://natureenligne.fr/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Nature en Ligne"
            className="block shrink-0 transition-opacity hover:opacity-75"
          >
            <img
              src="/logos/logo-nel-rondblc.svg"
              alt="Nature en Ligne"
              className="h-12 w-auto"
            />
          </a>
          <p className="text-sm leading-snug text-zinc-600">
            Une production{" "}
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

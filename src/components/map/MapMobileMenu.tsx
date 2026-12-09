"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { MapSidebar } from "@/components/map/MapSidebar";
import type { ColorMode } from "@/components/map/colorMode";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  countActiveFilters,
  type FilterOptions,
  type FilterState,
} from "@/lib/filters";

type Props = {
  filterState: FilterState;
  options: FilterOptions;
  onFiltersChange: (next: FilterState) => void;
  colorMode: ColorMode;
  onColorModeChange: (next: ColorMode) => void;
  totalCount: number;
  filteredCount: number;
  filteredEffectif: number;
};

/**
 * Menu plein écran du mobile. En dessous de `md` la colonne de gauche est
 * masquée pour laisser la carte occuper tout l'écran ; ce bouton flottant la
 * rouvre dans un dialogue plein écran. La pastille rappelle combien de
 * filtres restent actifs une fois le menu replié.
 */
export function MapMobileMenu(props: Props) {
  const [open, setOpen] = useState(false);
  const activeCount = countActiveFilters(props.filterState);

  // Le panneau est masqué en `md:hidden` mais reste monté dans un portail :
  // sans cette fermeture, passer en paysage au-delà de 768px laisserait le
  // focus piégé dans un dialogue devenu invisible.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      if (mq.matches) setOpen(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="absolute left-3 top-3 z-20 flex size-11 items-center justify-center rounded-full border border-super-vert/25 bg-white text-super-vert-deep shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_12px_24px_-12px_rgba(20,33,28,0.35)] transition-colors hover:bg-super-vert-soft md:hidden"
        aria-label="Ouvrir le menu et les filtres"
      >
        <Menu className="size-5" aria-hidden="true" />
        {activeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-super-vert-deep px-1.5 text-[11px] font-semibold leading-5 text-white tabular-nums">
            {activeCount}
            <span className="sr-only">
              {activeCount > 1 ? " filtres actifs" : " filtre actif"}
            </span>
          </span>
        )}
      </SheetTrigger>

      <SheetContent
        side="left"
        showCloseButton={false}
        className="block overflow-y-auto overscroll-contain bg-white p-0 data-[side=left]:w-full data-[side=left]:sm:max-w-none md:hidden"
      >
        <SheetTitle className="sr-only">Menu et filtres</SheetTitle>
        <SheetClose
          className="fixed right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full border border-super-vert/25 bg-white text-super-vert-deep shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_12px_24px_-12px_rgba(20,33,28,0.35)] transition-colors hover:bg-super-vert-soft"
          aria-label="Fermer le menu"
        >
          <X className="size-5" aria-hidden="true" />
        </SheetClose>
        <MapSidebar {...props} headingLevel="p" />
      </SheetContent>
    </Sheet>
  );
}

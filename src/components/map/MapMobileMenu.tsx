"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { MapSidebar, type SidebarProps } from "@/components/map/MapSidebar";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { countActiveFilters } from "@/lib/filters";

/**
 * Menu plein écran du mobile. En dessous de `md` la colonne de gauche est
 * masquée pour laisser la carte occuper tout l'écran ; ce bouton flottant la
 * rouvre dans un dialogue plein écran. La pastille rappelle combien de
 * filtres restent actifs une fois le menu replié.
 */
export function MapMobileMenu(props: SidebarProps) {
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
        className="absolute left-3 top-3 z-20 flex h-11 items-center gap-2 rounded-full border border-sos-vert/35 bg-white px-4 text-[14px] font-medium text-sos-olive shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_12px_24px_-12px_rgba(20,33,28,0.35)] transition-colors hover:bg-sos-clair md:hidden"
        aria-label="Ouvrir les filtres"
      >
        <Menu className="size-5" aria-hidden="true" />
        Filtres
        {activeCount > 0 && (
          <span className="flex min-w-5 items-center justify-center rounded-full bg-sos-olive px-1.5 text-[11px] font-semibold leading-5 text-white tabular-nums">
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
        className="flex flex-col overflow-y-auto overscroll-contain bg-white p-0 data-[side=left]:w-full data-[side=left]:sm:max-w-none md:hidden"
      >
        <SheetTitle className="sr-only">Filtres</SheetTitle>
        <SheetClose
          className="fixed right-3 top-3 z-10 flex size-10 items-center justify-center rounded-full border border-sos-vert/35 bg-white text-sos-olive shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_12px_24px_-12px_rgba(20,33,28,0.35)] transition-colors hover:bg-sos-clair"
          aria-label="Fermer les filtres"
        >
          <X className="size-5" aria-hidden="true" />
        </SheetClose>
        <MapSidebar {...props} headingLevel="p" />
        <div className="sticky bottom-0 border-t border-zinc-200 bg-white p-3">
          <SheetClose className="h-11 w-full rounded-full bg-sos-bleu text-[15px] font-bold text-white transition-colors hover:bg-sos-olive">
            Voir la carte
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

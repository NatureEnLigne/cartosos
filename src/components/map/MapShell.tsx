"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";

import { MapLegend } from "@/components/map/MapLegend";
import { MapMobileMenu } from "@/components/map/MapMobileMenu";
import { MapSidebar } from "@/components/map/MapSidebar";
import { MapView } from "@/components/map/MapView";
import { type ColorMode } from "@/components/map/colorMode";
import {
  FILTER_PARAM_KEYS,
  type FilterOptions,
  type FilterState,
  filterParcours,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  sumEffectif,
} from "@/lib/filters";
import type { ParcoursDerived } from "@/types/parcours";

type Props = {
  parcours: ParcoursDerived[];
  options: FilterOptions;
  embed?: boolean;
};

export function MapShell({ parcours, options, embed = false }: Props) {
  const [colorMode, setColorMode] = useState<ColorMode>("thematique");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filterState = useMemo<FilterState>(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const filtered = useMemo(
    () => filterParcours(parcours, filterState),
    [parcours, filterState],
  );

  const onFiltersChange = useCallback(
    (next: FilterState) => {
      const params = serializeFiltersToSearchParams(next);
      const current = new URLSearchParams(searchParams.toString());
      const filterKeys = new Set<string>(Object.values(FILTER_PARAM_KEYS));
      // On copie d'abord les clés à retirer : muter `current` pendant que
      // `forEach` itère dessus fait sauter une entrée sur deux (le
      // ré-indexage interne de URLSearchParams après chaque delete décale
      // le curseur de l'itérateur), ce qui laissait des filtres bloqués
      // dans l'URL dès que plusieurs facettes étaient actives.
      for (const key of Array.from(current.keys())) {
        if (filterKeys.has(key)) current.delete(key);
      }
      params.forEach((value, key) => current.set(key, value));
      const qs = current.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  if (embed) {
    return (
      <div className="absolute inset-0">
        <MapView parcours={filtered} colorMode={colorMode} />
        <MapLegend mode={colorMode} />
      </div>
    );
  }

  const sidebarProps = {
    filterState,
    options,
    onFiltersChange,
    colorMode,
    onColorModeChange: setColorMode,
    totalCount: parcours.length,
    filteredCount: filtered.length,
    filteredEffectif: sumEffectif(filtered),
  };

  return (
    <div className="absolute inset-0 flex">
      {/* En dessous de `md` la colonne disparaît : la carte prend tout
          l'écran et le même contenu est servi par MapMobileMenu. */}
      <aside className="hidden h-full w-[300px] shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
        <MapSidebar {...sidebarProps} />
      </aside>

      <div className="relative flex-1">
        <MapView parcours={filtered} colorMode={colorMode} />
        <MapLegend mode={colorMode} />
        <MapMobileMenu {...sidebarProps} />
      </div>
    </div>
  );
}

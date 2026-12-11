"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import { MapLegend } from "@/components/map/MapLegend";
import { MapMobileMenu } from "@/components/map/MapMobileMenu";
import { MapSidebar, type SidebarProps } from "@/components/map/MapSidebar";
import { MapView } from "@/components/map/MapView";
import {
  FILTER_PARAM_KEYS,
  type FilterState,
  filterStructures,
  parseFiltersFromSearchParams,
  regionsPresentes,
  serializeFiltersToSearchParams,
} from "@/lib/filters";
import type { Structure } from "@/types/structure";

type Props = {
  structures: Structure[];
  embed?: boolean;
};

export function MapShell({ structures, embed = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filterState = useMemo<FilterState>(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const regions = useMemo(() => regionsPresentes(structures), [structures]);

  const filtered = useMemo(
    () => filterStructures(structures, filterState),
    [structures, filterState],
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

  const sidebarProps: SidebarProps = {
    filterState,
    regions,
    onFiltersChange,
    filteredCount: filtered.length,
    compact: embed,
  };

  return (
    <div className="absolute inset-0 flex">
      {/* En dessous de `md` la colonne disparaît : la carte prend tout
          l'écran et le même contenu est servi par MapMobileMenu. */}
      <aside className="hidden h-full w-[320px] shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
        <MapSidebar {...sidebarProps} />
      </aside>

      <div className="relative flex-1">
        <MapView
          structures={filtered}
          embed={embed}
          // La carte se recadre sur les résultats quand la région change.
          cadrage={filterState.regions.join(",")}
        />
        <MapLegend />
        <MapMobileMenu {...sidebarProps} />
      </div>
    </div>
  );
}

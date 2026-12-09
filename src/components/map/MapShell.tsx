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
  extractFilterOptions,
  filterEvenements,
  parseFiltersFromSearchParams,
  selonPeriode,
  serializeFiltersToSearchParams,
} from "@/lib/filters";
import type { EvenementCarte, TypeEvenement } from "@/types/evenement";

type Props = {
  evenements: EvenementCarte[];
  types: TypeEvenement[];
  /** Date du jour (AAAA-MM-JJ, heure de Paris) calculée par le serveur à la
   *  requête : serveur et navigateur partagent ainsi le même « aujourd'hui ». */
  today: string;
  embed?: boolean;
};

export function MapShell({ evenements, types, today, embed = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filterState = useMemo<FilterState>(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  // Les choix proposés dans les filtres ne portent que sur la période
  // affichée : proposer un mois déjà passé quand les événements passés sont
  // masqués mènerait à une carte vide.
  const options = useMemo(
    () => extractFilterOptions(selonPeriode(evenements, filterState.passes, today)),
    [evenements, filterState.passes, today],
  );

  const filtered = useMemo(
    () => filterEvenements(evenements, filterState, today),
    [evenements, filterState, today],
  );

  const totalPasses = useMemo(
    () => evenements.length - selonPeriode(evenements, false, today).length,
    [evenements, today],
  );

  const structureNames = useMemo(() => {
    const m: Record<string, string> = {};
    for (const e of evenements) {
      if (e.organisateur) m[e.organisateur.slug] = e.organisateur.nom;
    }
    return m;
  }, [evenements]);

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
    options,
    onFiltersChange,
    types,
    structureNames,
    filteredCount: filtered.length,
    totalPasses,
    compact: embed,
  };

  return (
    <div className="absolute inset-0 flex">
      {/* En dessous de `md` la colonne disparaît : la carte prend tout
          l'écran et le même contenu est servi par MapMobileMenu. */}
      <aside className="hidden h-full w-[300px] shrink-0 flex-col border-r border-zinc-200 bg-white md:flex">
        <MapSidebar {...sidebarProps} />
      </aside>

      <div className="relative flex-1">
        <MapView evenements={filtered} types={types} today={today} embed={embed} />
        <MapLegend types={types} showPasses={filterState.passes} />
        <MapMobileMenu {...sidebarProps} />
      </div>
    </div>
  );
}

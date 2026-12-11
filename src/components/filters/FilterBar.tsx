"use client";

import { X } from "lucide-react";

import { ChipToggleGroup } from "@/components/filters/ChipToggleGroup";
import { MultiSelectPopover } from "@/components/filters/MultiSelectPopover";
import { Button } from "@/components/ui/button";
import { emptyFilters, isFiltersEmpty, type FilterState } from "@/lib/filters";
import {
  CATEGORIE_COULEURS,
  CATEGORIE_LABELS,
  ESPECE_LABELS,
  REGION_LABELS,
  pluriel,
} from "@/lib/labels";
import { CATEGORIES, ESPECES, type Region } from "@/types/structure";

type Props = {
  state: FilterState;
  /** Régions où intervient au moins une structure. */
  regions: string[];
  onChange: (next: FilterState) => void;
  filteredCount: number;
};

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

function FilterLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-[13px] font-semibold text-zinc-900">{children}</p>;
}

export function FilterBar({ state, regions, onChange, filteredCount }: Props) {
  const update = <K extends keyof FilterState>(key: K, next: FilterState[K]) =>
    onChange({ ...state, [key]: next });

  // Une région choisie reste proposée même si plus aucune structure n'y
  // intervient (lien partagé ancien) : sinon on ne pourrait plus la décocher.
  const regionOptions = Array.from(new Set([...regions, ...state.regions])).map((r) => ({
    value: r,
    label: REGION_LABELS[r as Region] ?? r,
  }));

  return (
    <div className="flex flex-col gap-4">
      <div>
        <FilterLabel>Région</FilterLabel>
        <MultiSelectPopover<string>
          label={
            state.regions.length === 0
              ? "Toutes les régions"
              : state.regions.length === 1
                ? (REGION_LABELS[state.regions[0] as Region] ?? state.regions[0])
                : `${state.regions.length} régions`
          }
          showCount={false}
          className="h-9 w-full text-sm"
          options={regionOptions}
          selected={state.regions}
          onToggle={(v) => update("regions", toggle(state.regions, v))}
          searchPlaceholder="Rechercher une région…"
        />
      </div>

      <div>
        <FilterLabel>Type de structure</FilterLabel>
        <ChipToggleGroup
          ariaLabel="Type de structure"
          options={CATEGORIES.map((c) => ({
            value: c,
            label: CATEGORIE_LABELS[c],
            color: CATEGORIE_COULEURS[c],
          }))}
          selected={state.categories}
          onToggle={(v) => update("categories", toggle(state.categories, v))}
        />
      </div>

      <div>
        <FilterLabel>Animal concerné</FilterLabel>
        <ChipToggleGroup
          ariaLabel="Animal concerné"
          options={ESPECES.map((e) => ({ value: e, label: ESPECE_LABELS[e] }))}
          selected={state.especes}
          onToggle={(v) => update("especes", toggle(state.especes, v))}
        />
      </div>

      <div
        className="rounded-2xl bg-sos-clair px-4 py-3 text-center"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="flex items-baseline justify-center gap-2 leading-none">
          <span className="font-display text-[30px] font-semibold tabular-nums text-sos-olive">
            {filteredCount}
          </span>
          <span className="text-[15px] text-zinc-700">
            {pluriel(filteredCount, "structure")} sur la carte
          </span>
        </p>
        {filteredCount === 0 && (
          <p className="mt-2 text-[13px] leading-snug text-zinc-700">
            Aucune structure ne correspond à ces filtres.
          </p>
        )}
      </div>

      {!isFiltersEmpty(state) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(emptyFilters())}
          className="-mt-2 self-end"
        >
          <X />
          Réinitialiser les filtres
        </Button>
      )}
    </div>
  );
}

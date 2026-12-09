"use client";

import { X } from "lucide-react";

import { MultiSelectPopover } from "@/components/filters/MultiSelectPopover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatMois } from "@/lib/dates";
import {
  emptyFilters,
  isFiltersEmpty,
  type FilterOptions,
  type FilterState,
} from "@/lib/filters";
import { departementLabel, pluriel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { TypeEvenement } from "@/types/evenement";

type Props = {
  state: FilterState;
  options: FilterOptions;
  onChange: (next: FilterState) => void;
  types: TypeEvenement[];
  structureNames: Record<string, string>;
  filteredCount: number;
  totalPasses: number;
};

type ListKey = Exclude<keyof FilterState, "passes">;

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function FilterBar({
  state,
  options,
  onChange,
  types,
  structureNames,
  filteredCount,
  totalPasses,
}: Props) {
  const hasFilters = !isFiltersEmpty(state);
  const hasListFilters = state.types.length + state.structures.length + state.departements.length + state.mois.length > 0;

  const update = <K extends keyof FilterState>(key: K, next: FilterState[K]) =>
    onChange({ ...state, [key]: next });

  // Une valeur choisie reste proposée même si elle sort de la période
  // affichée (lien partagé, bascule des événements passés) : sinon on ne
  // pourrait plus la décocher.
  const withSelected = (key: ListKey) =>
    Array.from(new Set([...options[key], ...state[key]]));

  const typeOrder = new Map(types.map((t, i) => [t.id, i]));
  const typeLabel = new Map(types.map((t) => [t.id, t.libelle]));

  const triggerClass = "w-full h-9 text-sm";

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5">
        <MultiSelectPopover<string>
          label="Type d'événement"
          className={triggerClass}
          options={withSelected("types")
            .sort((a, b) => (typeOrder.get(a) ?? 99) - (typeOrder.get(b) ?? 99))
            .map((id) => ({ value: id, label: typeLabel.get(id) ?? id }))}
          selected={state.types}
          onToggle={(v) => update("types", toggle(state.types, v))}
        />
        <MultiSelectPopover<string>
          label="Mois"
          className={triggerClass}
          options={withSelected("mois")
            .sort()
            .map((m) => ({ value: m, label: formatMois(m) }))}
          selected={state.mois}
          onToggle={(v) => update("mois", toggle(state.mois, v))}
        />
        <MultiSelectPopover<string>
          label="Département"
          className={triggerClass}
          options={withSelected("departements")
            .sort()
            .map((d) => ({ value: d, label: `${d} – ${departementLabel(d)}` }))}
          selected={state.departements}
          onToggle={(v) => update("departements", toggle(state.departements, v))}
          searchPlaceholder="Rechercher un département…"
        />
        <MultiSelectPopover<string>
          label="Structure organisatrice"
          className={triggerClass}
          options={withSelected("structures")
            .map((s) => ({ value: s, label: structureNames[s] ?? s }))
            .sort((a, b) => a.label.localeCompare(b.label, "fr"))}
          selected={state.structures}
          onToggle={(v) => update("structures", toggle(state.structures, v))}
          searchPlaceholder="Rechercher une structure…"
        />

        <label
          className={cn(
            "flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted",
            state.passes && "border-shf-foret text-shf-foret",
          )}
        >
          <span>Inclure les événements passés</span>
          <Switch
            checked={state.passes}
            onCheckedChange={(checked) => update("passes", checked)}
          />
        </label>
      </div>

      <div
        className="mt-1 rounded-2xl border border-shf-vert/20 bg-white/70 px-4 py-3 text-center"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="flex items-baseline justify-center gap-2 leading-none">
          <span className="font-serif text-[34px] font-medium tabular-nums text-shf-foret">
            {filteredCount}
          </span>
          <span className="font-serif text-[15px] text-zinc-600">
            {pluriel(filteredCount, "événement")}
          </span>
        </p>
        <p className="mt-1 text-[12px] text-zinc-500">
          {state.passes ? "passés compris" : "à venir ou en cours"}
        </p>

        {filteredCount === 0 && (
          <div className="mt-2 space-y-2 text-[13px] leading-snug text-shf-brique">
            {hasListFilters ? (
              <p>Aucun événement ne correspond à ces filtres.</p>
            ) : (
              <p>Aucun événement à venir pour le moment.</p>
            )}
            {!state.passes && totalPasses > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => update("passes", true)}
              >
                Voir les événements passés
              </Button>
            )}
          </div>
        )}
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(emptyFilters())}
          className="self-end"
        >
          <X />
          Réinitialiser les filtres
        </Button>
      )}
    </div>
  );
}

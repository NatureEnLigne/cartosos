"use client";

import { X } from "lucide-react";

import { ChipToggleGroup } from "@/components/filters/ChipToggleGroup";
import { MultiSelectPopover } from "@/components/filters/MultiSelectPopover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  emptyFilters,
  isFiltersEmpty,
  type FilterOptions,
  type FilterState,
  type SupportFilterValue,
} from "@/lib/filters";
import {
  CADRE_LABELS,
  MILIEU_LABELS,
  PARTICULARITE_LABELS,
  STATUT_LABELS,
  SUPPORT_LABELS,
  THEMATIQUE_LABELS,
  departementLabel,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type {
  Cadre,
  Milieu,
  Statut,
  Thematique,
} from "@/types/parcours";

type Props = {
  state: FilterState;
  options: FilterOptions;
  onChange: (next: FilterState) => void;
  totalCount: number;
  filteredCount: number;
  filteredEffectif: number;
};

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

export function FilterBar({
  state,
  options,
  onChange,
  totalCount,
  filteredCount,
  filteredEffectif,
}: Props) {
  const hasFilters = !isFiltersEmpty(state);

  const update = <K extends keyof FilterState>(
    key: K,
    next: FilterState[K],
  ) => {
    onChange({ ...state, [key]: next });
  };

  const triggerClass = "w-full h-9 text-sm";

  return (
    <div className="flex flex-col gap-2.5">
      {options.annees.length > 1 && (
        <div className="space-y-1.5">
          <label className="text-xs font-medium uppercase tracking-wide text-zinc-500">
            Année scolaire
          </label>
          <ChipToggleGroup
            ariaLabel="Filtrer par année scolaire"
            options={options.annees.map((a) => ({ value: a, label: a }))}
            selected={state.annees}
            onToggle={(v) => update("annees", toggle(state.annees, v))}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <MultiSelectPopover<Thematique>
          label="Thématique"
          className={triggerClass}
          options={options.thematiques.map((t) => ({
            value: t,
            label: THEMATIQUE_LABELS[t],
          }))}
          selected={state.thematiques}
          onToggle={(v) => update("thematiques", toggle(state.thematiques, v))}
        />
        <MultiSelectPopover<Milieu>
          label="Milieu"
          className={triggerClass}
          options={options.milieux.map((m) => ({
            value: m,
            label: MILIEU_LABELS[m],
          }))}
          selected={state.milieux}
          onToggle={(v) => update("milieux", toggle(state.milieux, v))}
        />
        <MultiSelectPopover<string>
          label="Département"
          className={triggerClass}
          options={options.departements.map((d) => ({
            value: d,
            label: `${d} – ${departementLabel(d)}`,
          }))}
          selected={state.departements}
          onToggle={(v) =>
            update("departements", toggle(state.departements, v))
          }
        />
        <MultiSelectPopover<string>
          label="Commune"
          className={triggerClass}
          options={options.communes.map((c) => ({ value: c, label: c }))}
          selected={state.communes}
          onToggle={(v) => update("communes", toggle(state.communes, v))}
          searchPlaceholder="Rechercher une commune…"
        />
        <MultiSelectPopover<Cadre>
          label="Cadre"
          className={triggerClass}
          options={options.cadres.map((c) => ({
            value: c,
            label: CADRE_LABELS[c],
          }))}
          selected={state.cadres}
          onToggle={(v) => update("cadres", toggle(state.cadres, v))}
        />
        <MultiSelectPopover<SupportFilterValue>
          label="Support"
          className={triggerClass}
          options={options.supports.map((s) => ({
            value: s,
            label: SUPPORT_LABELS[s],
          }))}
          selected={state.supports}
          onToggle={(v) => update("supports", toggle(state.supports, v))}
        />
        <MultiSelectPopover<Statut>
          label="Statut"
          className={triggerClass}
          options={options.statuts.map((s) => ({
            value: s,
            label: STATUT_LABELS[s],
          }))}
          selected={state.statuts}
          onToggle={(v) => update("statuts", toggle(state.statuts, v))}
        />

        {options.particularites.map((p) => {
          const isOn = state.particularites.includes(p);
          return (
            <label
              key={p}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted",
                isOn && "border-super-vert text-super-vert-deep",
              )}
            >
              <span>{PARTICULARITE_LABELS[p]}</span>
              <Switch
                checked={isOn}
                onCheckedChange={() =>
                  update("particularites", toggle(state.particularites, p))
                }
              />
            </label>
          );
        })}
      </div>

      <div
        className="relative mt-1 overflow-hidden rounded-2xl border border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-4 py-2.5"
        aria-live="polite"
        aria-atomic="true"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full bg-super-vert/15 blur-2xl"
        />
        <div className="relative flex items-center justify-center gap-3">
          <div className="flex items-baseline gap-2 leading-none">
            <span className="font-serif text-[34px] font-medium leading-none tabular-nums text-super-vert-deep [font-variation-settings:'opsz'_34,'SOFT'_60]">
              {filteredCount}
            </span>
            <span className="font-serif text-base text-zinc-400 tabular-nums">
              / {totalCount}
            </span>
            <span className="ml-1 font-serif text-[14px] text-zinc-600">
              parcours
            </span>
          </div>
          {hasFilters && filteredCount === 0 && (
            <span className="font-serif text-[13px] text-amber-700">
              aucun résultat
            </span>
          )}
        </div>
        {filteredCount > 0 && (
          <div className="relative mt-1 flex items-baseline justify-center gap-1.5 leading-none">
            <span className="font-serif text-[19px] font-medium leading-none tabular-nums text-super-vert-deep">
              {filteredEffectif}
            </span>
            <span className="font-serif text-[13px] text-zinc-500">
              enfants concernés
            </span>
          </div>
        )}
      </div>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(emptyFilters())}
          aria-label="Réinitialiser tous les filtres"
          className="self-end"
        >
          <X />
          Réinitialiser
        </Button>
      )}
    </div>
  );
}

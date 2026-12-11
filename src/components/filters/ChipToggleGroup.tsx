"use client";

import { cn } from "@/lib/utils";

type Option<T extends string> = {
  value: T;
  label: string;
  /** Pastille de couleur devant le libellé (ex : couleur du point sur la carte). */
  color?: string;
};

type Props<T extends string> = {
  options: Option<T>[];
  selected: T[];
  onToggle: (value: T) => void;
  ariaLabel: string;
};

export function ChipToggleGroup<T extends string>({
  options,
  selected,
  onToggle,
  ariaLabel,
}: Props<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const isOn = selected.includes(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isOn}
            onClick={() => onToggle(opt.value)}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-left text-[13px] font-medium leading-tight transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
              isOn
                ? "border-sos-olive bg-sos-olive text-white"
                : "border-zinc-300 bg-white text-zinc-800 hover:border-sos-vert hover:bg-sos-clair",
            )}
          >
            {opt.color && (
              <span
                aria-hidden
                className="inline-block size-2.5 shrink-0 rounded-full ring-1 ring-white"
                style={{ backgroundColor: opt.color }}
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

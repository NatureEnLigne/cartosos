"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Option<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  label: string;
  options: Option<T>[];
  selected: T[];
  onToggle: (value: T) => void;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  /** Pastille du nombre de valeurs choisies, inutile si le libellé les nomme déjà. */
  showCount?: boolean;
};

export function MultiSelectPopover<T extends string>({
  label,
  options,
  selected,
  onToggle,
  searchPlaceholder,
  emptyText = "Aucun résultat",
  className,
  showCount = true,
}: Props<T>) {
  const count = selected.length;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(
              "h-8 justify-between gap-2 text-xs font-medium",
              count > 0 && "border-primary text-primary",
              className,
            )}
          >
            <span>
              {label}
              {showCount && count > 0 && (
                <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                  {count}
                </span>
              )}
            </span>
            <ChevronDown className="size-3.5 opacity-60" />
          </Button>
        }
      />
      <PopoverContent align="start" className="w-64 p-0">
        <Command shouldFilter>
          {options.length > 8 && (
            <CommandInput placeholder={searchPlaceholder ?? "Rechercher…"} />
          )}
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => {
                const isOn = selected.includes(opt.value);
                return (
                  <CommandItem
                    key={opt.value}
                    value={opt.label}
                    data-checked={isOn ? "true" : undefined}
                    onSelect={() => onToggle(opt.value)}
                  >
                    {opt.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

"use client";

import type { TypeEvenement } from "@/types/evenement";

type Props = {
  types: TypeEvenement[];
  showPasses: boolean;
};

export function MapLegend({ types, showPasses }: Props) {
  if (types.length === 0) return null;

  return (
    <div className="pointer-events-auto absolute bottom-8 left-3 z-10 max-w-[60vw] rounded-2xl border border-shf-vert/20 bg-gradient-to-br from-shf-soft via-white to-shf-paper px-4 py-3 shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_20px_40px_-20px_rgba(20,33,28,0.18)] md:bottom-10 md:left-auto md:right-3 md:min-w-[190px] md:px-5 md:py-4">
      <p className="mb-2 font-serif text-[16px] font-medium leading-none text-shf-foret md:mb-3 md:text-[19px]">
        Légende
      </p>
      <ul className="space-y-1.5 md:space-y-2">
        {types.map((t) => (
          <li key={t.id} className="flex items-center gap-2 text-[13px] md:text-[14px]">
            <span
              className="inline-block size-3 shrink-0 rounded-full ring-2 ring-white md:size-3.5"
              style={{ backgroundColor: t.couleur }}
              aria-hidden="true"
            />
            <span className="text-zinc-800">{t.libelle}</span>
          </li>
        ))}
        {showPasses && (
          <li className="flex items-center gap-2 border-t border-zinc-200/80 pt-1.5 text-[13px] md:pt-2 md:text-[14px]">
            <span
              className="inline-block size-3 shrink-0 rounded-full bg-zinc-500/45 ring-2 ring-white md:size-3.5"
              aria-hidden="true"
            />
            <span className="text-zinc-600">Événement passé (atténué)</span>
          </li>
        )}
      </ul>
    </div>
  );
}

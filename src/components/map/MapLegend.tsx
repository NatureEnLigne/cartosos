import { CATEGORIES } from "@/types/structure";
import { CATEGORIE_COULEURS, CATEGORIE_LABELS } from "@/lib/labels";

export function MapLegend() {
  return (
    <div className="pointer-events-auto absolute bottom-8 left-3 z-10 max-w-[70vw] rounded-2xl border border-zinc-200 bg-white/95 px-4 py-3 shadow-[0_2px_0_0_rgba(0,0,0,0.03),0_20px_40px_-20px_rgba(0,0,0,0.2)] backdrop-blur md:bottom-10 md:left-auto md:right-3 md:px-5 md:py-4">
      <p className="mb-2 font-display text-[15px] font-semibold leading-none text-sos-olive md:mb-3 md:text-[17px]">
        Légende
      </p>
      <ul className="space-y-1.5 md:space-y-2">
        {CATEGORIES.map((c) => (
          <li key={c} className="flex items-center gap-2 text-[13px] md:text-[14px]">
            <span
              className="inline-block size-3 shrink-0 rounded-full ring-2 ring-white md:size-3.5"
              style={{ backgroundColor: CATEGORIE_COULEURS[c] }}
              aria-hidden="true"
            />
            <span className="text-zinc-800">{CATEGORIE_LABELS[c]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

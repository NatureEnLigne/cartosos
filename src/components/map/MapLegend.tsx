"use client";

import { COLOR_LEGEND, type ColorMode } from "@/components/map/colorMode";

type Props = {
  mode: ColorMode;
};

export function MapLegend({ mode }: Props) {
  const items = COLOR_LEGEND[mode];

  return (
    <div className="pointer-events-auto absolute bottom-8 left-3 z-10 min-w-[130px] rounded-2xl border border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-4 py-3 shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_20px_40px_-20px_rgba(20,33,28,0.18)] md:bottom-16 md:left-auto md:right-3 md:min-w-[180px] md:px-6 md:py-5">
      <p className="mb-2 font-serif text-[17px] font-medium leading-none text-super-vert-deep md:mb-3 md:text-[22px]">
        Légende
      </p>
      <ul className="space-y-1.5 md:space-y-2">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-[13px] md:gap-2.5 md:text-[15px]">
            <span
              className="inline-block h-3 w-3 rounded-full ring-2 ring-white md:h-3.5 md:w-3.5"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="text-zinc-800">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

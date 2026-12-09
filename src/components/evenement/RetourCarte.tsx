"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Retour à la carte, en restant en mode iframe si on y était. */
export function RetourCarte() {
  const embed = useSearchParams().get("embed") === "1";

  return (
    <Link
      href={embed ? "/?embed=1" : "/"}
      className="group/back mb-10 inline-flex items-center gap-2 text-[15px] font-medium text-zinc-700 transition-colors hover:text-shf-foret"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(20,33,28,0.12)] ring-1 ring-zinc-200/70 transition-all group-hover/back:-translate-x-0.5 group-hover/back:bg-shf-soft group-hover/back:ring-shf-vert/40">
        <ArrowLeft className="size-5" />
      </span>
      Retour à la carte
    </Link>
  );
}

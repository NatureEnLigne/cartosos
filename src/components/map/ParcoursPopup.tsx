"use client";

import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  CADRE_LABELS,
  STATUT_LABELS,
  THEMATIQUE_LABELS,
} from "@/lib/labels";
import type { ParcoursDerived } from "@/types/parcours";

type Props = {
  parcours: ParcoursDerived;
};

export function ParcoursPopup({ parcours }: Props) {
  const {
    illustration,
    etablissement,
    slug,
    statut,
    thematique,
    cadre,
    sousThematique,
  } = parcours;

  return (
    <article className="w-[284px] space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-zinc-200/70">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={illustration.url}
          alt={illustration.alt || ""}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge
          variant="outline"
          className="border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper text-zinc-800"
        >
          {THEMATIQUE_LABELS[thematique]}
        </Badge>
        <Badge
          variant="outline"
          className="border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper text-zinc-800"
        >
          {CADRE_LABELS[cadre]}
        </Badge>
        <Badge
          className={
            statut === "en-cours"
              ? "bg-graine-flore text-white"
              : "bg-zinc-200 text-zinc-700"
          }
        >
          {STATUT_LABELS[statut]}
        </Badge>
      </div>
      <div className="space-y-0.5">
        <h3 className="font-serif text-[18px] font-medium leading-[1.15] text-zinc-900">
          {etablissement.nom}
        </h3>
        {sousThematique && (
          <p className="flex items-start gap-1.5 text-[14px] font-medium leading-[1.35] text-zinc-800">
            <Star
              className="mt-[3px] size-3.5 shrink-0 fill-super-vert-deep text-super-vert-deep"
              aria-hidden
            />
            {sousThematique}
          </p>
        )}
        <p className="text-[13px] text-zinc-600">
          {etablissement.commune} ({etablissement.departement})
        </p>
      </div>
      <Link
        href={`/parcours/${slug}`}
        className="group/cta flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper text-[14px] font-semibold text-zinc-900 shadow-[0_1px_0_0_rgba(0,0,0,0.03),0_2px_6px_-2px_rgba(20,33,28,0.08)] transition-all duration-200 ease-out hover:-translate-y-px hover:border-super-vert/50 hover:from-super-vert hover:via-super-vert hover:to-super-vert hover:text-[#14211c] hover:shadow-[0_2px_0_0_rgba(0,0,0,0.04),0_10px_20px_-6px_rgba(122,153,40,0.5)]"
      >
        Ouvrir la fiche
        <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5" />
      </Link>
    </article>
  );
}

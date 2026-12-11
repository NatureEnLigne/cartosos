"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { CategorieBadge, EspecesListe } from "@/components/structure/Badges";
import type { Structure } from "@/types/structure";

type Props = {
  structure: Structure;
  embed: boolean;
};

export function StructurePopup({ structure: s, embed }: Props) {
  return (
    <article className="w-[284px] space-y-3">
      {/* Bandeau du logo sur toute la largeur : les logos, carrés comme
          allongés, y gardent une taille lisible. La marge latérale laisse
          le coin haut droit au bouton de fermeture. */}
      {s.logo && (
        <div className="flex h-28 items-center justify-center rounded-xl bg-white px-11 py-2 ring-1 ring-zinc-200/80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.logo}
            alt=""
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
      {/* Le bouton de fermeture occupe le coin haut droit : sans logo, le
          badge lui laisse la place. Le nom prend toute la largeur. */}
      <div className="space-y-1.5">
        <div className={s.logo ? undefined : "pr-9"}>
          <CategorieBadge categorie={s.categorie} />
        </div>
        <h3 className="font-display text-[16px] font-semibold leading-snug text-zinc-900">
          {s.nom}
        </h3>
      </div>

      {(s.zoneIntervention || s.especes.length > 0) && (
        <dl className="space-y-2.5 border-t border-zinc-200/80 pt-3 text-[13px] leading-snug">
          {s.zoneIntervention && (
            <div>
              <dt className="font-semibold text-sos-olive">Zone d&apos;intervention</dt>
              <dd className="mt-0.5 text-zinc-700">{s.zoneIntervention}</dd>
            </div>
          )}
          {s.especes.length > 0 && (
            <div>
              <dt className="font-semibold text-sos-olive">Espèces prises en charge</dt>
              <dd className="mt-1">
                <EspecesListe especes={s.especes} />
              </dd>
            </div>
          )}
        </dl>
      )}

      <Link
        href={`/structures/${s.slug}${embed ? "?embed=1" : ""}`}
        className="group/cta flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-sos-bleu text-[14px] font-bold text-white transition-colors duration-200 hover:bg-sos-olive"
      >
        En savoir plus
        <ArrowRight className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
      </Link>
    </article>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";

import { StatutBadge, TypeBadge } from "@/components/evenement/Badges";
import { formatPeriode } from "@/lib/dates";
import type { EvenementCarte, Statut, TypeEvenement } from "@/types/evenement";

type Props = {
  evenement: EvenementCarte;
  type?: TypeEvenement;
  statut: Statut;
  embed: boolean;
};

export function EvenementPopup({ evenement, type, statut, embed }: Props) {
  const { slug, titre, dateDebut, dateFin, horaires, lieu, illustration, organisateur, description } =
    evenement;

  return (
    <article className="w-[284px] space-y-3">
      {illustration && (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-zinc-100 ring-1 ring-zinc-200/70">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={illustration.image}
            alt={illustration.alt ?? ""}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {/* Le bouton de fermeture occupe le coin haut droit : sans image, les
          badges lui laissent la place. */}
      <div className={illustration ? "flex flex-wrap gap-1.5" : "flex flex-wrap gap-1.5 pr-9"}>
        <TypeBadge type={type} />
        <StatutBadge statut={statut} />
      </div>

      <div className="space-y-1.5">
        <h3 className="font-serif text-[18px] font-medium leading-[1.15] text-zinc-900">
          {titre}
        </h3>
        <p className="flex items-start gap-1.5 text-[13px] leading-snug text-zinc-700">
          <CalendarDays className="mt-px size-3.5 shrink-0 text-shf-foret" aria-hidden />
          <span>
            {formatPeriode(dateDebut, dateFin)}
            {horaires && <span className="text-zinc-500"> · {horaires}</span>}
          </span>
        </p>
        <p className="flex items-start gap-1.5 text-[13px] leading-snug text-zinc-700">
          <MapPin className="mt-px size-3.5 shrink-0 text-shf-foret" aria-hidden />
          <span>
            {lieu.nom && <>{lieu.nom}, </>}
            {lieu.commune} ({lieu.departement})
          </span>
        </p>
        <p className="line-clamp-2 text-[13px] leading-snug text-zinc-600">{description}</p>
      </div>

      {organisateur && (
        <div className="flex items-center gap-2.5 rounded-xl bg-white/70 px-2.5 py-2 ring-1 ring-zinc-200/70">
          {organisateur.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={organisateur.logo}
              alt=""
              loading="lazy"
              className="size-9 shrink-0 rounded-md bg-white object-contain"
            />
          )}
          <p className="text-[12px] leading-tight text-zinc-600">
            Organisé par
            <span className="mt-0.5 block text-[13px] font-medium text-zinc-900">
              {organisateur.nom}
            </span>
          </p>
        </div>
      )}

      <Link
        href={`/evenements/${slug}${embed ? "?embed=1" : ""}`}
        className="group/cta flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-shf-foret text-[14px] font-semibold text-white shadow-[0_1px_0_0_rgba(0,0,0,0.03),0_2px_6px_-2px_rgba(20,33,28,0.12)] transition-all duration-200 ease-out hover:-translate-y-px hover:bg-[#17542f] hover:shadow-[0_2px_0_0_rgba(0,0,0,0.04),0_10px_20px_-6px_rgba(31,107,62,0.45)]"
      >
        Voir l&apos;événement
        <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
      </Link>
    </article>
  );
}

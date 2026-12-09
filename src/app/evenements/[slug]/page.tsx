import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Globe,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";

import { TypeBadge } from "@/components/evenement/Badges";
import { RetourCarte } from "@/components/evenement/RetourCarte";
import { StatutCourant } from "@/components/evenement/StatutCourant";
import { loadEvenementBySlug, loadEvenements, loadTypes } from "@/lib/content";
import { formatPeriode } from "@/lib/dates";
import { CATEGORIE_LABELS } from "@/lib/labels";
import type { Organisateur } from "@/types/evenement";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return loadEvenements().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const e = loadEvenementBySlug(slug);
  if (!e) return { title: "Événement introuvable" };

  const title = `${e.titre} · ${e.lieu.commune}`;
  const description = `${formatPeriode(e.dateDebut, e.dateFin)}. ${e.description}`.slice(0, 200);
  const images = e.illustration
    ? [{ url: e.illustration.image, alt: e.illustration.alt ?? e.titre }]
    : undefined;

  return {
    title,
    description,
    openGraph: { type: "article", title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description },
  };
}

export default async function EvenementFiche({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const evenement = loadEvenementBySlug(slug);
  if (!evenement) notFound();

  const type = loadTypes().find((t) => t.id === evenement.type);
  const {
    titre,
    dateDebut,
    dateFin,
    horaires,
    lieu,
    description,
    illustration,
    organisateur,
    lienInscription,
    lienInfos,
  } = evenement;

  return (
    <div className="relative min-h-svh overflow-hidden bg-shf-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-shf-soft/80 via-shf-paper to-transparent"
      />

      <article id="main" className="relative z-10 mx-auto max-w-4xl px-5 pb-24 pt-8 md:px-8 md:pb-28 md:pt-12">
        <Suspense fallback={<div className="mb-10 h-10" />}>
          <RetourCarte />
        </Suspense>

        <header className="mb-10 max-w-3xl">
          <div className="mb-5 flex flex-wrap gap-2">
            <TypeBadge type={type} className="h-9 px-4 text-[14px]" />
            <StatutCourant dateDebut={dateDebut} dateFin={dateFin} className="h-9 px-4 text-[14px]" />
          </div>

          <h1 className="text-balance font-serif text-[34px] font-medium leading-[1.08] tracking-[-0.02em] text-zinc-900 md:text-[46px]">
            {titre}
          </h1>

          <div className="mt-6 space-y-2 text-[17px] text-zinc-700 md:text-[18px]">
            <p className="flex items-start gap-2.5">
              <CalendarDays className="mt-1 size-5 shrink-0 text-shf-foret" aria-hidden />
              <span>
                {formatPeriode(dateDebut, dateFin)}
                {horaires && <span className="text-zinc-500"> · {horaires}</span>}
              </span>
            </p>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-1 size-5 shrink-0 text-shf-foret" aria-hidden />
              <span>
                {lieu.nom && <>{lieu.nom}, </>}
                {lieu.commune}{" "}
                <span className="text-zinc-500">({lieu.departement})</span>
              </span>
            </p>
          </div>
        </header>

        {illustration && (
          <figure className="relative mb-12 overflow-hidden rounded-[24px] bg-zinc-100 shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_40px_80px_-40px_rgba(20,33,28,0.3)] ring-1 ring-zinc-200/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={illustration.image}
              alt={illustration.alt ?? ""}
              className="h-auto max-h-[520px] w-full object-cover"
            />
            {illustration.credit && (
              <figcaption className="absolute bottom-3 right-3 rounded-full bg-white/85 px-3 py-1.5 text-[12px] text-zinc-700 backdrop-blur">
                © {illustration.credit}
              </figcaption>
            )}
          </figure>
        )}

        <section className="mb-10 max-w-3xl">
          <p className="whitespace-pre-line font-serif text-[19px] leading-[1.7] text-zinc-800 md:text-[21px]">
            {description}
          </p>
        </section>

        {(lienInscription || lienInfos) && (
          <div className="mb-14 flex flex-wrap gap-3">
            {lienInscription && (
              <a
                href={lienInscription}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-shf-foret px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#17542f]"
              >
                S&apos;inscrire
                <ArrowUpRight className="size-5" aria-hidden />
              </a>
            )}
            {lienInfos && (
              <a
                href={lienInfos}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-shf-foret/30 bg-white px-6 text-[16px] font-semibold text-shf-foret transition-colors hover:bg-shf-soft"
              >
                En savoir plus
                <ArrowUpRight className="size-5" aria-hidden />
              </a>
            )}
          </div>
        )}

        <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          <Section title="Lieu" icon={MapPin}>
            <p className="text-[17px] leading-[1.6] text-zinc-800">
              {lieu.nom && (
                <>
                  <span className="font-medium">{lieu.nom}</span>
                  <br />
                </>
              )}
              {lieu.adresse && (
                <>
                  {lieu.adresse}
                  <br />
                </>
              )}
              {lieu.codePostal && <>{lieu.codePostal} </>}
              {lieu.commune}{" "}
              <span className="text-zinc-500">({lieu.departement})</span>
            </p>
            <a
              href={`https://www.openstreetmap.org/?mlat=${lieu.lat}&mlon=${lieu.lng}#map=16/${lieu.lat}/${lieu.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[15px] font-medium text-shf-foret underline-offset-4 hover:underline"
            >
              Voir sur OpenStreetMap
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          </Section>

          {organisateur && (
            <Section title="Organisé par" icon={Users}>
              <StructureCard structure={organisateur} />
            </Section>
          )}
        </div>

        <footer className="mt-20 border-t border-shf-vert/15 pt-8 text-center text-[13px] leading-relaxed text-zinc-600">
          <p>
            Une carte du réseau SOS Serpents, tortues, grenouilles de la{" "}
            <a
              href="https://lashf.org"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-shf-foret underline decoration-shf-foret/30 underline-offset-2"
            >
              Société herpétologique de France
            </a>
            .
          </p>
          <p className="mt-2">
            Réalisation{" "}
            <a
              href="https://natureenligne.fr/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-zinc-800 underline-offset-2 hover:underline"
            >
              Nature en Ligne
            </a>
          </p>
        </footer>
      </article>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2.5 font-serif text-[22px] font-medium text-zinc-900">
        <Icon className="size-6 text-shf-foret" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function StructureCard({ structure: s }: { structure: Organisateur }) {
  return (
    <div className="space-y-4 rounded-[20px] border border-shf-vert/20 bg-white p-5 shadow-[0_2px_0_0_rgba(20,33,28,0.03),0_20px_40px_-30px_rgba(20,33,28,0.25)]">
      <div className="flex items-center gap-4">
        {s.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.logo} alt="" className="size-16 shrink-0 rounded-lg object-contain" />
        )}
        <div>
          <p className="text-[17px] font-medium leading-snug text-zinc-900">{s.nom}</p>
          <p className="text-[14px] text-zinc-500">
            {CATEGORIE_LABELS[s.categorie]}
            {s.zoneIntervention && <> · {s.zoneIntervention}</>}
          </p>
        </div>
      </div>

      <ul className="space-y-2 text-[15px]">
        {s.telephone && (
          <ContactRow icon={Phone} href={`tel:${s.telephone.replace(/\s/g, "")}`}>
            {s.telephone}
          </ContactRow>
        )}
        {s.email && (
          <ContactRow icon={Mail} href={`mailto:${s.email}`}>
            {s.email}
          </ContactRow>
        )}
        {s.pageContact && (
          <ContactRow icon={Mail} href={s.pageContact} external>
            Formulaire de contact
          </ContactRow>
        )}
        {s.siteWeb && (
          <ContactRow icon={Globe} href={s.siteWeb} external>
            Site internet
          </ContactRow>
        )}
      </ul>

      {s.contacts.length > 0 && (
        <details className="group rounded-xl bg-shf-paper px-4 py-3 text-[14px]">
          <summary className="cursor-pointer font-medium text-shf-foret">
            Contacts par territoire
          </summary>
          <ul className="mt-2 space-y-1.5">
            {s.contacts.map((c) => (
              <li key={c.email} className="flex flex-wrap justify-between gap-x-3">
                <span className="text-zinc-600">{c.territoire}</span>
                <a href={`mailto:${c.email}`} className="text-zinc-900 underline-offset-2 hover:underline">
                  {c.email}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function ContactRow({
  icon: Icon,
  href,
  external = false,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  href: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        className="inline-flex items-center gap-2 break-all text-zinc-800 underline-offset-2 hover:text-shf-foret hover:underline"
      >
        <Icon className="size-4 shrink-0 text-shf-foret" aria-hidden />
        {children}
      </a>
    </li>
  );
}

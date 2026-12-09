import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Handshake,
  LandPlot,
  Leaf,
  MapPin,
  ShieldAlert,
  Sparkles,
  Sprout,
  Star,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { supportToFilterValue } from "@/lib/filters";
import {
  CADRE_LABELS,
  MILIEU_LABELS,
  STATUT_LABELS,
  SUPPORT_LABELS,
  THEMATIQUE_LABELS,
} from "@/lib/labels";
import { loadAllParcours, loadParcoursBySlug } from "@/lib/parcours";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return loadAllParcours().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const parcours = loadParcoursBySlug(slug);
  if (!parcours) return { title: "Parcours introuvable" };

  const title = `${parcours.etablissement.nom} — ${parcours.etablissement.commune}`;
  const description = parcours.description.slice(0, 200);
  const ogImage = parcours.illustration.url;

  return {
    title: `${title} | Super-Espèces`,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      images: [{ url: ogImage, alt: parcours.illustration.alt || title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ParcoursFiche({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const parcours = loadParcoursBySlug(slug);
  if (!parcours) notFound();

  const {
    etablissement,
    cadre,
    anneeScolaire,
    niveaux,
    thematique,
    sousThematique,
    milieux,
    supports,
    especeMenacee,
    aireProtegee,
    structureEEDD,
    structureCulturelle,
    statut,
    description,
    illustration,
    liens,
    effectifTotal,
  } = parcours;

  return (
    <div className="relative min-h-svh overflow-hidden bg-super-vert-paper">
      {/* Décor organique de fond — formes douces qui apportent de la chaleur sans alourdir */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[480px] bg-gradient-to-b from-super-vert-soft/60 via-super-vert-paper to-transparent"
      />
      {/* Logo aligné sur le bord droit du contenu (même gouttière que l'article) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-10 -z-0 mx-auto hidden max-w-5xl justify-end px-5 md:px-8 lg:flex"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logos/logo-superespeces.png"
          alt=""
          className="w-[320px] xl:w-[380px]"
        />
      </div>

      <article className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-8 md:px-8 md:pb-32 md:pt-12">
        <Link
          href="/"
          className="group/back mb-10 inline-flex items-center gap-2 text-[15px] font-medium text-zinc-700 transition-colors hover:text-super-vert-deep"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(20,33,28,0.12)] ring-1 ring-zinc-200/70 transition-all group-hover/back:-translate-x-0.5 group-hover/back:bg-super-vert-soft group-hover/back:ring-super-vert/40">
            <ArrowLeft className="size-5" />
          </span>
          Retour à la carte
        </Link>

        <header className="relative mb-12 max-w-3xl lg:max-w-lg">
          <div className="mb-6 flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="h-9 border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-4 text-[14px] font-medium text-zinc-800"
            >
              {THEMATIQUE_LABELS[thematique]}
            </Badge>
            <Badge
              variant="outline"
              className="h-9 border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-4 text-[14px] font-medium text-zinc-800"
            >
              {CADRE_LABELS[cadre]}
            </Badge>
            <Badge
              className={
                statut === "en-cours"
                  ? "h-9 px-4 text-[14px] bg-graine-flore text-white"
                  : "h-9 px-4 text-[14px] bg-zinc-200 text-zinc-700"
              }
            >
              {STATUT_LABELS[statut]}
            </Badge>
            {aireProtegee && (
              <Badge
                variant="outline"
                className="h-9 border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-4 text-[14px] font-medium text-zinc-800"
              >
                <LandPlot className="text-super-vert-deep" aria-hidden />
                Aire protégée
              </Badge>
            )}
          </div>

          <h1 className="text-balance font-serif text-[38px] font-medium leading-[1.05] tracking-[-0.02em] text-zinc-900 md:text-[52px]">
            {etablissement.nom}
          </h1>

          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg text-zinc-700 md:text-xl">
            <span className="inline-flex items-center gap-2">
              <MapPin
                className="size-[22px] text-super-vert-deep"
                aria-hidden
              />
              <span>
                {etablissement.commune}{" "}
                <span className="text-zinc-500">
                  ({etablissement.departement})
                </span>
              </span>
            </span>
            {anneeScolaire && (
              <>
                <span className="text-super-vert/60" aria-hidden>
                  •
                </span>
                <span className="font-serif tabular-nums text-zinc-700">
                  {anneeScolaire}
                </span>
              </>
            )}
          </p>
        </header>

        {sousThematique && (
          <div className="mb-12">
            <Section title="Super Espèce" icon={Star}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="h-12 rounded-full border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-6 text-[20px] font-medium text-zinc-900"
                >
                  {sousThematique}
                </Badge>
                {especeMenacee && (
                  <Badge
                    variant="outline"
                    className="h-11 rounded-full border-amber-300/70 bg-amber-50 px-5 text-[17px] font-medium text-amber-900"
                  >
                    <ShieldAlert aria-hidden />
                    Espèce menacée
                  </Badge>
                )}
              </div>
            </Section>
          </div>
        )}

        <figure className="relative mb-14 overflow-hidden rounded-[28px] bg-zinc-100 shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_40px_80px_-40px_rgba(20,33,28,0.3)] ring-1 ring-zinc-200/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={illustration.url}
            alt={illustration.alt || ""}
            className="h-auto w-full object-cover"
          />
          {illustration.credit && (
            <figcaption className="absolute bottom-3 right-3 rounded-full bg-white/85 px-3 py-1.5 font-serif text-[12px] text-zinc-700 backdrop-blur">
              © {illustration.credit}
            </figcaption>
          )}
        </figure>

        <section className="mb-16">
          <p className="font-serif whitespace-pre-line text-[20px] leading-[1.7] text-zinc-800 md:text-[22px] [font-variation-settings:'opsz'_24,'SOFT'_50]">
            {description}
          </p>
        </section>

        {niveaux.length > 0 && (
          <PublicCard
            niveaux={niveaux}
            effectifTotal={effectifTotal}
          />
        )}

        <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-2">
          <Section title="Milieux explorés" icon={Leaf}>
            <ul className="flex flex-wrap gap-2">
              {milieux.map((m) => (
                <li key={m}>
                  <Badge
                    variant="outline"
                    className="h-11 rounded-full border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-5 text-[17px] font-medium text-zinc-800"
                  >
                    {MILIEU_LABELS[m]}
                  </Badge>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Supports de production" icon={Sparkles}>
            <ul className="flex flex-wrap gap-2">
              {supports.map((s, i) => (
                <li key={i}>
                  <Badge
                    variant="outline"
                    className="h-11 rounded-full border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper px-5 text-[17px] font-medium text-zinc-800"
                  >
                    {typeof s === "string"
                      ? SUPPORT_LABELS[supportToFilterValue(s)]
                      : s.libelle}
                  </Badge>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Adresse" icon={MapPin}>
            <p className="text-[17px] leading-[1.6] text-zinc-800">
              {etablissement.adresse}
              <br />
              <span className="text-zinc-600">
                {etablissement.commune} ({etablissement.departement})
              </span>
            </p>
          </Section>

          {(structureEEDD?.nom || structureCulturelle?.nom) && (
            <Section title="Partenaires" icon={Handshake}>
              <ul className="space-y-4">
                {structureEEDD?.nom && (
                  <PartnerRow
                    role="EEDD"
                    nom={structureEEDD.nom}
                    url={structureEEDD.url}
                  />
                )}
                {structureCulturelle?.nom && (
                  <PartnerRow
                    role="Culturel"
                    nom={structureCulturelle.nom}
                    url={structureCulturelle.url}
                  />
                )}
              </ul>
            </Section>
          )}
        </div>

        {(liens?.production || liens?.articleActu || liens?.siteEcole) && (
          <section className="mt-14 rounded-[24px] border border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper p-6 shadow-[0_2px_0_0_rgba(20,33,28,0.03),0_30px_60px_-40px_rgba(20,33,28,0.18)] md:p-8">
            <h2 className="mb-4 flex items-center gap-2.5 font-serif text-[22px] font-medium text-zinc-900">
              <Sprout
                className="size-7 text-super-vert-deep"
                aria-hidden
              />
              Pour aller plus loin
            </h2>
            <ul className="-mx-2 space-y-1">
              {liens.production && (
                <li>
                  <ExternalLinkRow
                    href={liens.production}
                    label="Découvrir leur production"
                  />
                </li>
              )}
              {liens.articleActu && (
                <li>
                  <ExternalLinkRow
                    href={liens.articleActu}
                    label="Cliquez pour consulter l’article"
                  />
                </li>
              )}
              {liens.siteEcole && (
                <li>
                  <ExternalLinkRow
                    href={liens.siteEcole}
                    label="Site de l’établissement"
                  />
                </li>
              )}
            </ul>
          </section>
        )}

        <PartnersStrip />
      </article>
    </div>
  );
}

function PartnersStrip() {
  return (
    <footer className="mt-16 border-t border-super-vert/15 pt-10">
      <p className="mb-5 text-center font-serif text-[12px] font-medium uppercase tracking-[0.18em] text-super-vert-deep">
        Avec le soutien de
      </p>
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[20px] bg-white px-6 py-4 shadow-[0_2px_0_0_rgba(20,33,28,0.03),0_20px_40px_-30px_rgba(20,33,28,0.25)] ring-1 ring-zinc-200/60">
        <Image
          src="/logos/frise-partenaires.png"
          alt="Préfet de la région Hauts-de-France, Stratégie nationale biodiversité 2030, France Nation Verte, GRAINE Hauts-de-France, Ombelliscience"
          width={851}
          height={177}
          sizes="(min-width: 768px) 768px, 100vw"
          className="h-auto w-full"
        />
      </div>
      <p className="mx-auto mt-6 max-w-3xl text-center text-[13px] leading-relaxed text-super-vert-deep/75">
        Les Parcours Super-Espèces éduquent des jeunes aux enjeux
        territoriaux de biodiversité en Hauts-de-France. Ils sont animés par le
        GRAINE Hauts-de-France dans un cadre scolaire et par Ombelliscience hors
        du cadre scolaire, en partenariat avec la DREAL Hauts-de-France. Cette
        action s’inscrit dans la feuille de route biodiversité de l’État en
        région.
      </p>
      <p className="mx-auto mt-8 max-w-3xl text-center text-[13px] leading-relaxed text-super-vert-deep/75">
        Un projet cartographique développé par le{" "}
        <a
          href="https://grainehdf.fr"
          target="_blank"
          rel="noreferrer"
          className="font-medium underline decoration-super-vert-deep/30 underline-offset-2 hover:text-super-vert-deep"
        >
          GRAINE Hauts-de-France
        </a>
      </p>
      <a
        href="https://grainehdf.fr"
        target="_blank"
        rel="noreferrer"
        className="mx-auto mt-4 block w-fit"
      >
        <Image
          src="/logos/logo-alt-graine.jpg"
          alt="GRAINE Hauts-de-France"
          width={120}
          height={120}
          className="h-40 w-40 rounded-2xl object-contain"
        />
      </a>
    </footer>
  );
}

function PublicCard({
  niveaux,
  effectifTotal,
}: {
  niveaux: { libelle: string; effectif: number }[];
  effectifTotal: number;
}) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-super-vert/20 bg-gradient-to-br from-super-vert-soft via-white to-super-vert-paper p-6 md:p-8">
      <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-4">
          <h2 className="flex items-center gap-2.5 font-serif text-[22px] font-medium text-zinc-900">
            <Users
              className="size-7 text-super-vert-deep"
              aria-hidden
            />
            Public concerné
          </h2>
          <ul className="divide-y divide-super-vert/10">
            {niveaux.map((n) => (
              <li
                key={n.libelle}
                className="flex items-baseline justify-between py-2.5"
              >
                <span className="text-lg text-zinc-800">{n.libelle}</span>
                <span className="text-lg tabular-nums text-zinc-800">
                  {n.effectif} élèves
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="flex flex-col items-center rounded-[20px] bg-white px-6 py-5 shadow-[0_2px_0_0_rgba(20,33,28,0.04),0_20px_40px_-20px_rgba(122,153,40,0.35)] ring-1 ring-super-vert/20 md:px-8 md:py-6">
            <span className="font-serif text-[12px] font-medium uppercase tracking-[0.2em] text-super-vert-deep">
              Effectif
            </span>
            <span className="mt-1 font-serif text-[64px] font-medium leading-none tabular-nums text-zinc-900 md:text-[72px] [font-variation-settings:'opsz'_72,'SOFT'_70]">
              {effectifTotal}
            </span>
            <span className="mt-1 text-sm text-zinc-500">élèves</span>
          </div>
        </div>
      </div>
    </section>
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
        <Icon
          className="size-7 text-super-vert-deep"
          aria-hidden
        />
        {title}
      </h2>
      {children}
    </section>
  );
}

function PartnerRow({
  role,
  nom,
  url,
}: {
  role: string;
  nom: string;
  url?: string;
}) {
  return (
    <li className="space-y-1">
      <span className="block font-serif text-[12px] font-medium uppercase tracking-[0.18em] text-super-vert-deep">
        {role}
      </span>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="group/plink inline-flex items-baseline gap-1 text-[17px] font-medium text-zinc-900 decoration-super-vert decoration-2 underline-offset-4 transition-all hover:text-super-vert-deep hover:underline"
        >
          {nom}
          <ArrowUpRight className="size-5 self-center text-zinc-400 transition-all group-hover/plink:translate-x-0.5 group-hover/plink:-translate-y-0.5 group-hover/plink:text-super-vert-deep" />
        </a>
      ) : (
        <span className="text-[17px] text-zinc-800">{nom}</span>
      )}
    </li>
  );
}

function ExternalLinkRow({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group/ext flex items-center justify-between gap-2 rounded-2xl px-4 py-3.5 text-[17px] font-medium text-zinc-900 transition-colors hover:bg-super-vert-soft hover:text-super-vert-deep"
    >
      <span className="font-serif">{label}</span>
      <ArrowUpRight className="size-[22px] text-zinc-400 transition-all group-hover/ext:translate-x-0.5 group-hover/ext:-translate-y-0.5 group-hover/ext:text-super-vert-deep" />
    </a>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowUpRight, Globe, Mail, MapPin, Phone } from "lucide-react";

import { CategorieBadge, EspecesListe } from "@/components/structure/Badges";
import { RetourCarte } from "@/components/structure/RetourCarte";
import { ZoneCarte } from "@/components/structure/ZoneCarte";
import { loadStructureBySlug, loadStructures } from "@/lib/content";
import { CATEGORIE_LABELS, REGION_LABELS, pluriel } from "@/lib/labels";
import { SOS_URL } from "@/lib/site";
import type { Structure } from "@/types/structure";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return loadStructures().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = loadStructureBySlug(slug);
  if (!s) return { title: "Structure introuvable" };

  const title = s.nom;
  const description = (
    s.presentation ??
    `${CATEGORIE_LABELS[s.categorie]} à ${s.commune}${
      s.zoneIntervention ? `, intervient sur : ${s.zoneIntervention}` : ""
    }.`
  ).slice(0, 200);
  const images = s.logo ? [{ url: s.logo, alt: s.nom }] : undefined;

  return {
    title,
    description,
    openGraph: { type: "profile", title, description, images },
    twitter: { card: "summary", title, description },
  };
}

export default async function StructureFiche({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const s = loadStructureBySlug(slug);
  if (!s) notFound();

  const regions = s.zoneRegions.map((r) => REGION_LABELS[r]);
  const aDesZones = Boolean(s.zoneIntervention) || s.zoneDepartements.length > 0;

  return (
    <div className="min-h-svh bg-sos-papier">
      <article id="main" className="mx-auto max-w-5xl px-5 pb-20 pt-8 md:px-8 md:pt-12">
        <Suspense fallback={<div className="mb-10 h-10" />}>
          <RetourCarte />
        </Suspense>

        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
          {s.logo && (
            <div className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-white p-3 shadow-[0_2px_0_0_rgba(0,0,0,0.03),0_16px_32px_-20px_rgba(0,0,0,0.25)] ring-1 ring-zinc-200 md:size-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.logo}
                alt={`Logo ${s.nom}`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
          <div className="space-y-3">
            <CategorieBadge categorie={s.categorie} className="px-3 py-1 text-[13px]" />
            <h1 className="text-balance font-display text-[28px] font-semibold leading-[1.15] text-zinc-900 md:text-[38px]">
              {s.nom}
            </h1>
          </div>
        </header>

        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_360px] md:gap-12">
          <div className="space-y-10">
            {s.presentation && (
              <Section title="Présentation">
                <p className="whitespace-pre-line text-[17px] leading-[1.7] text-zinc-800">
                  {s.presentation}
                </p>
              </Section>
            )}

            {s.especes.length > 0 && (
              <Section title="Espèces prises en charge">
                <EspecesListe especes={s.especes} className="gap-2 [&>li]:px-3.5 [&>li]:py-1 [&>li]:text-[15px]" />
              </Section>
            )}

            {aDesZones && (
              <Section title="Zones d'intervention">
                <div className="space-y-1">
                  {s.zoneIntervention && (
                    <p className="text-[17px] leading-[1.6] text-zinc-800">{s.zoneIntervention}</p>
                  )}
                  {regions.length > 0 && (
                    <p className="text-[15px] text-zinc-600">
                      {pluriel(regions.length, "Région")} : {regions.join(", ")}
                    </p>
                  )}
                </div>
                <ZoneCarte
                  departements={s.zoneDepartements}
                  lat={s.lat}
                  lng={s.lng}
                  className="max-w-[460px] pt-2"
                />
              </Section>
            )}
          </div>

          <aside>
            <ContactCard structure={s} />
          </aside>
        </div>

        <footer className="mt-20 border-t border-zinc-200 pt-8 text-center text-[13px] leading-relaxed text-zinc-600">
          <p>
            Une carte du réseau{" "}
            <a
              href={SOS_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-sos-olive underline decoration-sos-vert/40 underline-offset-2"
            >
              SOS Serpents, tortues, grenouilles
            </a>{" "}
            de la{" "}
            <a
              href="https://lashf.org"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-sos-olive underline decoration-sos-vert/40 underline-offset-2"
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

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-[20px] font-semibold text-sos-vert">{title}</h2>
      {children}
    </section>
  );
}

function ContactCard({ structure: s }: { structure: Structure }) {
  return (
    <div className="space-y-5 rounded-[20px] bg-white p-6 shadow-[0_2px_0_0_rgba(0,0,0,0.03),0_20px_40px_-30px_rgba(0,0,0,0.3)] ring-1 ring-zinc-200">
      <h2 className="font-display text-[20px] font-semibold text-sos-vert">Contact</h2>

      <ul className="space-y-3 text-[15px]">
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
        {s.telephone && (
          <ContactRow icon={Phone} href={`tel:${s.telephone.replace(/\s/g, "")}`}>
            {s.telephone}
          </ContactRow>
        )}
        <li className="flex items-start gap-2.5 text-zinc-800">
          <MapPin className="mt-0.5 size-4 shrink-0 text-sos-vert" aria-hidden />
          <address className="not-italic leading-snug">
            {s.adresse && (
              <>
                {s.adresse}
                <br />
              </>
            )}
            {s.codePostal && <>{s.codePostal} </>}
            {s.commune}
          </address>
        </li>
      </ul>

      {s.contacts.length > 0 && (
        <details className="rounded-xl bg-sos-clair px-4 py-3 text-[14px]">
          <summary className="cursor-pointer font-semibold text-sos-olive">
            Contacts par territoire
          </summary>
          <ul className="mt-2 space-y-1.5">
            {s.contacts.map((c) => (
              <li key={c.email} className="flex flex-wrap justify-between gap-x-3">
                <span className="text-zinc-600">{c.territoire}</span>
                <a
                  href={`mailto:${c.email}`}
                  className="break-all text-zinc-900 underline-offset-2 hover:underline"
                >
                  {c.email}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      {s.siteWeb && (
        <a
          href={s.siteWeb}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-sos-bleu px-5 text-[15px] font-bold text-white transition-colors hover:bg-sos-olive"
        >
          <Globe className="size-4" aria-hidden />
          Site internet
          <ArrowUpRight className="size-4" aria-hidden />
        </a>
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
        className="inline-flex items-start gap-2.5 break-all text-zinc-800 underline-offset-2 hover:text-sos-olive hover:underline"
      >
        <Icon className="mt-0.5 size-4 shrink-0 text-sos-vert" aria-hidden />
        {children}
      </a>
    </li>
  );
}

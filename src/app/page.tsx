import { Suspense } from "react";

import { MapShell } from "@/components/map/MapShell";
import { loadEvenements, loadTypes } from "@/lib/content";
import { todayInParis } from "@/lib/dates";

type Props = {
  searchParams: Promise<{ embed?: string | string[] }>;
};

export default async function Home({ searchParams }: Props) {
  const { embed } = await searchParams;
  const isEmbed = embed === "1";

  return (
    <main
      id="main"
      aria-label="Carte des événements SOS Serpents, tortues, grenouilles"
      className="relative h-full w-full"
    >
      <Suspense fallback={null}>
        <MapShell
          evenements={loadEvenements()}
          types={loadTypes()}
          today={todayInParis()}
          embed={isEmbed}
        />
      </Suspense>
    </main>
  );
}

import { Suspense } from "react";

import { MapShell } from "@/components/map/MapShell";
import { loadStructures } from "@/lib/content";

type Props = {
  searchParams: Promise<{ embed?: string | string[] }>;
};

export default async function Home({ searchParams }: Props) {
  const { embed } = await searchParams;
  const isEmbed = embed === "1";

  return (
    <main
      id="main"
      aria-label="Carte des structures SOS Serpents, tortues, grenouilles"
      className="relative h-full w-full"
    >
      <Suspense fallback={null}>
        <MapShell structures={loadStructures()} embed={isEmbed} />
      </Suspense>
    </main>
  );
}

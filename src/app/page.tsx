import { Suspense } from "react";

import { MapShell } from "@/components/map/MapShell";
import { extractFilterOptions } from "@/lib/filters";
import { loadAllParcours } from "@/lib/parcours";

type Props = {
  searchParams: Promise<{ embed?: string | string[] }>;
};

export default async function Home({ searchParams }: Props) {
  const { embed } = await searchParams;
  const isEmbed = embed === "1";
  const parcours = loadAllParcours();
  const options = extractFilterOptions(parcours);

  return (
    <main
      id="main"
      aria-label="Carte interactive des parcours Super-Espèces"
      className="relative h-full w-full"
    >
      <Suspense fallback={null}>
        <MapShell parcours={parcours} options={options} embed={isEmbed} />
      </Suspense>
    </main>
  );
}

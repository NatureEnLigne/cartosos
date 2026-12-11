import { DEPARTEMENTS, departementRegion } from "@/lib/departements";
import { REGIONS, type Region } from "@/types/structure";

type Saisie = { regions: readonly string[]; departements: readonly string[] };

/**
 * Départements de la zone d'intervention : ceux choisis un à un, plus tous
 * ceux des régions couvertes entièrement. Dans l'ordre des codes INSEE.
 */
export function zoneDepartements({ regions, departements }: Saisie): string[] {
  const set = new Set<string>(departements);
  for (const d of DEPARTEMENTS) {
    if ((regions as readonly string[]).includes(d.region)) set.add(d.code);
  }
  return DEPARTEMENTS.map((d) => d.code).filter((c) => set.has(c));
}

/**
 * Régions touchées par la zone d'intervention (filtre « Région » et fiche) :
 * les régions entières, plus celles des départements choisis.
 */
export function zoneRegions({ regions, departements }: Saisie): Region[] {
  const set = new Set<string>(regions);
  for (const code of departements) {
    const r = departementRegion(code);
    if (r) set.add(r);
  }
  return REGIONS.filter((r) => set.has(r));
}

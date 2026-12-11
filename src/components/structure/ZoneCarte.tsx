import carte from "@/lib/carte-france.json";
import { departementNom } from "@/lib/departements";
import { versImage } from "@/lib/projection";
import { cn } from "@/lib/utils";

const TRACES: Record<string, string> = carte.departements;

const VERT = "#708957";
const FOND = "#e7ebe2";

type Props = {
  /** Départements de la zone d'intervention (codes INSEE). */
  departements: string[];
  /** Position de la structure, marquée d'un point. */
  lat: number;
  lng: number;
  className?: string;
};

/**
 * Carte de France métropolitaine, zone d'intervention en vert plein. Rendue
 * côté serveur en SVG : rien à charger dans le navigateur. Les départements
 * de la zone ont un contour de leur propre couleur, si bien que leurs
 * limites communes disparaissent et que la zone forme un seul polygone.
 */
export function ZoneCarte({ departements, lat, lng, className }: Props) {
  const zone = new Set(departements.filter((c) => c in TRACES));
  if (zone.size === 0) return null;

  const [px, py] = versImage(lng, lat, carte.cadre);
  const pointVisible = px >= 0 && px <= carte.largeur && py >= 0 && py <= carte.hauteur;
  const description = `Carte de la zone d'intervention : ${[...zone]
    .map(departementNom)
    .join(", ")}.`;

  return (
    <figure className={cn("space-y-2", className)}>
      <svg
        viewBox={`0 0 ${carte.largeur} ${carte.hauteur}`}
        role="img"
        aria-label={description}
        className="h-auto w-full"
      >
        <g fill={FOND} stroke="#ffffff" strokeWidth={2} strokeLinejoin="round">
          {Object.entries(TRACES).map(([code, d]) =>
            zone.has(code) ? null : <path key={code} d={d} />,
          )}
        </g>
        <g fill={VERT} stroke={VERT} strokeWidth={2} strokeLinejoin="round">
          {[...zone].map((code) => (
            <path key={code} d={TRACES[code]} />
          ))}
        </g>
        {pointVisible && (
          <circle cx={px} cy={py} r={11} fill="#445733" stroke="#ffffff" strokeWidth={4} />
        )}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-zinc-600">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="inline-block size-3 rounded-[3px]" style={{ backgroundColor: VERT }} />
          Zone d&apos;intervention
        </span>
        {pointVisible && (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="inline-block size-3 rounded-full bg-sos-olive ring-2 ring-white"
            />
            Adresse de la structure
          </span>
        )}
        <span className="text-[11px] text-zinc-400">Fond : IGN Admin Express</span>
      </figcaption>
    </figure>
  );
}

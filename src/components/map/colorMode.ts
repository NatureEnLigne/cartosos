import type { ExpressionSpecification } from "maplibre-gl";

export const COLOR_MODES = ["thematique", "statut", "cadre"] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

export const COLOR_MODE_LABELS: Record<ColorMode, string> = {
  thematique: "Thématique",
  statut: "Statut",
  cadre: "Cadre",
};

export const THEMATIQUE_COLORS = {
  flore: "#217179",
  fonge: "#cd9132",
  faune: "#922424",
} as const;

export const STATUT_COLORS = {
  "en-cours": "#217179",
  termine: "#6b7280",
} as const;

export const CADRE_COLORS = {
  scolaire: "#217179",
  "hors-scolaire": "#cd9132",
} as const;

const FALLBACK = "#94a3b8";

export const COLOR_EXPRESSIONS: Record<ColorMode, ExpressionSpecification> = {
  thematique: [
    "match",
    ["get", "thematique"],
    "flore",
    THEMATIQUE_COLORS.flore,
    "fonge",
    THEMATIQUE_COLORS.fonge,
    "faune",
    THEMATIQUE_COLORS.faune,
    FALLBACK,
  ],
  statut: [
    "match",
    ["get", "statut"],
    "en-cours",
    STATUT_COLORS["en-cours"],
    "termine",
    STATUT_COLORS.termine,
    FALLBACK,
  ],
  cadre: [
    "match",
    ["get", "cadre"],
    "scolaire",
    CADRE_COLORS.scolaire,
    "hors-scolaire",
    CADRE_COLORS["hors-scolaire"],
    FALLBACK,
  ],
};

export const COLOR_LEGEND: Record<
  ColorMode,
  { label: string; color: string }[]
> = {
  thematique: [
    { label: "Flore", color: THEMATIQUE_COLORS.flore },
    { label: "Fonge", color: THEMATIQUE_COLORS.fonge },
    { label: "Faune", color: THEMATIQUE_COLORS.faune },
  ],
  statut: [
    { label: "En cours", color: STATUT_COLORS["en-cours"] },
    { label: "Terminé", color: STATUT_COLORS.termine },
  ],
  cadre: [
    { label: "Scolaire", color: CADRE_COLORS.scolaire },
    { label: "Hors-scolaire", color: CADRE_COLORS["hors-scolaire"] },
  ],
};

import type { Statut } from "@/types/evenement";

/**
 * Toutes les dates manipulées sont des chaînes « AAAA-MM-JJ » : la
 * comparaison lexicographique suffit, sans fuseau horaire à gérer. Seul
 * « aujourd'hui » dépend de l'heure, et on le prend à Paris : à 0h30 le
 * 1er janvier, un serveur en UTC serait encore le 31 décembre.
 */
export function todayInParis(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function deriveStatut(
  dateDebut: string,
  dateFin: string | undefined,
  today: string,
): Statut {
  const fin = dateFin ?? dateDebut;
  if (today < dateDebut) return "a-venir";
  if (today > fin) return "passe";
  return "en-cours";
}

/** Mois (« AAAA-MM ») couverts par un événement, bornes incluses. */
export function moisCouverts(dateDebut: string, dateFin?: string): string[] {
  const start = dateDebut.slice(0, 7);
  const end = (dateFin ?? dateDebut).slice(0, 7);
  const out: string[] = [];
  let [y, m] = start.split("-").map(Number);
  // Garde-fou : un événement saisi sur des années ne doit pas boucler sans fin.
  for (let i = 0; i < 36; i++) {
    const ym = `${y}-${String(m).padStart(2, "0")}`;
    out.push(ym);
    if (ym >= end) break;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y, m, d };
}

function jour(d: number): string {
  return d === 1 ? "1er" : String(d);
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function formatMois(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return capitalize(`${MOIS[m - 1]} ${y}`);
}

/** « Samedi 20 février 2027 », « Du 10 au 11 avril 2027 », etc. */
export function formatPeriode(dateDebut: string, dateFin?: string): string {
  const a = parts(dateDebut);
  if (!dateFin || dateFin === dateDebut) {
    const weekday = JOURS[new Date(Date.UTC(a.y, a.m - 1, a.d)).getUTCDay()];
    return capitalize(`${weekday} ${jour(a.d)} ${MOIS[a.m - 1]} ${a.y}`);
  }
  const b = parts(dateFin);
  if (a.y !== b.y) {
    return `Du ${jour(a.d)} ${MOIS[a.m - 1]} ${a.y} au ${jour(b.d)} ${MOIS[b.m - 1]} ${b.y}`;
  }
  if (a.m !== b.m) {
    return `Du ${jour(a.d)} ${MOIS[a.m - 1]} au ${jour(b.d)} ${MOIS[b.m - 1]} ${b.y}`;
  }
  return `Du ${jour(a.d)} au ${jour(b.d)} ${MOIS[b.m - 1]} ${b.y}`;
}

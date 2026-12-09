import { describe, expect, it } from "vitest";

import {
  deriveStatut,
  formatMois,
  formatPeriode,
  moisCouverts,
  todayInParis,
} from "./dates";

describe("todayInParis", () => {
  it("renvoie la date du jour à Paris, pas en UTC", () => {
    // 23h30 UTC le 31 décembre = 0h30 le 1er janvier à Paris (UTC+1).
    expect(todayInParis(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });

  it("gère l'heure d'été", () => {
    // 22h30 UTC le 30 juin = 0h30 le 1er juillet à Paris (UTC+2).
    expect(todayInParis(new Date("2027-06-30T22:30:00Z"))).toBe("2027-07-01");
  });
});

describe("deriveStatut", () => {
  it("à venir avant la date de début", () => {
    expect(deriveStatut("2027-02-20", undefined, "2027-02-19")).toBe("a-venir");
  });

  it("en cours le jour même d'un événement d'un jour", () => {
    expect(deriveStatut("2027-02-20", undefined, "2027-02-20")).toBe("en-cours");
  });

  it("passé le lendemain d'un événement d'un jour", () => {
    expect(deriveStatut("2027-02-20", undefined, "2027-02-21")).toBe("passe");
  });

  it("en cours entre la date de début et la date de fin incluses", () => {
    expect(deriveStatut("2026-12-01", "2026-12-20", "2026-12-20")).toBe("en-cours");
    expect(deriveStatut("2026-12-01", "2026-12-20", "2026-12-21")).toBe("passe");
  });
});

describe("moisCouverts", () => {
  it("un seul mois pour un événement d'un jour", () => {
    expect(moisCouverts("2027-02-20")).toEqual(["2027-02"]);
  });

  it("tous les mois traversés, y compris à cheval sur deux années", () => {
    expect(moisCouverts("2026-11-28", "2027-01-03")).toEqual([
      "2026-11",
      "2026-12",
      "2027-01",
    ]);
  });
});

describe("formatMois", () => {
  it("affiche le mois en toutes lettres", () => {
    expect(formatMois("2027-03")).toBe("Mars 2027");
  });
});

describe("formatPeriode", () => {
  it("jour unique, avec le jour de la semaine", () => {
    expect(formatPeriode("2027-02-20")).toBe("Samedi 20 février 2027");
  });

  it("écrit « 1er » pour le premier du mois", () => {
    expect(formatPeriode("2027-05-01")).toBe("Samedi 1er mai 2027");
  });

  it("date de fin identique à la date de début = jour unique", () => {
    expect(formatPeriode("2027-02-20", "2027-02-20")).toBe("Samedi 20 février 2027");
  });

  it("plusieurs jours dans le même mois", () => {
    expect(formatPeriode("2027-04-10", "2027-04-11")).toBe("Du 10 au 11 avril 2027");
  });

  it("plusieurs mois de la même année", () => {
    expect(formatPeriode("2027-02-27", "2027-03-02")).toBe(
      "Du 27 février au 2 mars 2027",
    );
  });

  it("à cheval sur deux années", () => {
    expect(formatPeriode("2026-12-28", "2027-01-03")).toBe(
      "Du 28 décembre 2026 au 3 janvier 2027",
    );
  });
});

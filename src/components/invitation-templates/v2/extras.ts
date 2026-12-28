import type { V2Data, V2Extras } from "./runtime";

const upper = (s: string) => (s || "").toLocaleUpperCase("fr-FR");
const initials = (s: string, n = 2) =>
  (s || "")
    .split(/[\s&-]+/)
    .filter(Boolean)
    .map((w) => w[0]!.toLocaleUpperCase("fr-FR"))
    .slice(0, n)
    .join("");
/** « Maison Akwaba » → ["Maison", "Akwaba"] ; un seul mot reste sur la première ligne. */
const twoLines = (s: string): [string, string] => {
  const w = (s || "").split(/\s+/).filter(Boolean);
  if (w.length < 2) return [s || "", ""];
  const cut = Math.ceil(w.length / 2);
  return [w.slice(0, cut).join(" "), w.slice(cut).join(" ")];
};
/** Organisation (1re ligne du wizard) et nom de l'événement (2e ligne) pour l'entreprise. */
const orgEvent = (d: V2Data) => ({ org: d.couple.a || "", event: d.couple.b || d.couple.a || "" });

/**
 * Données décoratives propres à certains thèmes, tirées de l'événement.
 * Les maquettes les écrivaient en dur (exemple : le tableau des départs de
 * Hublot) ; ici elles suivent les noms, la date et la ville.
 */
export const V2_EXTRAS: Record<string, V2Extras> = {
  hublot: (d) => {
    const up = (s: string) => (s || "").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const ini = `${up(d.couple.a)[0] ?? "M"}${up(d.couple.b)[0] ?? "I"}`;
    // Sans date saisie, dateISO n'est qu'un repère interne : ni année, ni jour.
    const date = d.hasDate ? new Date(d.dateISO) : null;
    const p2 = (n: number) => String(n).padStart(2, "0");
    const when = date
      ? date.toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
      : "";
    // Le tour du tampon tient une trentaine de lettres : sinon, les initiales.
    const stamp = (a: string, b: string) =>
      [[a, b].filter(Boolean).join(" & "), when]
        .filter(Boolean)
        .map((x) => `${x.toLocaleUpperCase("fr-FR")} · `)
        .join("");
    const full = stamp(d.couple.a, d.couple.b);
    return {
      tampon: full.length <= 36 ? full : stamp(d.couple.a?.[0] ?? "", d.couple.b?.[0] ?? ""),
      vol: [
        [...`${ini}${date ? date.getUTCFullYear() : ""}`],
        [...up(d.ville || "MARIAGE").slice(0, 12)],
        ...(date ? [[...`${p2(date.getUTCDate())}.${p2(date.getUTCMonth() + 1)}`]] : []),
      ],
    };
  },

  // ---------- Anniversaire ----------
  // Les dates du haut de page sont réécrites automatiquement (adapt.ts) ; ici,
  // les textes : le nom fêté, et rien d'inventé quand l'organisateur n'a rien saisi.
  "anniv-fete-carmin": (d) => ({
    hero: { nomComplet: d.nomComplet, role: "", texte: "", sur: "" },
  }),
  "anniv-fleur-cobalt": (d) => ({ hero: { nomComplet: d.nomComplet, sous: d.couple.b || "" } }),
  "anniv-soie-rose": () => ({ hero: { sur: "", texte: "" } }),

  // ---------- Entreprise ----------
  "brunch-terracotta": (d) => {
    const { org, event } = orgEvent(d);
    return {
      hero: {
        sur: "",
        nom: org,
        ini: org ? `${initials(org, 1)}.` : "",
        sign: "",
        devise: upper(event),
      },
    };
  },
  "cocktail-mangue": (d) => {
    const { event } = orgEvent(d);
    const [l1, l2] = twoLines(event);
    return {
      hero: {
        pill: "Une invitation spéciale",
        l1,
        l2,
        titre: d.couple.b ? d.couple.a : "",
        texte: "",
        adr: d.h.venueCity,
        o3: upper(d.h.timeRange),
        site: "",
        tel: d.contact?.tel ? `CONTACT : ${d.contact.tel}` : "",
      },
    };
  },
  "cocktails-olive": (d) => {
    const { org, event } = orgEvent(d);
    return {
      hero: {
        g: "",
        mono: initials(org, 3),
        d: "",
        titre: event,
        sous: upper(org),
        tag: "",
        heure: d.h.timeRange,
        adr: d.h.venueCity,
      },
    };
  },
  "cuvee-sable": (d) => {
    const { org, event } = orgEvent(d);
    return {
      hero: {
        annee: "",
        marque: upper(org),
        sous: "",
        r1: d.couple.b ? `${org} — ${event}` : org,
        r2: "Sur invitation",
        r3: "",
        r4: d.h.city,
        num: "",
      },
    };
  },
  "table-emeraude": (d) => {
    const { org, event } = orgEvent(d);
    const [l1, l2] = twoLines(org);
    return {
      hero: {
        sur: d.couple.b ? upper(event) : "",
        l1,
        l2,
        script: "",
        phrase: "",
        lieu: d.h.cityUpper,
        marque: l2 || l1,
      },
    };
  },
};

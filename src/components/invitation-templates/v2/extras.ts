import type { V2Extras } from "./runtime";

/**
 * Données décoratives propres à certains thèmes, tirées de l'événement.
 * Les maquettes les écrivaient en dur (exemple : le tableau des départs de
 * Hublot) ; ici elles suivent les noms, la date et la ville.
 */
export const V2_EXTRAS: Record<string, V2Extras> = {
  hublot: (d) => {
    const up = (s: string) => (s || "").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const ini = `${up(d.couple.a)[0] ?? "M"}${up(d.couple.b)[0] ?? "I"}`;
    const date = new Date(d.dateISO);
    const dd = `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { vol: [[...`${ini}${date.getFullYear()}`], [...up(d.ville || "MARIAGE").slice(0, 12)], [...dd]] };
  },
};

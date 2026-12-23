import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";

/** Une cellule CSV : guillemets doublés, et pas de formule interprétée par le tableur. */
function cell(v: string | number | null | undefined) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Liste des invités et de leurs réponses, au format attendu par Excel en
 * français (point-virgule, BOM UTF-8 pour les accents).
 */
export function guestsCsv(
  guests: Guest[],
  rsvps: RsvpRow[],
  ceremonies: EditorCeremony[],
  groupLabel: (v: string) => string | undefined,
) {
  const multi = ceremonies.length > 1;
  const head = [
    "Nom",
    "Téléphone",
    "E-mail",
    "Groupe",
    "Table ou précision",
    "Réponse",
    "Personnes",
    ...(multi ? ceremonies.map((c) => c.name) : []),
    "Message",
    "Date de réponse",
  ];
  const lines = guests.map((g) => {
    const own = rsvps.filter((r) => r.guestId === g.id);
    const coming = own.some((r) => r.attending);
    const status = own.length === 0 ? "En attente" : coming ? "Vient" : "Ne vient pas";
    const people = coming
      ? 1 + Math.max(...own.filter((r) => r.attending).map((r) => r.companions))
      : 0;
    const answered = own.map((r) => r.createdAt).sort()[0];
    return [
      g.name,
      g.phone,
      g.email,
      groupLabel(g.guestType) ?? "",
      g.groupName,
      status,
      people || "",
      ...(multi
        ? ceremonies.map((c) => {
            const r = own.find((x) => x.ceremonyId === c.id);
            return !g.ceremonyIds.includes(c.id)
              ? "Non invité"
              : !r
                ? ""
                : r.attending
                  ? "Oui"
                  : "Non";
          })
        : []),
      own.find((r) => r.message?.trim())?.message ?? g.message ?? "",
      answered ? new Date(answered).toLocaleDateString("fr-FR") : "",
    ]
      .map(cell)
      .join(";");
  });
  return "\uFEFF" + [head.map(cell).join(";"), ...lines].join("\r\n");
}

export function downloadText(filename: string, text: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

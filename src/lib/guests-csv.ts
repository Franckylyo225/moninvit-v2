import type { Guest, RsvpRow, EditorCeremony } from "@/lib/event.functions";
import { tallyReplies, type ReplyStatus } from "@/lib/replies";

const STATUS_LABEL: Record<ReplyStatus, string> = {
  confirmed: "Vient",
  declined: "Ne vient pas",
  pending: "En attente",
};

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
  const tally = tallyReplies(guests, rsvps);
  const lines = guests.map((g) => {
    const own = rsvps.filter((r) => r.guestId === g.id);
    const { status, heads: people } = tally.byGuest.get(g.id)!;
    const answered = own.map((r) => r.createdAt).sort()[0];
    return [
      g.name,
      g.phone,
      g.email,
      groupLabel(g.guestType) ?? "",
      g.groupName,
      STATUS_LABEL[status],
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
  // Les personnes qui ont répondu sans être dans la liste, à la suite.
  const others = tally.unlisted.map((u) => {
    const first = u.lines[0];
    return [
      u.name,
      first.guestPhone,
      first.guestEmail,
      groupLabel(first.guestType ?? "") ?? "",
      "Hors de votre liste",
      STATUS_LABEL[u.status],
      u.heads || "",
      ...(multi
        ? ceremonies.map((c) => {
            const r = u.lines.find((x) => x.ceremonyId === c.id);
            return !r ? "" : r.attending ? "Oui" : "Non";
          })
        : []),
      u.lines.find((r) => r.message?.trim())?.message ?? "",
      new Date(u.lines.map((r) => r.createdAt).sort()[0]).toLocaleDateString("fr-FR"),
    ]
      .map(cell)
      .join(";");
  });
  return "\uFEFF" + [head.map(cell).join(";"), ...lines, ...others].join("\r\n");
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

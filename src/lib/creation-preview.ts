import type { Ceremony, Couple, EventType, ThemeId } from "@/lib/wedding-store";
import type { CreationDraft } from "@/lib/creation-draft";
import {
  FIRST_MESSAGE,
  FIRST_STEP_NAME,
  firstRsvpDeadline,
  type CreationFamily,
} from "@/lib/creation-fields";
import { NAMES_HINT } from "@/lib/creation-samples";

/** Les photos d'exemple de l'aperçu. Jamais enregistrées dans l'événement. */
const SAMPLE_PHOTO: Record<CreationFamily, string> = {
  mariage: "/media/evt-mariage.jpg",
  anniversaire: "/media/evt-anniversaire.jpg",
  bapteme: "/media/evt-bapteme.jpg",
  entreprise: "/media/evt-inauguration.jpg",
  autres: "/media/evt-gala.jpg",
  hommage: "/images/wizard/hommage.jpg",
};

/**
 * L'invitation telle qu'elle sera enregistrée : mêmes champs, même mot
 * d'accueil, même première étape. Seule la photo est un exemple. Les noms
 * encore vides montrent l'exemple du champ, pendant la saisie seulement.
 */
export function creationPreview(
  d: CreationDraft,
  theme: ThemeId,
): { couple: Couple; ceremonies: Ceremony[] } {
  const family = d.family ?? "mariage";
  const [hintA, hintB] = NAMES_HINT[family];
  const first = d.first.trim();
  const second = d.second.trim();
  const couple: Couple = {
    partner1Name: first || hintA,
    partner2Name: second || (first && family !== "mariage" ? "" : hintB),
    eventDate: d.date,
    rsvpDeadline: firstRsvpDeadline(d.date, new Date().toISOString().slice(0, 10)) || undefined,
    city: d.city.trim() || "Abidjan",
    introMessage: FIRST_MESSAGE[family],
    templateId: "terracotta",
    theme,
    // La page lit la famille dans ce champ (voir `page-model`).
    eventType: family as unknown as EventType,
    heroImageUrl: SAMPLE_PHOTO[family],
    isPublished: false,
    isLocked: false,
    musicEnabled: false,
    countdownEnabled: true,
    countdownUnits: ["days", "hours", "minutes", "seconds"],
  };
  const name = FIRST_STEP_NAME[family];
  const ceremonies: Ceremony[] =
    d.date || d.time || d.venue.trim()
      ? [
          {
            id: "creation",
            type: "autre",
            label: name,
            name,
            date: d.date,
            timeStart: d.time,
            // Sans lieu, les thèmes répètent la ville : « Abidjan, Abidjan ».
            venue: d.venue.trim() || "Lieu à préciser",
            color: "#4a6741",
            status: "publiée",
            publicSlug: "",
          } as Ceremony,
        ]
      : [];
  return { couple, ceremonies };
}

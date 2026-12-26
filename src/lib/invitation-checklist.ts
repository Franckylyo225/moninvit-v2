/**
 * « Votre invitation » : l'essentiel d'une page, avec ce qui reste à faire.
 * Chaque ligne ouvre le réglage qui la complète.
 */
import { familyCopy } from "./family-copy";
import { mainDate, mainTimeAndVenue, pageProgramme } from "./page-model";
import { themeCapabilities } from "./theme-capabilities";
import { formatFrenchDate, type Ceremony, type Couple } from "./wedding-store";

export type ChecklistTarget = "names" | "date" | "programme" | "message" | "hero" | "replies";

export interface ChecklistItem {
  key: "names" | "date" | "venue" | "programme" | "message" | "photo" | "replies";
  title: string;
  /** Ce qui est réglé, ou ce qu'il faut faire. */
  value: string;
  done: boolean;
  /** Le réglage qui complète cette ligne. */
  target: ChecklistTarget;
}

const text = (v: string | null | undefined) => (v ?? "").trim();

export function invitationChecklist(
  couple: Couple,
  ceremonies: readonly Ceremony[],
  family: string,
): ChecklistItem[] {
  const words = familyCopy(family);
  const day = mainDate(couple, ceremonies);
  const main = mainTimeAndVenue(couple, ceremonies);
  const steps = pageProgramme(ceremonies);
  const names = [text(couple.partner1Name), text(couple.partner2Name)].filter(Boolean);
  const step = family === "mariage" ? "cérémonie" : family === "entreprise" ? "session" : "étape";
  const place = [text(main.venue), text(couple.city)].filter(Boolean).join(", ");
  // Un hommage peut n'avoir que son texte d'hommage, sans avis de décès.
  const message = text(couple.introMessage) || (family === "hommage" ? text(couple.storyBody) : "");

  const items: ChecklistItem[] = [
    {
      key: "names",
      title: words.namesTitle,
      value: names.join(family === "mariage" ? " & " : " · ") || "À compléter",
      done: family === "mariage" ? names.length === 2 : !!text(couple.partner1Name),
      target: "names",
    },
    {
      key: "date",
      title: "Date et heure",
      value: day
        ? [formatFrenchDate(day), main.time.replace(":", " h ").replace(/ h 00$/, " h")]
            .filter(Boolean)
            .join(" · ")
        : "Choisissez la date",
      done: !!day,
      target: "date",
    },
    {
      key: "venue",
      title: "Lieu",
      value: place || "Indiquez où vos invités doivent se rendre",
      done: !!place,
      target: "date",
    },
    {
      key: "programme",
      title: "Programme",
      value: steps.length
        ? `${steps.length} ${step}${steps.length > 1 ? "s" : ""}`
        : `Ajoutez une première ${step}`,
      done: steps.length > 0,
      target: "programme",
    },
    {
      key: "message",
      title: family === "hommage" ? "Annonce et hommage" : words.messageTitle,
      value: message || "Quelques mots pour vos invités",
      done: !!message,
      target: "message",
    },
  ];
  if (themeCapabilities(couple.theme).heroPhoto) {
    items.push({
      key: "photo",
      title: "Photo principale",
      value: couple.heroImageUrl ? "Ajoutée" : "En tête de votre page",
      done: !!couple.heroImageUrl,
      target: "hero",
    });
  }
  items.push({
    key: "replies",
    title: "Réponses des invités",
    value: couple.rsvpEnabled
      ? couple.rsvpDeadline
        ? `Ouvertes jusqu'au ${formatFrenchDate(couple.rsvpDeadline.slice(0, 10))}`
        : "Ouvertes"
      : "Fermées : vos invités ne peuvent pas répondre",
    done: !!couple.rsvpEnabled,
    target: "replies",
  });
  return items;
}

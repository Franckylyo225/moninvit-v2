/**
 * Bloc « Serez-vous des nôtres ? » des thèmes V2 : le bouton de la maquette
 * du thème, qui ouvre le parcours V3 en plein écran (V3.31, V3.32), puis le
 * remerciement à la place du titre.
 */
import * as React from "react";
import type { Ceremony } from "@/lib/wedding-store";
import { emptyAnswer, RsvpScreen, type RsvpAnswer } from "./RsvpScreen";
import { GuestbookReadScreen, GuestbookWriteScreen } from "./GuestbookScreens";
import { familyOfTheme } from "./family";

export interface V2RsvpBlockProps {
  theme: string;
  slug?: string;
  /** Absent : aperçu, rien n'est enregistré. */
  eventId?: string;
  ceremonies: Ceremony[];
  owners?: string;
  eventLine?: string;
  /** Nom de l'événement en tête du formulaire. */
  eventTitle?: string;
  /** Photo principale de l'événement. */
  eventPhoto?: string;
  deadline?: string;
  /** Livre d'or ouvert pour cet événement, et lisible par les invités ou non. */
  guestbook?: { eventId: string; isPublic: boolean } | null;
  onConfirmed?: () => void;
}

const check = (
  <svg
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export function V2RsvpBlock({
  theme,
  slug,
  eventId,
  ceremonies,
  owners = "",
  eventLine,
  eventTitle,
  eventPhoto,
  deadline,
  guestbook,
  onConfirmed,
}: V2RsvpBlockProps) {
  const family = familyOfTheme(theme);
  const published = ceremonies.filter((c) => c.status === "publiée");
  const [screen, setScreen] = React.useState<null | "rsvp" | "gbWrite" | "gbRead">(null);
  const [answer, setAnswer] = React.useState<RsvpAnswer>(() => emptyAnswer(published));
  const [sent, setSent] = React.useState(false);
  const hosts = owners || "vos hôtes";

  const first = answer.firstName.trim();
  const thTitle = first ? `Merci ${first}` : "Merci pour votre réponse";
  const thText = !eventId
    ? "Aperçu : la réponse n'a pas été enregistrée."
    : family === "entreprise"
      ? "Votre inscription est bien enregistrée."
      : "Votre réponse est bien enregistrée.";

  return (
    <div className={`mi-rsvp-v2${sent ? " mi-rsvp-done" : ""}`}>
      {published.length === 0 ? (
        <p className="k-p">Les détails seront ajoutés bientôt. Repassez pour répondre.</p>
      ) : sent ? (
        <>
          <span className="k-ok">{check}</span>
          <h2 className="k-h2">{thTitle}</h2>
          <p className="k-p">{thText}</p>
          <button type="button" className="k-lnk" onClick={() => setScreen("rsvp")}>
            Voir ma réponse
          </button>
        </>
      ) : (
        <button type="button" className="k-btn" onClick={() => setScreen("rsvp")}>
          {check}
          {family === "entreprise" ? "Confirmer ma présence" : "Je serai là"}
        </button>
      )}

      {screen === "rsvp" ? (
        <RsvpScreen
          slug={slug}
          eventId={eventId}
          ceremonies={published}
          owners={hosts}
          eventLine={eventLine}
          eventTitle={eventTitle}
          eventPhoto={eventPhoto}
          deadline={deadline}
          family={family}
          answer={answer}
          setAnswer={setAnswer}
          sent={sent}
          onSent={(a) => {
            setAnswer(a);
            setSent(true);
            onConfirmed?.();
          }}
          onClose={() => setScreen(null)}
          onOpenGuestbook={guestbook ? () => setScreen("gbWrite") : undefined}
        />
      ) : null}
      {screen === "gbWrite" && guestbook ? (
        <GuestbookWriteScreen
          eventId={guestbook.eventId}
          owners={hosts}
          family={family}
          initialName={`${answer.firstName.trim()} ${answer.lastName.trim()}`.trim()}
          preview={!eventId}
          onClose={() => setScreen(null)}
          onRead={guestbook.isPublic ? () => setScreen("gbRead") : undefined}
        />
      ) : null}
      {screen === "gbRead" && guestbook ? (
        <GuestbookReadScreen
          eventId={guestbook.eventId}
          owners={hosts}
          family={family}
          preview={!eventId}
          onClose={() => setScreen(null)}
          onWrite={() => setScreen("gbWrite")}
        />
      ) : null}
    </div>
  );
}

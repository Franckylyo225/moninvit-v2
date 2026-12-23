/**
 * Bloc « Serez-vous des nôtres ? » des thèmes V2 : les boutons de la maquette
 * du thème, qui ouvrent le parcours V3 en plein écran (V3.31, V3.32), puis le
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
  const [answer, setAnswer] = React.useState<RsvpAnswer>(() => emptyAnswer(true, published));
  const [sent, setSent] = React.useState(false);
  const hosts = owners || "vos hôtes";

  const open = (attending: boolean) => {
    if (!sent) setAnswer({ ...answer, attending });
    setScreen("rsvp");
  };

  const first = answer.firstName.trim();
  const thTitle = answer.attending
    ? first
      ? `Merci ${first}`
      : "Merci pour votre réponse"
    : "Merci de nous avoir prévenus";
  const thText = !eventId
    ? "Aperçu : la réponse n'a pas été enregistrée."
    : answer.attending
      ? family === "entreprise"
        ? "Votre inscription est bien enregistrée."
        : "Votre réponse est bien enregistrée."
      : family === "hommage"
        ? "Votre soutien compte pour la famille."
        : family === "entreprise"
          ? "À une prochaine fois."
          : "Nous penserons à vous ce jour-là.";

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
        <>
          <button type="button" className="k-btn" onClick={() => open(true)}>
            {check}
            {family === "entreprise" ? "Confirmer ma présence" : "Je serai là"}
          </button>
          <button type="button" className="k-btn2" onClick={() => open(false)}>
            Je ne pourrai pas venir
          </button>
        </>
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
            if (a.attending) onConfirmed?.();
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

import { useState } from "react";
import { respondToRsvpByToken } from "@/lib/public-wedding.functions";
import type { Ceremony, ThemeId } from "@/lib/wedding-store";
import { resolveRsvpDesign } from "@/lib/rsvp-design";
import { RsvpHonorCard } from "./rsvp-honor-card";
import { RsvpCalendarNote } from "./rsvp-calendar-note";
import { readableError, rsvpStatusMessage } from "@/lib/rsvp-errors";
import { isV2Theme } from "@/lib/themes-v2";

interface Props {
  theme?: ThemeId;
  slug: string;
  token: string;
  guestName: string;
  ceremonies?: Ceremony[];
  onConfirmed?: () => void;
}

/**
 * RSVP simplifié pour un invité identifié par son lien personnel :
 * deux boutons, pas de formulaire, réponse rattachée à sa fiche existante.
 */
export function IdentifiedRsvp({
  theme,
  slug,
  token,
  guestName,
  ceremonies = [],
  onConfirmed,
}: Props) {
  const design = resolveRsvpDesign(theme);
  const [status, setStatus] = useState<"idle" | "confirmé" | "décliné">("idle");
  const [pending, setPending] = useState<null | "yes" | "no">(null);
  const [error, setError] = useState<string | null>(null);

  const respond = async (attending: boolean) => {
    setError(null);
    setPending(attending ? "yes" : "no");
    try {
      const { status } = await respondToRsvpByToken({
        data: { slug, token, attending, companions: 0 },
      });
      if (status !== "ok") {
        throw new Error(rsvpStatusMessage(status) ?? "Réponse impossible pour le moment.");
      }
      setStatus(attending ? "confirmé" : "décliné");
      if (attending) onConfirmed?.();
    } catch (e) {
      setError(readableError(e));
    } finally {
      setPending(null);
    }
  };

  const firstName = guestName.trim().split(/\s+/)[0] || guestName;

  // Thèmes V2 : mêmes boutons et même remerciement que la maquette, dans le
  // bloc du thème, sans l'ancienne carte.
  if (isV2Theme(theme)) {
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
    return (
      <div className={`mi-rsvp-v2${status === "idle" ? "" : " mi-rsvp-done"}`}>
        {status === "idle" ? (
          <>
            <button
              type="button"
              className="k-btn"
              disabled={pending !== null}
              onClick={() => respond(true)}
            >
              {check}
              {pending === "yes" ? "Envoi…" : "Je serai là"}
            </button>
            <button
              type="button"
              className="k-btn2"
              disabled={pending !== null}
              onClick={() => respond(false)}
            >
              {pending === "no" ? "Envoi…" : "Je ne pourrai pas venir"}
            </button>
          </>
        ) : (
          <>
            <span className="k-ok">{check}</span>
            <h2 className="k-h2">
              {status === "confirmé" ? `Merci ${firstName}` : "Merci de nous avoir prévenus"}
            </h2>
            <p className="k-p">
              {status === "confirmé"
                ? "Votre présence est confirmée."
                : "Votre réponse est bien enregistrée."}
            </p>
            <button type="button" className="k-lnk" onClick={() => setStatus("idle")}>
              Modifier ma réponse
            </button>
          </>
        )}
        {error ? <p className="k-p">{error}</p> : null}
      </div>
    );
  }

  return (
    <RsvpHonorCard
      design={design}
      eyebrow={design.eyebrow}
      title={status === "idle" ? `Bonjour ${firstName}` : `Merci ${firstName} !`}
      description={
        status === "confirmé"
          ? "Votre présence est confirmée. Nous avons hâte de vous voir !"
          : status === "décliné"
            ? "Votre réponse est enregistrée. Vous nous manquerez."
            : "Cette invitation vous est personnellement adressée. Un clic suffit pour répondre."
      }
    >
      {status === "idle" ? (
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => respond(true)}
            className={
              "inline-flex min-h-12 w-full max-w-xs items-center justify-center border px-7 py-3 text-[11px] uppercase tracking-[0.22em] transition duration-200 hover:-translate-y-0.5 hover:opacity-95 disabled:opacity-60 sm:w-auto " +
              design.fieldRadius
            }
            style={{
              background: design.accent,
              color: design.accentInk,
              fontFamily: design.eyebrowFont,
              borderColor: design.accentInk,
              boxShadow: `0 0 0 3px ${design.accent}, 0 14px 30px -15px ${design.accent}`,
            }}
          >
            {pending === "yes" ? "Envoi…" : "Confirmer ma présence"}
          </button>
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => respond(false)}
            className={
              "inline-flex w-full max-w-xs items-center justify-center border px-6 py-3 text-[11px] uppercase tracking-[0.25em] transition hover:opacity-90 disabled:opacity-60 sm:w-auto " +
              design.fieldRadius
            }
            style={{
              borderColor: design.border,
              color: design.mutedInk,
              fontFamily: design.eyebrowFont,
            }}
          >
            {pending === "no" ? "Envoi…" : "Ne pourra pas venir"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-[11px] uppercase tracking-[0.25em] underline underline-offset-4"
          style={{ color: design.accent, fontFamily: design.eyebrowFont }}
        >
          Modifier ma réponse
        </button>
      )}

      {status === "confirmé" ? <RsvpCalendarNote design={design} ceremonies={ceremonies} /> : null}

      {error ? (
        <p className="mt-4 text-xs" style={{ color: design.accent }}>
          {error}
        </p>
      ) : null}
    </RsvpHonorCard>
  );
}

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { submitPublicRsvp } from "@/lib/public-wedding.functions";
import type { Ceremony, ThemeId } from "@/lib/wedding-store";
import { ceremonyTimeStart } from "@/lib/wedding-store";
import { guestTypeMeta, guestTypeOrder, type GuestType } from "@/lib/guest-meta";
import { resolveRsvpDesign, type RsvpDesign } from "@/lib/rsvp-design";
import { RsvpOrnament } from "./rsvp-ornament";
import { RsvpHonorCard } from "./rsvp-honor-card";
import { RsvpCalendarNote } from "./rsvp-calendar-note";
import { PhoneField } from "@/components/ui/PhoneField";
import { readableError, rsvpStatusMessage } from "@/lib/rsvp-errors";
import { isV2Theme, V2_THEME_DEFS } from "@/lib/themes-v2";

/**
 * Public RSVP form.
 *
 * Prefers a per-theme design (`theme`) so the palette, typography and
 * ornament match the invitation. Falls back to a neutral tone-based mapping
 * for legacy callers that only know a template tone.
 */
type LegacyTone = "warm" | "dark" | "gold" | "tropical" | "deco";

interface Props {
  theme?: ThemeId;
  /** @deprecated Use `theme` for full per-theme styling. */
  tone?: LegacyTone;
  eventId?: string;
  ceremonies?: Ceremony[];
  /** Called once when the guest successfully confirms their attendance. */
  onConfirmed?: () => void;
  /** Slug public : permet d'inscrire le visiteur dans la liste d'invités. */
  slug?: string;
}

// Legacy tone → representative theme (kept only for invitation.tsx preview)
const TONE_TO_THEME: Record<LegacyTone, ThemeId> = {
  warm: "terracotta-boheme",
  dark: "monochrome",
  gold: "or-antique",
  tropical: "confetti",
  deco: "or-antique",
};

export function TemplateRsvpForm({
  theme,
  tone,
  eventId,
  ceremonies = [],
  onConfirmed,
  slug,
}: Props) {
  const resolvedTheme: ThemeId | undefined = theme ?? (tone ? TONE_TO_THEME[tone] : undefined);
  const design = resolveRsvpDesign(resolvedTheme);

  const published = ceremonies.filter((c) => c.status === "publiée");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guestType, setGuestType] = useState<GuestType | "">("");
  const [plus, setPlus] = useState(0);
  /** Oui ou non : les thèmes V2 proposent les deux réponses. */
  const [attending, setAttending] = useState(true);
  // Le lien avec les mariés n'a de sens que pour un mariage.
  const askGuestType =
    !isV2Theme(resolvedTheme) || V2_THEME_DEFS[resolvedTheme].eventFamilies?.[0] === "mariage";
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const canSubmit = useMemo(
    () =>
      name.trim().length > 1 && (guestType !== "" || !attending || !askGuestType) && !submitting,
    [name, guestType, attending, askGuestType, submitting],
  );

  const reset = () => {
    setDone(false);
    setName("");
    setPhone("");
    setGuestType("");
    setPlus(0);
    setError(null);
  };

  const submit = async (): Promise<boolean> => {
    setError(null);
    if (!eventId) {
      setDone(true);
      if (attending) onConfirmed?.();
      return true;
    }
    setSubmitting(true);
    try {
      if (!slug) {
        setError("Cette page d’invitation n’est plus disponible.");
        return false;
      }
      const { status } = await submitPublicRsvp({
        data: {
          slug,
          name: name.trim(),
          phone: phone || null,
          guestType: guestType || null,
          companions: attending ? plus : 0,
          attending,
        },
      });
      if (status === "ok") {
        setDone(true);
        if (attending) onConfirmed?.();
        return true;
      }
      const known = rsvpStatusMessage(status);
      setError(known ?? "La confirmation n’a pas pu être enregistrée.");
      return false;
    } catch (e) {
      setError(readableError(e));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const noPublished = !published.length;

  const modal = open
    ? createPortal(
        <RsvpModal
          design={design}
          published={published}
          attending={attending}
          askGuestType={askGuestType}
          name={name}
          setName={setName}
          phone={phone}
          setPhone={setPhone}
          guestType={guestType}
          setGuestType={setGuestType}
          plus={plus}
          setPlus={setPlus}
          submitting={submitting}
          canSubmit={canSubmit}
          error={error}
          onClose={() => setOpen(false)}
          onSubmit={async () => {
            const ok = await submit();
            if (ok) setOpen(false);
          }}
        />,
        document.body,
      )
    : null;

  // Thèmes V2 : le formulaire prend la forme du bloc de la maquette, dont le
  // thème pose déjà le titre. Rien de l'ancienne carte n'est imbriqué.
  if (isV2Theme(resolvedTheme)) {
    const family = V2_THEME_DEFS[resolvedTheme].eventFamilies?.[0];
    const first = name.trim().split(/\s+/)[0] || "";
    const thTitle = attending
      ? first
        ? `Merci ${first}`
        : "Merci pour votre réponse"
      : "Merci de nous avoir prévenus";
    const thText = !eventId
      ? "Aperçu : la réponse n'a pas été enregistrée."
      : attending
        ? family === "entreprise"
          ? "Votre inscription est bien enregistrée."
          : "Votre réponse est bien enregistrée."
        : family === "hommage"
          ? "Votre soutien compte pour la famille."
          : family === "entreprise"
            ? "À une prochaine fois."
            : "Nous penserons à vous ce jour-là.";
    const ask = (yes: boolean) => {
      setAttending(yes);
      setError(null);
      setOpen(true);
    };
    return (
      <div className={`mi-rsvp-v2${done ? " mi-rsvp-done" : ""}`}>
        {noPublished ? (
          <p className="k-p">Les détails seront ajoutés bientôt. Repassez pour répondre.</p>
        ) : done ? (
          <>
            <span className="k-ok">
              <svg
                width="28"
                height="28"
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
            </span>
            <h2 className="k-h2">{thTitle}</h2>
            <p className="k-p">{thText}</p>
            <button type="button" className="k-lnk" onClick={reset}>
              Modifier ma réponse
            </button>
          </>
        ) : (
          <>
            <button type="button" className="k-btn" onClick={() => ask(true)}>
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
              {family === "entreprise" ? "Confirmer ma présence" : "Je serai là"}
            </button>
            <button type="button" className="k-btn2" onClick={() => ask(false)}>
              Je ne pourrai pas venir
            </button>
          </>
        )}
        {modal}
      </div>
    );
  }

  return (
    <>
      <RsvpHonorCard
        design={design}
        eyebrow={design.eyebrow}
        title={done ? `Merci ${name.split(" ")[0] || ""} !` : "Confirmez votre venue"}
        description={
          noPublished
            ? "Les détails seront ajoutés bientôt. Repassez pour confirmer."
            : done
              ? eventId
                ? "Votre réponse est bien enregistrée."
                : "Aperçu — la réponse n'a pas été enregistrée."
              : "Répondez en quelques secondes pour nous aider à préparer cette belle journée."
        }
      >
        {!noPublished && (
          <button
            type="button"
            onClick={() => {
              if (done) reset();
              setOpen(true);
            }}
            className={
              "mt-7 inline-flex min-h-12 max-w-full items-center justify-center gap-2 border px-7 py-3 text-[11px] uppercase tracking-[0.22em] transition duration-200 hover:-translate-y-0.5 hover:opacity-95 " +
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
            {done ? "Modifier ma réponse" : "Je serai présent(e)"}
          </button>
        )}

        {done && !noPublished ? <RsvpCalendarNote design={design} ceremonies={published} /> : null}
      </RsvpHonorCard>

      {modal}
    </>
  );
}

interface ModalProps {
  design: RsvpDesign;
  published: Ceremony[];
  /** Faux : réponse « Je ne pourrai pas venir », seul le nom est demandé. */
  attending?: boolean;
  /** Faux hors mariage : pas de « Parent de la mariée, Ami du marié… ». */
  askGuestType?: boolean;
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  guestType: GuestType | "";
  setGuestType: (v: GuestType) => void;
  plus: number;
  setPlus: (fn: (v: number) => number) => void;
  submitting: boolean;
  canSubmit: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: () => void;
}

function RsvpModal({
  design: d,
  published,
  attending = true,
  askGuestType = true,
  name,
  setName,
  phone,
  setPhone,
  guestType,
  setGuestType,
  plus,
  setPlus,
  submitting,
  canSubmit,
  error,
  onClose,
  onSubmit,
}: ModalProps) {
  const inputStyle: React.CSSProperties = {
    background: d.inputBg,
    borderColor: d.inputBorder,
    color: d.inputInk,
    fontFamily: d.bodyFont,
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={
          "relative flex max-h-[92dvh] w-full max-w-full flex-col overflow-hidden sm:max-w-lg " +
          d.modalRadius
        }
        style={{
          background: d.surface,
          color: d.ink,
          borderTop: `1px solid ${d.border}`,
          fontFamily: d.bodyFont,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 z-10 grid size-9 shrink-0 place-items-center rounded-full text-lg opacity-70 hover:opacity-100"
          style={{ border: `1px solid ${d.border}`, color: d.ink }}
        >
          ×
        </button>

        <div
          className="overflow-y-auto overscroll-contain px-4 pb-8 pt-6 sm:px-7"
          style={{ paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}
        >
          <RsvpOrnament kind={d.ornament} color={d.accent} className="mx-auto block h-5 w-24" />
          <p
            className="mt-3 text-center text-[10px] uppercase tracking-[0.35em]"
            style={{ color: d.accent, fontFamily: d.eyebrowFont }}
          >
            {d.eyebrow}
          </p>
          <h4
            className={"mt-2 text-center text-2xl sm:text-3xl " + (d.headingItalic ? "italic" : "")}
            style={{ fontFamily: d.headingFont, color: d.ink }}
          >
            {attending ? "Votre présence" : "Votre réponse"}
          </h4>
          {!attending ? (
            <p className="mt-2 text-center text-sm" style={{ color: d.mutedInk }}>
              Indiquez votre nom pour que vos hôtes sachent que vous ne pourrez pas venir.
            </p>
          ) : null}

          <div className="mt-6 space-y-3">
            <input
              data-rsvp-input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Votre nom complet"
              className={"w-full max-w-full border px-4 py-3 text-sm outline-none " + d.fieldRadius}
              style={{ ...inputStyle, ...placeholderVar(d.placeholderInk) }}
            />
            {attending ? (
              <PhoneField
                value={phone || undefined}
                onChange={(v: string | undefined) => setPhone(v ?? "")}
                placeholder="Téléphone WhatsApp (optionnel)"
                showError
              />
            ) : null}
          </div>

          {attending && askGuestType ? (
            <div className="mt-6">
              <p
                className="text-[10px] uppercase tracking-[0.25em]"
                style={{ color: d.mutedInk, fontFamily: d.eyebrowFont }}
              >
                Vous êtes…
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {guestTypeOrder.map((g) => {
                  const meta = guestTypeMeta[g];
                  const active = guestType === g;
                  return (
                    <Chip key={g} active={active} design={d} onClick={() => setGuestType(g)}>
                      {meta.label}
                    </Chip>
                  );
                })}
              </div>
            </div>
          ) : null}

          {attending && published.length > 0 && (
            <div
              className="mt-4 max-w-full overflow-hidden p-4"
              style={{
                border: `1px solid ${d.border}`,
                borderRadius: "1rem",
                background: d.bg,
              }}
            >
              <p
                className="text-[10px] uppercase tracking-[0.25em]"
                style={{ color: d.mutedInk, fontFamily: d.eyebrowFont }}
              >
                Événements
              </p>
              <div className="mt-2 space-y-2">
                {published.map((c) => (
                  <div key={c.id} className="flex min-w-0 items-center gap-3">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p
                        className="truncate text-[9px] uppercase tracking-wider"
                        style={{ color: d.mutedInk }}
                      >
                        {ceremonyTimeStart(c) ? `${ceremonyTimeStart(c)} · ` : ""}
                        {c.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error ? <p className="mt-3 text-center text-xs text-red-500">{error}</p> : null}

          <button
            disabled={!canSubmit}
            onClick={onSubmit}
            className={
              "mt-6 w-full py-4 text-[11px] uppercase tracking-[0.25em] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 " +
              d.fieldRadius
            }
            style={{
              background: d.accent,
              color: d.accentInk,
              fontFamily: d.eyebrowFont,
            }}
          >
            {submitting ? "Envoi…" : attending ? "Confirmer ma venue" : "Envoyer ma réponse"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Chip({
  children,
  active,
  design: d,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  design: RsvpDesign;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={"max-w-full break-words px-3 py-1.5 text-xs transition " + d.chipRadius}
      style={
        active
          ? {
              background: d.accent,
              color: d.accentInk,
              border: `1px solid ${d.accent}`,
              fontFamily: d.eyebrowFont,
            }
          : {
              background: "transparent",
              color: d.mutedInk,
              border: `1px solid ${d.border}`,
              fontFamily: d.eyebrowFont,
            }
      }
    >
      {children}
    </button>
  );
}

/**
 * Inline CSS variable read by the `[data-rsvp-input]::placeholder` rule in
 * src/styles.css so each input inherits the themed placeholder color.
 */
function placeholderVar(color: string): React.CSSProperties {
  return { ["--rsvp-placeholder" as never]: color } as React.CSSProperties;
}

/**
 * Réponse de l'invité (maquettes V3.31 et V3.32) : le formulaire complet en
 * plein écran, puis le récapitulatif de la réponse envoyée.
 */
import * as React from "react";
import { CalendarDays, Check, Heart, Minus, Plus, Wine, Mail } from "lucide-react";
import { submitPublicRsvp } from "@/lib/public-wedding.functions";
import { ceremonyTimeStart, ceremonyVenue, type Ceremony } from "@/lib/wedding-store";
import { LazyPhoneField } from "@/components/ui/LazyPhoneField";
import { readableError, rsvpStatusMessage } from "@/lib/rsvp-errors";
import {
  FieldLabel,
  FRAMBOISE,
  inputCls,
  PrimaryButton,
  SecondaryButton,
  SectionTitle,
  textareaCls,
  V3Screen,
} from "./Screen";
import type { GuestFamily } from "./family";

export interface RsvpAnswer {
  firstName: string;
  lastName: string;
  phone: string;
  attending: boolean;
  people: number;
  companionNames: string;
  ceremonyIds: string[];
  dietaryNotes: string;
  message: string;
}

export const emptyAnswer = (attending: boolean, ceremonies: Ceremony[]): RsvpAnswer => ({
  firstName: "",
  lastName: "",
  phone: "",
  attending,
  people: 1,
  companionNames: "",
  ceremonyIds: ceremonies.map((c) => c.id),
  dietaryNotes: "",
  message: "",
});

const MAX_PEOPLE = 10;

function dayLabel(c: Ceremony, long = false) {
  const d = c.date ? new Date(`${c.date}T12:00:00`) : null;
  const day =
    d && !Number.isNaN(d.getTime())
      ? d.toLocaleDateString(
          "fr-FR",
          long
            ? { weekday: "long", day: "numeric", month: "long" }
            : { weekday: "short", day: "numeric", month: "short" },
        )
      : "";
  const t = ceremonyTimeStart(c);
  const time = t
    ? t.replace(/^(\d{1,2}):00$/, "$1 h").replace(/^(\d{1,2}):(\d{2})$/, "$1 h $2")
    : "";
  return [day.charAt(0).toUpperCase() + day.slice(1), time].filter(Boolean).join(" · ");
}

function agendaUrl(c: Ceremony | undefined, title: string) {
  if (!c?.date) return "";
  const t = ceremonyTimeStart(c) || "12:00";
  const start = new Date(
    `${c.date}T${/^\d{1,2}:\d{2}$/.test(t) ? t.padStart(5, "0") : "12:00"}:00Z`,
  );
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 3 * 36e5);
  const fmt = (x: Date) =>
    x
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${fmt(start)}/${fmt(end)}`,
    location: ceremonyVenue(c),
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

function maskPhone(p: string) {
  const digits = p.replace(/\s+/g, "");
  if (digits.length < 8) return p;
  return `${digits.slice(0, digits.length - 6)} •• •• ${digits.slice(-2)}`;
}

interface Props {
  slug?: string;
  /** Absent : aperçu, rien n'est enregistré. */
  eventId?: string;
  ceremonies: Ceremony[];
  owners: string;
  /** « Mariage · samedi 9 janvier 2027 · Abidjan » */
  eventLine?: string;
  /** Nom de l'événement en tête du formulaire. */
  eventTitle?: string;
  /** Photo principale de l'événement. */
  eventPhoto?: string;
  /** « Avant le 2 janv. » */
  deadline?: string;
  family: GuestFamily;
  answer: RsvpAnswer;
  setAnswer: (a: RsvpAnswer) => void;
  /** Réponse déjà envoyée : on ouvre sur le récapitulatif. */
  sent: boolean;
  onSent: (a: RsvpAnswer) => void;
  onClose: () => void;
  /** Livre d'or ouvert : bouton « {family === "hommage" ? "Laisser un mot à la famille" : "Écrire dans le livre d'or"} » après l'envoi. */
  onOpenGuestbook?: () => void;
}

export function RsvpScreen(props: Props) {
  return props.sent ? <RsvpSent {...props} /> : <RsvpForm {...props} />;
}

function RsvpForm({
  slug,
  eventId,
  ceremonies,
  owners,
  eventLine,
  eventTitle,
  eventPhoto,
  deadline,
  family,
  answer: a,
  setAnswer,
  onSent,
  onClose,
}: Props) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const set = (patch: Partial<RsvpAnswer>) => setAnswer({ ...a, ...patch });
  const name = `${a.firstName.trim()} ${a.lastName.trim()}`.trim();
  const canSend =
    a.firstName.trim().length > 0 &&
    name.length > 1 &&
    (!a.attending || ceremonies.length <= 1 || a.ceremonyIds.length > 0) &&
    !busy;

  async function send() {
    setError(null);
    if (!eventId || !slug) {
      onSent(a);
      return;
    }
    setBusy(true);
    try {
      const { status } = await submitPublicRsvp({
        data: {
          slug,
          name,
          phone: a.phone || null,
          attending: a.attending,
          companions: a.attending ? a.people - 1 : 0,
          ceremonyIds: a.attending ? a.ceremonyIds : undefined,
          companionNames: a.attending && a.people > 1 ? a.companionNames : null,
          dietaryNotes: a.attending ? a.dietaryNotes : null,
          message: a.message || null,
        },
      });
      if (status === "ok") onSent(a);
      else setError(rsvpStatusMessage(status) ?? "La réponse n'a pas pu être enregistrée.");
    } catch (e) {
      setError(readableError(e));
    } finally {
      setBusy(false);
    }
  }

  // Entreprise et hommage : des mots sobres.
  const sober = family === "entreprise" || family === "hommage";
  return (
    <V3Screen
      label="Votre réponse"
      title="Votre réponse"
      onClose={onClose}
      right={
        deadline ? (
          <span
            className="shrink-0 rounded-pilule px-3 py-1.5 text-[12px] font-extrabold"
            style={{ background: "#FDE7EC", color: "#B4123A" }}
          >
            {deadline}
          </span>
        ) : null
      }
      footer={
        <>
          {error ? (
            <p
              role="alert"
              className="mb-3 text-center text-[14px] font-semibold"
              style={{ color: "#B4123A" }}
            >
              {error}
            </p>
          ) : null}
          <PrimaryButton disabled={!canSend} onClick={send}>
            {busy ? "Envoi…" : "Envoyer ma réponse"}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex items-center gap-3.5 rounded-feuille border border-v3-border bg-white p-3 pr-5">
        {eventPhoto ? (
          <img
            src={eventPhoto}
            alt=""
            className="size-16 shrink-0 rounded-[14px] object-cover"
            loading="lazy"
          />
        ) : null}
        <div className={`min-w-0 ${eventPhoto ? "" : "px-2 py-1"}`}>
          <p className="text-[17px] font-extrabold leading-tight">{eventTitle || owners}</p>
          {eventLine ? (
            <p className="mt-1 text-[14px] leading-snug text-v3-muted">{eventLine}</p>
          ) : null}
        </div>
      </div>

      <SectionTitle>Vous</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel htmlFor="rsvp-first">Prénom</FieldLabel>
          <input
            id="rsvp-first"
            className={inputCls}
            value={a.firstName}
            onChange={(e) => set({ firstName: e.target.value })}
            autoComplete="given-name"
            maxLength={60}
          />
        </div>
        <div>
          <FieldLabel htmlFor="rsvp-last">Nom</FieldLabel>
          <input
            id="rsvp-last"
            className={inputCls}
            value={a.lastName}
            onChange={(e) => set({ lastName: e.target.value })}
            autoComplete="family-name"
            maxLength={60}
          />
        </div>
      </div>
      <div className="mt-4">
        <FieldLabel optional>Numéro de téléphone</FieldLabel>
        <LazyPhoneField
          value={a.phone || undefined}
          onChange={(v) => set({ phone: v ?? "" })}
          placeholder="07 00 00 00 00"
        />
        <p className="mt-2 text-[13px] leading-snug text-v3-muted">
          Seuls vos hôtes le voient, pour vous joindre si besoin. Jamais affiché sur la page.
        </p>
      </div>

      <div className="my-7 h-px bg-v3-border" />
      <p className="mb-3 text-[12px] font-extrabold uppercase tracking-[0.12em] text-v3-muted">
        {sober ? "Serez-vous présent·e ?" : "Serez-vous des nôtres ?"}
      </p>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Votre présence">
        {(
          [
            [
              true,
              sober ? "Je serai présent·e" : "Oui, avec joie",
              family === "hommage" ? Check : Wine,
            ],
            [false, "Je ne pourrai pas", Mail],
          ] as const
        ).map(([val, label, Icon]) => {
          const on = a.attending === val;
          return (
            <button
              key={String(val)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => set({ attending: val })}
              className={`flex min-h-[92px] flex-col items-start justify-between rounded-feuille border-[1.5px] bg-white p-4 text-left text-[16px] font-extrabold transition ${
                on ? "border-v3-ink shadow-[0_0_0_1px_#16110F]" : "border-v3-border"
              }`}
            >
              <Icon size={22} aria-hidden="true" style={{ color: on ? FRAMBOISE : "#8A807B" }} />
              {label}
            </button>
          );
        })}
      </div>

      {a.attending ? (
        <>
          {ceremonies.length > 1 ? (
            <div className="mt-6">
              <FieldLabel>
                {family === "mariage" ? "À quelles cérémonies ?" : "À quelles étapes ?"}
              </FieldLabel>
              <div className="rounded-feuille border border-v3-border bg-white px-4">
                {ceremonies.map((c, i) => {
                  const on = a.ceremonyIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex min-h-[64px] cursor-pointer items-center gap-3.5 py-3 ${i ? "border-t border-v3-border" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={on}
                        onChange={() =>
                          set({
                            ceremonyIds: on
                              ? a.ceremonyIds.filter((x) => x !== c.id)
                              : [...a.ceremonyIds, c.id],
                          })
                        }
                      />
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-[7px] border-[1.5px] ${on ? "border-v3-ink bg-v3-ink text-white" : "border-v3-border-soft"}`}
                        aria-hidden="true"
                      >
                        {on ? <Check size={15} strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[16px] font-bold">{c.name || c.label}</span>
                        <span className="block text-[13px] text-v3-muted">
                          {[dayLabel(c), ceremonyVenue(c)].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-6">
            <FieldLabel>Combien serez-vous ?</FieldLabel>
            <div className="flex items-center rounded-feuille border border-v3-border bg-white p-3">
              <button
                type="button"
                aria-label="Une personne de moins"
                disabled={a.people <= 1}
                onClick={() => set({ people: a.people - 1 })}
                className="grid size-11 place-items-center rounded-full border border-v3-border-soft disabled:opacity-40"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <div className="flex-1 text-center" aria-live="polite">
                <div className="text-[26px] font-extrabold leading-none">{a.people}</div>
                <div className="mt-1 text-[12px] text-v3-muted">
                  {a.people === 1 ? "vous seul·e" : `vous + ${a.people - 1}`}
                </div>
              </div>
              <button
                type="button"
                aria-label="Une personne de plus"
                disabled={a.people >= MAX_PEOPLE}
                onClick={() => set({ people: a.people + 1 })}
                className="grid size-11 place-items-center rounded-full border border-v3-border-soft disabled:opacity-40"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {a.people > 1 ? (
            <div className="mt-6">
              <FieldLabel htmlFor="rsvp-comp">
                {a.people === 2
                  ? "Prénom et nom de la personne qui vous accompagne"
                  : "Prénoms et noms des personnes qui vous accompagnent"}
              </FieldLabel>
              <input
                id="rsvp-comp"
                className={inputCls}
                value={a.companionNames}
                onChange={(e) => set({ companionNames: e.target.value })}
                maxLength={300}
              />
              <p className="mt-2 text-[13px] text-v3-muted">
                Pour leur réserver une place au plan de table.
              </p>
            </div>
          ) : null}

          <div className="mt-6">
            <FieldLabel htmlFor="rsvp-diet" optional>
              Régime ou remarque
            </FieldLabel>
            <textarea
              id="rsvp-diet"
              className={textareaCls}
              value={a.dietaryNotes}
              onChange={(e) => set({ dietaryNotes: e.target.value })}
              maxLength={500}
              placeholder="Allergie, régime, mobilité réduite…"
            />
          </div>
        </>
      ) : null}

      <div className="mt-6">
        <FieldLabel htmlFor="rsvp-msg" optional>
          Un mot pour {owners} ?
        </FieldLabel>
        <textarea
          id="rsvp-msg"
          className={textareaCls}
          value={a.message}
          onChange={(e) => set({ message: e.target.value })}
          maxLength={500}
        />
      </div>
    </V3Screen>
  );
}

function RsvpSent({
  eventId,
  family,
  ceremonies,
  owners,
  answer: a,
  onClose,
  onOpenGuestbook,
}: Props) {
  const chosen = ceremonies.filter((c) => a.ceremonyIds.includes(c.id));
  const shown = a.attending ? (chosen.length ? chosen : ceremonies) : [];
  const first = [...shown].sort((x, y) =>
    `${x.date}${ceremonyTimeStart(x)}`.localeCompare(`${y.date}${ceremonyTimeStart(y)}`),
  )[0];
  const name = `${a.firstName.trim()} ${a.lastName.trim()}`.trim();
  const rows: [string, string][] = [
    ["Nom", name],
    ...(a.phone ? ([["Téléphone", maskPhone(a.phone)]] as [string, string][]) : []),
    [
      "Présence",
      a.attending ? `Oui · ${a.people} personne${a.people > 1 ? "s" : ""}` : "Ne pourra pas venir",
    ],
    ...(a.attending && a.people > 1 && a.companionNames.trim()
      ? ([["Accompagnant", a.companionNames.trim()]] as [string, string][])
      : []),
    ...(a.attending && ceremonies.length > 1
      ? ([
          [
            family === "mariage" ? "Cérémonies" : "Étapes",
            shown.map((c) => c.name || c.label).join(", "),
          ],
        ] as [string, string][])
      : []),
    ...(a.attending && first ? ([["Rendez-vous", dayLabel(first)]] as [string, string][]) : []),
  ];
  const agenda = a.attending ? agendaUrl(first, owners) : "";

  return (
    <V3Screen label="Réponse envoyée" onClose={onClose}>
      <div className="flex flex-col items-center pt-2 text-center">
        <span
          className="grid size-[76px] place-items-center rounded-full text-white"
          style={{ background: FRAMBOISE, boxShadow: "0 14px 34px -12px rgba(232,32,80,.6)" }}
        >
          <Check size={34} strokeWidth={2.6} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-[30px] font-extrabold tracking-tight">
          Merci {a.firstName.trim()}
        </h2>
        <p className="mt-1 text-[15px] text-v3-muted">
          {eventId
            ? `Votre réponse est bien arrivée chez ${owners}.`
            : "Aperçu : la réponse n'a pas été enregistrée."}
        </p>
      </div>
      <dl className="mt-6 rounded-feuille border border-v3-border bg-white px-5">
        {rows.map(([k, v], i) => (
          <div
            key={k}
            className={`flex items-baseline justify-between gap-4 py-3.5 ${i ? "border-t border-v3-border" : ""}`}
          >
            <dt className="text-[14px] text-v3-muted">{k}</dt>
            <dd className="text-right text-[14px] font-extrabold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-col gap-3">
        {onOpenGuestbook ? (
          <PrimaryButton onClick={onOpenGuestbook}>
            <Heart size={18} aria-hidden="true" />{" "}
            {family === "hommage" ? "Laisser un mot à la famille" : "Écrire dans le livre d'or"}
          </PrimaryButton>
        ) : null}
        {agenda ? (
          <SecondaryButton href={agenda}>
            <CalendarDays size={18} aria-hidden="true" /> Ajouter à mon agenda
          </SecondaryButton>
        ) : null}
      </div>
    </V3Screen>
  );
}

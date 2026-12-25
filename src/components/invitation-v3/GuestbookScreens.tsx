/**
 * Livre d'or côté invité (maquettes V3.33 et V3.34) : écrire un mot, lire les
 * mots publics. Pas de photo (choix produit).
 */
import { familyCopy } from "@/lib/family-copy";
import * as React from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Heart, Pencil } from "lucide-react";
import {
  likeGuestbookEntry,
  listPublicGuestbook,
  submitGuestbookMessage,
} from "@/lib/guestbook.functions";
import {
  Chip,
  FieldLabel,
  FRAMBOISE,
  inputCls,
  PrimaryButton,
  textareaCls,
  V3Screen,
} from "./Screen";
import {
  hostsWord,
  readFiltersFor,
  relationsFor,
  suggestionsFor,
  type GuestFamily,
} from "./family";

const MAX_MESSAGE = 500;

interface PublicMessage {
  id: string;
  author_name: string;
  author_relation?: string | null;
  message: string;
  likes?: number;
  created_at: string | Date;
}

const PREVIEW: PublicMessage[] = [
  {
    id: "p1",
    author_name: "Awa",
    author_relation: "Amis",
    message: "Tout notre amour pour cette belle journée. Que la suite soit pleine de rires.",
    likes: 12,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "p2",
    author_name: "Koffi",
    author_relation: "Famille",
    message: "Hâte de vous retrouver. À très vite.",
    likes: 4,
    created_at: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

const PREVIEW_HOMMAGE = ["Son souvenir reste vivant en nous.", "Toutes nos pensées à la famille."];

/** Des messages d'exemple pour l'aperçu de l'éditeur, selon le type d'événement. */
const previewFor = (family: GuestFamily): PublicMessage[] =>
  family === "hommage" ? PREVIEW.map((m, i) => ({ ...m, message: PREVIEW_HOMMAGE[i] })) : PREVIEW;

/** Les condoléances s'adressent à la famille, pas à la personne honorée. */
const toWhom = (family: GuestFamily, owners: string) =>
  family === "hommage" ? hostsWord(family) : owners;

function ago(d: string | Date) {
  const t = new Date(d).getTime();
  if (Number.isNaN(t)) return "";
  const days = Math.floor((Date.now() - t) / 86400000);
  if (days <= 0) return "aujourd'hui";
  if (days === 1) return "hier";
  if (days < 30) return `${days} j`;
  return new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

function initials(n: string) {
  return (
    n
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "·"
  );
}

const AVATAR = ["#16110F", "#4A423E", "#C08A5B", FRAMBOISE, "#2A4A2E", "#3B4A7A"];

/* ------------------------------------------------------------ écrire --- */

export function GuestbookWriteScreen({
  eventId,
  owners,
  family,
  initialName = "",
  preview = false,
  onClose,
  onRead,
}: {
  eventId: string;
  owners: string;
  family: GuestFamily;
  initialName?: string;
  preview?: boolean;
  onClose: () => void;
  /** Lien « Lire les messages » après l'envoi, si le livre d'or est public. */
  onRead?: () => void;
}) {
  const submit = useServerFn(submitGuestbookMessage);
  const [name, setName] = React.useState(initialName);
  const [relation, setRelation] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isPrivate, setIsPrivate] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState(false);
  const hosts = hostsWord(family);

  async function send() {
    setError(null);
    if (preview) return setSent(true);
    setBusy(true);
    try {
      await submit({
        data: {
          eventId,
          authorName: name.trim(),
          message: message.trim(),
          authorRelation: relation || null,
          isPrivate,
        },
      });
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Le message n'a pas pu être envoyé.");
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <V3Screen label="Message envoyé" onClose={onClose}>
        <div className="flex flex-col items-center pt-10 text-center">
          <span
            className="grid size-[76px] place-items-center rounded-full text-white"
            style={{ background: FRAMBOISE }}
          >
            <Check size={34} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-[28px] font-extrabold tracking-tight">Merci pour votre mot</h2>
          <p className="mt-2 max-w-[300px] text-[15px] text-v3-muted">
            {preview
              ? "Aperçu : le message n'a pas été envoyé."
              : isPrivate
                ? `Il est arrivé chez ${owners}. Eux seuls le liront.`
                : `Il est bien arrivé chez ${owners}.`}
          </p>
          <div className="mt-8 flex w-full flex-col gap-3">
            {onRead && !isPrivate ? (
              <PrimaryButton onClick={onRead}>Lire les messages</PrimaryButton>
            ) : (
              <PrimaryButton onClick={onClose}>Revenir à l'invitation</PrimaryButton>
            )}
          </div>
        </div>
      </V3Screen>
    );

  const canSend = name.trim().length > 0 && message.trim().length > 0 && !busy;

  return (
    <V3Screen
      label="Écrire dans le livre d'or"
      onClose={onClose}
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
            {busy ? "Envoi…" : "Envoyer mon mot"}
          </PrimaryButton>
          <p className="mt-3 text-center text-[13px] text-v3-muted">
            {hosts.charAt(0).toUpperCase() + hosts.slice(1)} peuvent masquer un message à tout
            moment.
          </p>
        </>
      }
    >
      <p
        className="mt-2 text-[12px] font-extrabold uppercase tracking-[0.12em]"
        style={{ color: FRAMBOISE }}
      >
        {familyCopy(family).guestbookTitle}
      </p>
      <h2 className="mt-1 text-[30px] font-extrabold leading-tight tracking-tight">
        Un mot pour {toWhom(family, owners)}
      </h2>
      <p className="mt-1.5 text-[15px] text-v3-muted">
        Ils le garderont longtemps après le jour J.
      </p>

      <div className="mt-6">
        <FieldLabel htmlFor="gb-name">Votre nom</FieldLabel>
        <input
          id="gb-name"
          className={inputCls}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          autoComplete="name"
        />
        {initialName ? (
          <p className="mt-2 text-[13px] text-v3-muted">Repris de votre réponse.</p>
        ) : null}
      </div>

      <div className="mt-5">
        <FieldLabel>Vous êtes…</FieldLabel>
        <div className="flex flex-wrap gap-2">
          {relationsFor(family).map((r) => (
            <Chip
              key={r}
              active={relation === r}
              onClick={() => setRelation(relation === r ? "" : r)}
            >
              {r}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <FieldLabel htmlFor="gb-msg">Votre message</FieldLabel>
        <textarea
          id="gb-msg"
          className={`${textareaCls} min-h-[128px]`}
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE))}
          maxLength={MAX_MESSAGE}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestionsFor(family).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() =>
                setMessage((m) => (m.trim() ? `${m.trim()} ${s}.` : `${s}.`).slice(0, MAX_MESSAGE))
              }
              className="min-h-[36px] rounded-pilule border border-v3-border-soft bg-white px-3.5 text-[13px] font-bold"
            >
              {s}
            </button>
          ))}
        </div>
        <p className="mt-2 text-right text-[12px] text-v3-muted">
          {message.length} / {MAX_MESSAGE}
        </p>
      </div>

      <div
        className="mt-4 rounded-feuille border border-v3-border bg-white px-4"
        role="radiogroup"
        aria-label="Qui peut lire votre message"
      >
        {(
          [
            [false, "Visible par tous les invités", "Sur la page, avec les autres messages"],
            [true, `Seulement pour ${hosts}`, "Message privé"],
          ] as const
        ).map(([val, title, sub], i) => {
          const on = isPrivate === val;
          return (
            <button
              key={String(val)}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setIsPrivate(val)}
              className={`flex min-h-[64px] w-full items-center gap-3.5 py-3 text-left ${i ? "border-t border-v3-border" : ""}`}
            >
              <span
                className={`grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] ${on ? "border-v3-ink" : "border-v3-border-soft"}`}
                aria-hidden="true"
              >
                {on ? <span className="size-2.5 rounded-full bg-v3-ink" /> : null}
              </span>
              <span>
                <span className="block text-[15px] font-extrabold">{title}</span>
                <span className="block text-[13px] text-v3-muted">{sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </V3Screen>
  );
}

/* ------------------------------------------------------------ lire --- */

const LIKED_KEY = "moninvit.gb.liked";
const readLiked = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(LIKED_KEY) || "[]");
  } catch {
    return [];
  }
};

export function GuestbookReadScreen({
  eventId,
  owners,
  family,
  preview = false,
  onClose,
  onWrite,
}: {
  eventId: string;
  owners: string;
  family: GuestFamily;
  preview?: boolean;
  onClose: () => void;
  onWrite: () => void;
}) {
  const list = useServerFn(listPublicGuestbook);
  const like = useServerFn(likeGuestbookEntry);
  const [messages, setMessages] = React.useState<PublicMessage[] | null>(
    preview ? previewFor(family) : null,
  );
  const [error, setError] = React.useState(false);
  const [filter, setFilter] = React.useState<string>("Tous");
  const [liked, setLiked] = React.useState<string[]>(() =>
    typeof window === "undefined" ? [] : readLiked(),
  );

  React.useEffect(() => {
    if (preview) return;
    let alive = true;
    list({ data: { eventId } })
      .then((r) => alive && setMessages(r.messages as unknown as PublicMessage[]))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [eventId, preview, list]);

  const filters = readFiltersFor(family);
  const shown = (messages ?? []).filter((m) => {
    if (filter === "Tous") return true;
    const f = filters.find((x) => x.label === filter);
    return f ? f.match(m.author_relation ?? "") : true;
  });

  async function toggleLike(m: PublicMessage) {
    if (liked.includes(m.id)) return;
    const next = [...liked, m.id];
    setLiked(next);
    try {
      localStorage.setItem(LIKED_KEY, JSON.stringify(next.slice(-500)));
    } catch {
      /* stockage plein ou désactivé : le cœur reste local à la session */
    }
    setMessages((ms) =>
      (ms ?? []).map((x) => (x.id === m.id ? { ...x, likes: (x.likes ?? 0) + 1 } : x)),
    );
    if (!preview) await like({ data: { id: m.id } }).catch(() => {});
  }

  return (
    <V3Screen
      label={familyCopy(family).guestbookTitle}
      onClose={onClose}
      right={
        messages ? (
          <span className="shrink-0 rounded-pilule border border-v3-border bg-white px-3 py-1.5 text-[12px] font-extrabold">
            {messages.length} message{messages.length > 1 ? "s" : ""}
          </span>
        ) : null
      }
      footer={
        <PrimaryButton onClick={onWrite}>
          <Pencil size={18} aria-hidden="true" /> Écrire un mot
        </PrimaryButton>
      }
    >
      <p
        className="mt-2 text-[12px] font-extrabold uppercase tracking-[0.12em]"
        style={{ color: FRAMBOISE }}
      >
        {familyCopy(family).guestbookTitle}
      </p>
      <h2 className="mt-1 text-[30px] font-extrabold leading-tight tracking-tight">
        Vos mots pour {toWhom(family, owners)}
      </h2>

      <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1">
        {["Tous", ...filters.map((f) => f.label)].map((l) => (
          <Chip key={l} active={filter === l} onClick={() => setFilter(l)}>
            {l}
          </Chip>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {error ? (
          <p className="py-10 text-center text-[15px] text-v3-muted">
            Les messages n'ont pas pu être chargés.
          </p>
        ) : null}
        {!error && messages === null ? (
          <p className="py-10 text-center text-[15px] text-v3-muted">Chargement…</p>
        ) : null}
        {messages && shown.length === 0 ? (
          <div className="rounded-feuille border border-v3-border bg-white px-5 py-10 text-center">
            <p className="text-[16px] font-extrabold">Pas encore de message</p>
            <p className="mt-1 text-[14px] text-v3-muted">Soyez le premier à écrire un mot.</p>
          </div>
        ) : null}
        {shown.map((m, i) => {
          const on = liked.includes(m.id);
          return (
            <article
              key={m.id}
              className="rounded-feuille border border-v3-border bg-white px-5 py-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white"
                  style={{ background: AVATAR[i % AVATAR.length] }}
                  aria-hidden="true"
                >
                  {initials(m.author_name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-extrabold">{m.author_name}</p>
                  <p className="text-[12px] text-v3-muted">{ago(m.created_at)}</p>
                </div>
              </div>
              <p
                className="mt-3 font-brand-serif text-[20px] italic leading-snug"
                style={{ fontFamily: "var(--font-brand-serif)" }}
              >
                « {m.message} »
              </p>
              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggleLike(m)}
                  aria-pressed={on}
                  aria-label={on ? "Vous aimez ce message" : "Aimer ce message"}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-pilule border border-v3-border-soft px-3.5 text-[14px] font-extrabold"
                >
                  <Heart
                    size={16}
                    aria-hidden="true"
                    fill={on ? FRAMBOISE : "none"}
                    style={{ color: on ? FRAMBOISE : undefined }}
                  />
                  {m.likes ?? 0}
                </button>
                {m.author_relation ? (
                  <span className="text-[13px] text-v3-muted">{m.author_relation}</span>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </V3Screen>
  );
}

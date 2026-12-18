/**
 * Livre d'or des thèmes V2 : le bloc « Un mot pour nous » de chaque maquette.
 *
 * Le formulaire ne porte aucun style propre : il reprend les classes du système
 * de blocs des thèmes (k-card, k-inp, k-btn…), donc chaque thème l'habille avec
 * sa typographie, ses angles et ses couleurs. Les règles communes (champs
 * réels, état d'envoi) sont dans V2_GUESTBOOK_CSS, ajoutées par runtime.tsx.
 */
import * as React from "react";
import { useServerFn } from "@tanstack/react-start";
import { listPublicGuestbook, submitGuestbookMessage } from "@/lib/guestbook.functions";

interface Props {
  eventId: string;
  /** « Aya & Konan » : qui lira les messages. */
  owners: string;
  /** Aperçu (éditeur, vignettes) : le formulaire s'affiche mais n'envoie rien. */
  preview?: boolean;
}

const MAX_NAME = 80;
const MAX_MESSAGE = 600;

interface PublicMessage {
  id: string;
  author_name: string;
  message: string;
  created_at: string | Date;
}

const PREVIEW_MESSAGES: PublicMessage[] = [
  { id: "p1", author_name: "Awa", message: "Tout notre amour pour cette belle journée. Que votre vie à deux soit pleine de rires.", created_at: "2027-01-20T10:00:00Z" },
  { id: "p2", author_name: "Koffi", message: "Hâte de danser avec vous. À très vite !", created_at: "2027-01-18T10:00:00Z" },
];

function frDate(d: string | Date) {
  const t = new Date(d);
  return Number.isNaN(t.getTime())
    ? ""
    : t.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

/** Les deux onglets du livre d'or : laisser un mot, lire les messages validés. */
export function V2GuestbookForm({ eventId, owners, preview = false }: Props) {
  const [tab, setTab] = React.useState<"write" | "read">("write");
  const uid = React.useId();
  return (
    <div className="mi-gb">
      <div className="mi-gb-tabs" role="tablist" aria-label="Livre d'or">
        {(
          [
            ["write", "Laisser un mot"],
            ["read", "Lire les messages"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${uid}-t-${id}`}
            aria-selected={tab === id}
            aria-controls={`${uid}-p-${id}`}
            className={`mi-gb-tab${tab === id ? " is-on" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${uid}-p-${tab}`} aria-labelledby={`${uid}-t-${tab}`}>
        {tab === "write" ? (
          <GuestbookWrite eventId={eventId} owners={owners} preview={preview} />
        ) : (
          <GuestbookRead eventId={eventId} preview={preview} onWrite={() => setTab("write")} />
        )}
      </div>
    </div>
  );
}

function GuestbookRead({
  eventId,
  preview,
  onWrite,
}: {
  eventId: string;
  preview: boolean;
  onWrite: () => void;
}) {
  const list = useServerFn(listPublicGuestbook);
  const [messages, setMessages] = React.useState<PublicMessage[] | null>(
    preview ? PREVIEW_MESSAGES : null,
  );
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (preview) return;
    let alive = true;
    list({ data: { eventId } })
      .then((r) => alive && setMessages(r.messages as PublicMessage[]))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [eventId, preview, list]);

  if (failed) {
    return <p role="alert" className="mi-gb-err">Les messages n'ont pas pu être chargés. Réessayez dans un instant.</p>;
  }
  if (!messages) return <p className="mi-gb-note" role="status">Chargement des messages…</p>;
  if (messages.length === 0) {
    return (
      <div className="mi-gb-empty">
        <b className="mi-gb-thanks">Pas encore de message</b>
        <span className="mi-gb-note">Les mots validés par les mariés apparaîtront ici.</span>
        <button type="button" className="k-lnk" onClick={onWrite}>
          Laisser le premier mot
        </button>
      </div>
    );
  }
  return (
    <ul className="mi-gb-list">
      {messages.map((m) => (
        <li key={m.id} className="mi-gb-msg">
          <p className="mi-gb-text">{m.message}</p>
          <span className="mi-gb-by">
            <b>{m.author_name}</b>
            {frDate(m.created_at) ? ` · ${frDate(m.created_at)}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

function GuestbookWrite({ eventId, owners, preview }: Props & { preview: boolean }) {
  const submit = useServerFn(submitGuestbookMessage);
  const [message, setMessage] = React.useState("");
  const [name, setName] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const uid = React.useId();

  const canSend = !!message.trim() && !!name.trim() && state !== "sending" && !preview;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    setState("sending");
    setError(null);
    try {
      await submit({ data: { eventId, authorName: name.trim(), message: message.trim() } });
      setState("sent");
    } catch (err) {
      setState("idle");
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
      );
    }
  };

  if (state === "sent") {
    return (
      <div className="mi-gb-done" role="status">
        <span className="mi-gb-check" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5 10 17.5 19 7.5" />
          </svg>
        </span>
        <b className="mi-gb-thanks">Merci pour votre mot</b>
        <span className="mi-gb-note">Seuls {owners} liront votre message.</span>
        <button
          type="button"
          className="k-lnk"
          onClick={() => {
            setMessage("");
            setName("");
            setState("idle");
          }}
        >
          Écrire un autre mot
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={`${uid}-m`}>Votre message</label>
      <textarea
        id={`${uid}-m`}
        className="k-inp"
        rows={4}
        maxLength={MAX_MESSAGE}
        placeholder="Écrivez quelques mots…"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        autoComplete="off"
      />
      <input
        id={`${uid}-n`}
        className="k-inp k-inp1"
        type="text"
        maxLength={MAX_NAME}
        placeholder="Votre prénom"
        aria-label="Votre prénom"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="given-name"
      />
      <button type="submit" className="k-btn" disabled={!canSend && !preview} aria-disabled={!canSend}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="m13.5 6.5 4 4" />
        </svg>
        {state === "sending" ? "Envoi…" : "Envoyer mon message"}
      </button>
      {error ? (
        <p role="alert" className="mi-gb-err">
          {error}
        </p>
      ) : (
        <p className="mi-gb-note">Seuls {owners} liront votre message.</p>
      )}
    </form>
  );
}

/** Champs réels, états, et petites lignes : communs à tous les thèmes. */
export const V2_GUESTBOOK_CSS = `
.mi-v2 .k-book form{display:flex;flex-direction:column}
.mi-v2 .k-book .k-inp{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;line-height:1.5;color:var(--ink);resize:none;outline:none;-webkit-appearance:none;appearance:none}
.mi-v2 .k-book .k-inp::placeholder{color:var(--mu);opacity:.8}
.mi-v2 .k-book textarea.k-inp{height:auto;min-height:120px}
.mi-v2 .k-book input.k-inp1{height:56px;padding-top:0;padding-bottom:0}
.mi-v2 .k-book .k-inp:focus-visible{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 22%,transparent)}
.mi-v2 .k-book .k-btn:disabled{opacity:.45;cursor:not-allowed}
.mi-v2 .k-book .k-btn{cursor:pointer;font-family:var(--body)}
.mi-v2 .mi-gb-note,.mi-v2 .mi-gb-err{margin:14px 0 0;text-align:center;font-family:var(--body);font-size:13px;line-height:1.45;color:var(--mu)}
.mi-v2 .mi-gb-err{color:#B3261E}
.mi-v2 .mi-gb-done{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:12px 0 4px}
.mi-v2 .mi-gb-check{width:56px;height:56px;border-radius:50%;background:var(--acc);color:var(--on);display:flex;align-items:center;justify-content:center}
.mi-v2 .mi-gb-tabs{display:flex;gap:6px;padding:4px;margin:0 0 18px;border-radius:999px;background:color-mix(in srgb,var(--ink) 7%,transparent)}
.mi-v2 .mi-gb-tab{flex:1;min-height:44px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:var(--mu);font-family:var(--body);font-size:14px;font-weight:600;cursor:pointer;transition:background .2s,color .2s}
.mi-v2 .mi-gb-tab.is-on{background:var(--acc);color:var(--on)}
.mi-v2 .mi-gb-tab:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.mi-v2 .mi-gb-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px;max-height:440px;overflow-y:auto}
.mi-v2 .mi-gb-msg{padding:16px 18px;border-radius:16px;background:color-mix(in srgb,var(--ink) 5%,transparent);text-align:left}
.mi-v2 .mi-gb-text{margin:0 0 10px;font-family:var(--body);font-size:15px;line-height:1.55;color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere}
.mi-v2 .mi-gb-by{font-family:var(--body);font-size:13px;color:var(--mu)}
.mi-v2 .mi-gb-by b{color:var(--ink);font-weight:600}
.mi-v2 .mi-gb-empty{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:12px 0 4px}
.mi-v2 .mi-gb-thanks{font-family:var(--disp);font-weight:var(--dw);font-size:26px;line-height:1.2;color:var(--ink)}
`;

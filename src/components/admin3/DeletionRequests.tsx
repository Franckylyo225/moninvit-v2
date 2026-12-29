import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash, Undo2 } from "lucide-react";
import { Avatar, Card, Pill, fmtDate, fmtN } from "@/components/admin3/ui";

const DAY = 86_400_000;

export interface DeletionAccount {
  id: string;
  name: string;
  email: string | null;
  requestedAt: string | null;
  lastSignInAt: string | null;
  events: number;
  published: number;
  paid: number;
}

/** Le site annonce un effacement sous 30 jours après la demande. */
export const deletionDue = (requestedAt: string) =>
  new Date(new Date(requestedAt).getTime() + 30 * DAY);
export const deletionLate = (requestedAt: string | null) =>
  !!requestedAt && deletionDue(requestedAt).getTime() < Date.now();

/** Revenue après sa demande : à contacter avant d'effacer quoi que ce soit. */
const cameBack = (a: DeletionAccount) =>
  !!a.requestedAt &&
  !!a.lastSignInAt &&
  new Date(a.lastSignInAt).getTime() > new Date(a.requestedAt).getTime() + 60_000;

const plural = (n: number, word: string) => `${fmtN(n)} ${word}${n > 1 ? "s" : ""}`;

export function DeletionRequests({
  accounts,
  busyId,
  onDelete,
  onCancel,
}: {
  accounts: DeletionAccount[];
  busyId: string | null;
  onDelete: (a: DeletionAccount) => void;
  onCancel: (a: DeletionAccount) => void;
}) {
  if (!accounts.length) return null;
  const late = accounts.filter((a) => deletionLate(a.requestedAt)).length;
  return (
    <div className="g">
      <Card
        title="Demandes de suppression"
        sub={late ? `${fmtN(late)} en retard sur les 30 jours annoncés` : "à traiter sous 30 jours"}
      >
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {accounts.map((a, i) => (
            <li
              key={a.id}
              className="row"
              style={{
                flexWrap: "wrap",
                gap: 12,
                padding: "12px 0",
                borderTop: i ? "1px solid #F1ECE8" : undefined,
              }}
            >
              <div className="who" style={{ flex: "1 1 210px", minWidth: 0 }}>
                <Avatar name={a.name} />
                <div style={{ minWidth: 0 }}>
                  <b style={{ wordBreak: "break-word" }}>{a.name}</b>
                  {a.email && a.email !== a.name ? (
                    <small style={{ wordBreak: "break-all" }}>{a.email}</small>
                  ) : null}
                </div>
              </div>
              <div style={{ flex: "1 1 210px", minWidth: 0, fontSize: 13 }}>
                <div>
                  Demandée le {fmtDate(a.requestedAt)}
                  <span className="mut">
                    {" "}
                    · {plural(a.events, "événement")}
                    {a.published ? `, dont ${fmtN(a.published)} en ligne` : ""}
                  </span>
                </div>
                <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                  {deletionLate(a.requestedAt) ? (
                    <Pill tone="rd" dot>
                      En retard
                    </Pill>
                  ) : (
                    <Pill tone="am" dot>
                      Avant le {a.requestedAt ? fmtDate(deletionDue(a.requestedAt)) : "—"}
                    </Pill>
                  )}
                  {cameBack(a) ? <Pill tone="gy">Reconnectée depuis</Pill> : null}
                </div>
              </div>
              <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
                <button
                  type="button"
                  className="bt"
                  style={{ minHeight: 44 }}
                  disabled={busyId !== null}
                  onClick={() => onCancel(a)}
                >
                  <Undo2 size={15} aria-hidden="true" /> Annuler la demande
                </button>
                <button
                  type="button"
                  className="bt"
                  style={{ minHeight: 44, color: "#C23B3B" }}
                  disabled={busyId !== null}
                  onClick={() => onDelete(a)}
                >
                  <Trash size={15} aria-hidden="true" />
                  {busyId === a.id ? "Suppression…" : "Supprimer le compte"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

const WORD = "SUPPRIMER";

/** Dernière étape avant l'effacement : ce qui part, ce qui reste, un mot à taper. */
export function DeleteAccountDialog({
  account: a,
  busy,
  onConfirm,
  onClose,
}: {
  account: DeletionAccount;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [word, setWord] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const ready = word.trim().toUpperCase() === WORD;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    input.current?.focus();
    return () => before?.focus?.();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  return createPortal(
    <div
      className="adm3"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9998,
        display: "grid",
        placeItems: "center",
        padding: 16,
        minHeight: 0,
        overflowY: "auto",
        background: "rgba(22,17,15,.5)",
      }}
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="suppr-titre"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !busy) onConfirm();
        }}
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#fff",
          borderRadius: 24,
          padding: 24,
          display: "grid",
          gap: 14,
          fontSize: 14,
        }}
      >
        <h2 id="suppr-titre" style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>
          Supprimer ce compte
        </h2>
        <p style={{ margin: 0, wordBreak: "break-word" }}>
          <b>{a.email ?? a.name}</b> perdra définitivement son accès,{" "}
          {plural(a.events, "événement")}, ses photos, ses invités et leurs réponses.
        </p>
        {a.published ? (
          <p style={{ margin: 0, color: "#A32F2F", fontWeight: 700 }}>
            {a.published > 1
              ? `${fmtN(a.published)} invitations en ligne disparaîtront aussitôt pour les invités.`
              : "Son invitation en ligne disparaîtra aussitôt pour les invités."}
          </p>
        ) : null}
        {cameBack(a) ? (
          <p style={{ margin: 0, color: "#A32F2F", fontWeight: 700 }}>
            Cette personne s'est reconnectée après sa demande, le {fmtDate(a.lastSignInAt)}.
            Contactez-la avant de supprimer.
          </p>
        ) : null}
        {a.paid ? (
          <p className="mut" style={{ margin: 0 }}>
            Ses paiements restent conservés pour la comptabilité.
          </p>
        ) : null}
        <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>
          Tapez {WORD} pour confirmer
          <input
            ref={input}
            value={word}
            onChange={(e) => setWord(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            disabled={busy}
            style={{
              height: 46,
              borderRadius: 14,
              border: "1.5px solid #DDD5CE",
              padding: "0 14px",
              fontSize: 16,
              fontWeight: 600,
            }}
          />
        </label>
        <div className="row" style={{ gap: 8 }}>
          <button
            type="button"
            className="bt"
            style={{ flex: 1, minHeight: 46 }}
            onClick={onClose}
            disabled={busy}
          >
            Garder le compte
          </button>
          <button
            type="submit"
            className="bt"
            style={{
              flex: 1,
              minHeight: 46,
              background: ready ? "#B32D2D" : undefined,
              color: ready ? "#fff" : undefined,
            }}
            disabled={!ready || busy}
          >
            {busy ? "Suppression…" : "Supprimer"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

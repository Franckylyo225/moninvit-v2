/**
 * Livre d'or des thèmes V2 : le bloc « Un mot pour nous » de chaque maquette.
 *
 * Le bloc garde les classes du thème (k-p, k-btn, k-btn2) ; écrire et lire
 * s'ouvrent en plein écran dans la charte MonInvit (maquettes V3.33 et V3.34).
 */
import * as React from "react";
import {
  GuestbookReadScreen,
  GuestbookWriteScreen,
} from "@/components/invitation-v3/GuestbookScreens";
import { familyOfTheme, hostsWord } from "@/components/invitation-v3/family";

interface Props {
  eventId: string;
  /** « Aya & Konan » : qui lira les messages. */
  owners: string;
  theme?: string;
  /** Faux : l'organisateur garde les messages pour lui, pas de lecture publique. */
  isPublic?: boolean;
  /** Aperçu (éditeur, vignettes) : rien n'est envoyé. */
  preview?: boolean;
}

export function V2GuestbookForm({
  eventId,
  owners,
  theme,
  isPublic = true,
  preview = false,
}: Props) {
  const family = familyOfTheme(theme);
  const [screen, setScreen] = React.useState<null | "write" | "read">(null);
  const hosts = owners || hostsWord(family);
  return (
    <div className="mi-gb">
      <p className="k-p mi-gb-intro">
        {isPublic
          ? `Laissez un mot à ${hosts} et lisez ceux des autres invités.`
          : `Laissez un mot à ${hosts}. Eux seuls le liront.`}
      </p>
      <button type="button" className="k-btn" onClick={() => setScreen("write")}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="m13.5 6.5 4 4" />
        </svg>
        Écrire un mot
      </button>
      {isPublic ? (
        <button type="button" className="k-btn2" onClick={() => setScreen("read")}>
          Lire les messages
        </button>
      ) : null}
      {screen === "write" ? (
        <GuestbookWriteScreen
          eventId={eventId}
          owners={hosts}
          family={family}
          preview={preview}
          onClose={() => setScreen(null)}
          onRead={isPublic ? () => setScreen("read") : undefined}
        />
      ) : null}
      {screen === "read" ? (
        <GuestbookReadScreen
          eventId={eventId}
          owners={hosts}
          family={family}
          preview={preview}
          onClose={() => setScreen(null)}
          onWrite={() => setScreen("write")}
        />
      ) : null}
    </div>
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
.mi-v2 .mi-gb{display:flex;flex-direction:column}
.mi-v2 .mi-gb .mi-gb-intro{margin:0 0 4px;text-align:center}
.mi-v2 .mi-gb .k-btn{margin-top:18px;cursor:pointer}
.mi-v2 .mi-gb .k-btn2{margin-top:12px;cursor:pointer}
`;

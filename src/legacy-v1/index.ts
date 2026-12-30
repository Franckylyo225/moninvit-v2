import { useEffect, useState, type ComponentType } from "react";
import { importAgain, reloadIfOnline } from "@/lib/import-again";
import type { LegacyInvitationProps } from "./LegacyInvitation";

type Page = ComponentType<LegacyInvitationProps>;

// Téléchargée par ces seules invitations : les autres pages n'en portent rien.
let ready: Page | null = null;
let pending: Promise<Page> | null = null;

export function loadLegacyInvitation(): Promise<Page> {
  if (ready) return Promise.resolve(ready);
  pending ??= importAgain(() => import("./LegacyInvitation"))
    .then((m) => (ready = m.LegacyInvitation))
    .finally(() => {
      pending = null;
    });
  return pending;
}

/** La page V1, dès qu'elle est téléchargée (tout de suite si le chargeur l'a déjà prise). */
export function useLegacyInvitation() {
  const [, refresh] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (ready) return;
    let alive = true;
    loadLegacyInvitation().then(
      () => alive && refresh((n) => n + 1),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, []);
  return { Page: ready, failed, retry: reloadIfOnline };
}

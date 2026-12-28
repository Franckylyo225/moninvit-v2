import { createContext, useContext } from "react";
import type { EditorEvent, EditorCeremony, EditorTheme } from "@/lib/event.functions";
import type { OpeningRules } from "@/lib/opening-rules";
import type { EventFamily } from "@/server/types";

// Lives outside the route file: TanStack's code splitting loads a route module
// twice, which would otherwise create two distinct contexts.
/** L'événement ouvert, avec `kind`, le type dont la page prend les mots. */
export type OpenEvent = EditorEvent & { kind: EventFamily };

export interface EventEditorContext {
  /**
   * `kind` donne les mots et les réglages (voir `event-family`) ; `family`
   * reste celui des prix.
   */
  event: OpenEvent;
  ceremonies: EditorCeremony[];
  themes: EditorTheme[];
  /** Ce que devient la page en Standard : thèmes Premium, et thème de remplacement. */
  standardView: { premiumThemes: string[]; fallbackTheme: string | null };
  /** Pages d'ouverture retirées ou réservées à Premium par l'administration. */
  openings: OpeningRules;
  reload: () => void;
}

export const EventCtx = createContext<EventEditorContext | null>(null);

export function useEditorEvent() {
  const ctx = useContext(EventCtx);
  if (!ctx) throw new Error("useEditorEvent must be used within AppEventLayout");
  return ctx;
}

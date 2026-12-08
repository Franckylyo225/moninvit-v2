import { createContext, useContext } from "react";
import type { EditorEvent, EditorCeremony, EditorTheme } from "@/lib/event.functions";

// Lives outside the route file: TanStack's code splitting loads a route module
// twice, which would otherwise create two distinct contexts.
export interface EventEditorContext {
  event: EditorEvent;
  ceremonies: EditorCeremony[];
  themes: EditorTheme[];
  reload: () => void;
}

export const EventCtx = createContext<EventEditorContext | null>(null);

export function useEditorEvent() {
  const ctx = useContext(EventCtx);
  if (!ctx) throw new Error("useEditorEvent must be used within AppEventLayout");
  return ctx;
}

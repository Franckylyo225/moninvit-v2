/** Les étapes comptées de la création sans compte, dans l'ordre du parcours. */
export const CREATION_STEPS = [
  "started",
  "type",
  "details",
  "theme",
  "preview",
  "account",
  "saved",
] as const;
export type CreationStep = (typeof CREATION_STEPS)[number];

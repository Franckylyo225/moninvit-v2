import { queryOptions } from "@tanstack/react-query";
import { eventKey } from "@/lib/event-queries";
import { getLegacyChoice, getReturningStatus } from "@/lib/legacy-page.functions";

/** Relu à chaque arrivée : le rappel disparaît dès que c'est réglé. */
export const returningStatusQuery = () =>
  queryOptions({
    queryKey: ["returning-status"],
    queryFn: () => getReturningStatus(),
    staleTime: 60_000,
    // Un rappel manqué n'est pas une panne : la page s'affiche sans lui.
    retry: 1,
  });

export const legacyChoiceQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "design"],
    queryFn: () => getLegacyChoice({ data: { eventId: id } }),
  });

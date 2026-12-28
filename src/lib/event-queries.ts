import { getLinkCard } from "@/lib/link-card/preview.functions";
import type { CardKind } from "@/lib/link-card/model";
import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  getAccueilData,
  getDashboardData,
  getEventGuests,
  getGuestbookMessages,
  getSeatingOpenAt,
  getSeatingPrintData,
  getSeatingTables,
  getSharingData,
  getStatsData,
} from "@/lib/event.functions";
import type { DashboardData, StatsData } from "@/lib/event.functions";
import { getOrganisationData } from "@/lib/organisation.functions";
import { listMyEvents } from "@/lib/event-switcher.functions";
import { getEventOffer } from "@/lib/offers.functions";

/*
 * Cache des données de l'espace organisateur.
 *
 * Chaque page lit ses données via une de ces requêtes : revenir sur une page
 * déjà vue affiche aussitôt la dernière version connue, pendant qu'une mise à
 * jour part en arrière-plan si elle a plus de 30 secondes (réglage global du
 * QueryClient). Toutes les clés d'un événement commencent par
 * `["event", id]` : après une modification, `useInvalidateEvent` les marque
 * toutes périmées, et tableau de bord, invités et statistiques restent
 * cohérents entre eux.
 */

export const eventKey = (id: string) => ["event", id] as const;

export const dashboardQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "dashboard"],
    queryFn: async () =>
      (await getDashboardData({ data: { eventId: id } })) as DashboardData | null,
    // Le cache s'affiche aussitôt, mais on relit à chaque visite : « Votre
    // préparation » doit refléter ce qui vient d'être fait (budget, tables…).
    staleTime: 0,
  });

export const guestsQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "guests"],
    queryFn: () => getEventGuests({ data: { eventId: id } }),
  });

export const statsQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "stats"],
    queryFn: async () => (await getStatsData({ data: { eventId: id } })) as StatsData,
  });

export const sharingQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "sharing"],
    queryFn: () => getSharingData({ data: { eventId: id } }),
  });

/** La carte du lien, redessinée quand l'événement change. */
export const linkCardQuery = (id: string, kind: CardKind) =>
  queryOptions({
    queryKey: [...eventKey(id), "link-card", kind],
    queryFn: () => getLinkCard({ data: { eventId: id, kind } }),
    staleTime: 0,
  });

export const guestbookQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "guestbook"],
    queryFn: () => getGuestbookMessages({ data: { eventId: id } }),
  });

export const seatingQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "seating"],
    queryFn: () => getSeatingTables({ data: { eventId: id } }),
  });

export const seatingOpenAtQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "seating-open-at"],
    queryFn: () => getSeatingOpenAt({ data: { eventId: id } }),
  });

export const checkInQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "check-in"],
    queryFn: () => getAccueilData({ data: { eventId: id } }),
    // Le jour J, plusieurs personnes peuvent accueillir en même temps : la
    // liste se resynchronise toute seule.
    staleTime: 0,
    refetchInterval: 15_000,
  });

export const seatingPrintQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "seating-print"],
    queryFn: () => getSeatingPrintData({ data: { eventId: id } }),
  });

export const organisationQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "organisation"],
    queryFn: () => getOrganisationData({ data: { eventId: id } }),
    // Les sauvegardes sont optimistes : un rafraîchissement au retour sur
    // l'onglet pourrait écraser une modification encore en file d'attente.
    refetchOnWindowFocus: false,
  });

/** L'offre de l'événement : prix, droits acquis, éléments Premium utilisés. */
export const offerQuery = (id: string) =>
  queryOptions({
    queryKey: [...eventKey(id), "offer"],
    queryFn: () => getEventOffer({ data: { eventId: id } }),
  });

export const myEventsQuery = () =>
  queryOptions({
    queryKey: ["my-events"],
    queryFn: () => listMyEvents(),
  });

/** Marque périmées toutes les données de l'événement (et la liste des événements). */
export function useInvalidateEvent(id: string) {
  const queryClient = useQueryClient();
  return useCallback(
    () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: eventKey(id) }),
        queryClient.invalidateQueries({ queryKey: ["my-events"] }),
      ]),
    [queryClient, id],
  );
}

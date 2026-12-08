import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnNotifications, markOwnNotificationsReadFn } from "@/lib/dashboard.functions";

export interface AppNotification {
  id: string;
  event_id: string | null;
  type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string;
}

/**
 * Subscribes to the current user's notifications with realtime updates.
 * Returns the latest 30 notifications ordered by newest first.
 */
export function useNotifications(userId: string | null | undefined) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    // Servi par Neon. Le serveur borne la lecture au porteur du jeton : le
    // `userId` que connaît le navigateur ne sert plus qu'à savoir s'il y a
    // quelqu'un de connecté.
    try {
      const { items: rows } = await getOwnNotifications({ data: { limit: 30 } });
      setItems(rows as unknown as AppNotification[]);
    } catch {
      setItems([]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  /*
   * Rafraîchissement par interrogation, à la place de l'abonnement temps réel.
   *
   * Le canal `postgres_changes` écoutait les insertions dans `notifications`
   * sur Supabase. Depuis que les écritures publiques vont sur Neon, plus
   * aucune notification n'y est créée : l'abonnement était devenu muet, et le
   * remplacer n'est pas un choix de confort — Neon n'offre pas d'équivalent.
   *
   * Une minute, et seulement quand l'onglet est au premier plan : une
   * notification n'a pas besoin d'arriver à la seconde, et interroger une page
   * en arrière-plan ne sert personne.
   */
  useEffect(() => {
    if (!userId) return;
    const PERIODE = 60_000;
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer === null) timer = setInterval(() => void load(), PERIODE);
    };
    const stop = () => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        // Au retour sur l'onglet, on ne fait pas attendre une minute.
        void load();
        start();
      } else stop();
    };
    if (document.visibilityState === "visible") start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [userId, load]);

  const unreadCount = items.filter((n) => !n.read_at).length;

  const markAllRead = useCallback(async () => {
    if (!userId) return;
    const unreadIds = items.filter((n) => !n.read_at).map((n) => n.id);
    if (unreadIds.length === 0) return;
    const nowIso = new Date().toISOString();
    setItems((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: nowIso })));
    await markOwnNotificationsReadFn({ data: { ids: unreadIds } });
  }, [items, userId]);

  const markOneRead = useCallback(async (id: string) => {
    const nowIso = new Date().toISOString();
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: nowIso } : n)));
    // Le serveur ajoute le filtre sur le propriétaire : l'ancienne version
    // marquait par identifiant seul et s'en remettait à la RLS, qui n'existe
    // plus.
    await markOwnNotificationsReadFn({ data: { ids: [id] } });
  }, []);

  return { items, unreadCount, loading, markAllRead, markOneRead, refresh: load };
}

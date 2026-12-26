import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  MailCheck,
  MessageCircle,
  PenLine,
  Rocket,
  Settings2,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNotifications } from "@/hooks/use-notifications";
import { AccountPage, SideTop, Split, SplitMain } from "@/components/app/account-page";
import { Card, EmptyState, Row } from "@/components/app/account-ui";
import { Chip } from "@/components/editor/v3/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({
    meta: [
      { title: "Mes notifications — MonInvit" },
      {
        name: "description",
        content:
          "Historique de vos notifications MonInvit : publication, livre d'or, réponses des invités et du support.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotificationsPage,
});

const KINDS: Record<string, { label: string; Icon: LucideIcon }> = {
  rsvp_milestone: { label: "Palier de réponses", Icon: Trophy },
  rsvp_confirmed: { label: "Réponse d'un invité", Icon: MailCheck },
  publication_activated: { label: "Publication", Icon: Rocket },
  guestbook_activated: { label: "Livre d'or", Icon: BookOpen },
  guestbook_message: { label: "Livre d'or", Icon: PenLine },
  guestbook_milestone: { label: "Palier du livre d'or", Icon: Trophy },
  support_reply: { label: "Support", Icon: MessageCircle },
};

function kindOf(type: string) {
  return KINDS[type] ?? { label: "Notification", Icon: Bell };
}

/** « il y a 5 min », « hier à 18:40 », ou la date complète au-delà d'une semaine. */
function when(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diff = (Date.now() - d.getTime()) / 60_000;
  if (diff < 1) return "À l'instant";
  if (diff < 60) return `Il y a ${Math.round(diff)} min`;
  const time = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return `Aujourd'hui à ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Hier à ${time}`;
  return (
    d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + ` à ${time}`
  );
}

type Filter = "all" | "unread";

function NotificationsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    let cancelled = false;
    supabase.auth.getUser().then(({ data }) => {
      if (cancelled) return;
      setUserId(data.user?.id ?? null);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { items, unreadCount, loading, markAllRead, markOneRead } = useNotifications(userId);

  const visible = useMemo(
    () => (filter === "unread" ? items.filter((n) => !n.read_at) : items),
    [items, filter],
  );

  return (
    <AccountPage
      title="Notifications"
      subtitle={
        unreadCount > 0
          ? `${unreadCount} notification${unreadCount > 1 ? "s" : ""} non lue${unreadCount > 1 ? "s" : ""}`
          : "Tout est à jour."
      }
      aside={
        <Link
          to="/app/notifications-prefs"
          aria-label="Réglages des notifications"
          className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
        >
          <Settings2 size={19} strokeWidth={1.8} />
        </Link>
      }
    >
      <Split>
        <SplitMain>
          <div className="mt-5 flex items-center gap-2">
            <Chip active={filter === "all"} onClick={() => setFilter("all")}>
              Toutes
            </Chip>
            <Chip active={filter === "unread"} onClick={() => setFilter("unread")}>
              Non lues{unreadCount > 0 ? ` · ${unreadCount}` : ""}
            </Chip>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="ml-auto flex h-11 items-center px-1 text-[14px] font-bold text-v3-ink underline underline-offset-[3px]"
              >
                Tout marquer lu
              </button>
            )}
          </div>

          <div className="mt-4">
            {!ready || loading ? (
              <div className="flex flex-col gap-2.5" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[92px] animate-pulse rounded-[22px] bg-white" />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyState
                icon={<Bell size={26} strokeWidth={1.7} />}
                title={
                  filter === "unread"
                    ? "Aucune notification non lue"
                    : "Aucune notification pour l'instant"
                }
                text="Les réponses de vos invités, les messages du livre d'or et ceux du support apparaîtront ici."
              />
            ) : (
              <ul className="flex flex-col gap-2.5">
                {visible.map((n) => {
                  const unread = !n.read_at;
                  const { label, Icon } = kindOf(n.type);
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => unread && markOneRead(n.id)}
                        aria-label={unread ? `${n.title}, non lue. Marquer comme lue` : n.title}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-[22px] border bg-white p-3.5 text-left transition",
                          unread
                            ? "border-v3-ink/25 shadow-[0_6px_18px_rgba(22,17,15,.06)]"
                            : "border-v3-border",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-[14px]",
                            unread ? "bg-v3-ink text-white" : "bg-v3-bg text-v3-muted",
                          )}
                        >
                          <Icon size={19} strokeWidth={1.8} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-[12.5px] font-semibold text-v3-muted">
                              {label}
                            </span>
                            <span className="ml-auto shrink-0 text-[12px] text-v3-muted-light">
                              {when(n.created_at)}
                            </span>
                          </span>
                          <b
                            className={cn(
                              "mt-0.5 text-[15px] leading-[1.35]",
                              !unread && "font-semibold",
                            )}
                          >
                            {n.title}
                          </b>
                          {n.body && (
                            <span className="mt-0.5 text-[14px] leading-[1.45] text-v3-muted">
                              {n.body}
                            </span>
                          )}
                        </span>
                        {unread && (
                          <span
                            className="mt-1.5 size-2.5 shrink-0 rounded-pilule bg-framboise-500"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </SplitMain>
        {/* Sur mobile, le bouton de la barre du haut y mène déjà. */}
        <SideTop>
          <div className="hidden lg:block">
            <Card>
              <Row
                icon={<Settings2 size={18} strokeWidth={1.8} />}
                label="Alertes par e-mail"
                hint="Activer ou couper les e-mails de cap"
                to="/app/notifications-prefs"
              />
            </Card>
          </div>
        </SideTop>
      </Split>
    </AccountPage>
  );
}

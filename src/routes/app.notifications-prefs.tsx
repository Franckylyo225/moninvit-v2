import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Bell,
  MessageCircle,
  BookOpen,
  AlertTriangle,
  Calendar,
  Megaphone,
  Trash2,
  History,
} from "lucide-react";
import { AccountPage, Card, IconTile, Row, SectionLabel } from "@/components/app/account-ui";
import { Toggle } from "@/components/editor/v3/ui";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getOwnProfile, saveOwnProfile } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/app/notifications-prefs")({
  head: () => ({
    meta: [
      { title: "Réglages des notifications — MonInvit" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotificationPrefsPage,
});

interface ToggleItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  description: string;
}

const NOTIFICATION_TYPES: ToggleItem[] = [
  {
    key: "rsvp",
    icon: <MessageCircle size={18} strokeWidth={1.8} />,
    label: "Réponse d'un invité",
    description: "Quand un invité confirme ou décline",
  },
  {
    key: "guestbook",
    icon: <BookOpen size={18} strokeWidth={1.8} />,
    label: "Livre d'or",
    description: "Nouveau message dans le livre d'or",
  },
  {
    key: "unpublished",
    icon: <AlertTriangle size={18} strokeWidth={1.8} />,
    label: "Page non publiée",
    description: "Rappel si votre page n'est pas encore en ligne",
  },
  {
    key: "deadline",
    icon: <Calendar size={18} strokeWidth={1.8} />,
    label: "Date limite",
    description: "Quand la date de l'événement approche",
  },
  {
    key: "removal",
    icon: <Trash2 size={18} strokeWidth={1.8} />,
    label: "Retrait de page",
    description: "Quand votre page arrive en fin de vie",
  },
  {
    key: "news",
    icon: <Megaphone size={18} strokeWidth={1.8} />,
    label: "Nouveautés MonInvit",
    description: "Nouvelles fonctionnalités et mises à jour",
  },
];

type Frequency = "each" | "daily";

function NotificationPrefsPage() {
  const [loading, setLoading] = useState(true);
  const [masterEnabled, setMasterEnabled] = useState(true);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [frequency, setFrequency] = useState<Frequency>("each");

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      let profile: unknown = null;
      try {
        ({ profile } = await getOwnProfile());
      } catch (e) {
        console.error(e);
      }
      const prof = profile as { email_notifications?: boolean } | null;
      const enabled = prof?.email_notifications !== false;
      setMasterEnabled(enabled);
      const defaults: Record<string, boolean> = {};
      for (const t of NOTIFICATION_TYPES) defaults[t.key] = enabled;
      setToggles(defaults);
      setLoading(false);
    })();
  }, []);

  const save = async (patch: Record<string, unknown>) => {
    try {
      await saveOwnProfile({ data: { patch } });
    } catch {
      toast.error("Enregistrement impossible. Réessayez dans un instant.");
    }
  };

  const toggleMaster = async (on: boolean) => {
    setMasterEnabled(on);
    const updated: Record<string, boolean> = {};
    for (const t of NOTIFICATION_TYPES) updated[t.key] = on;
    setToggles(updated);
    await save({ email_notifications: on });
    toast.success(on ? "Notifications activées." : "Notifications désactivées.");
  };

  const toggleOne = async (key: string, on: boolean) => {
    setToggles((prev) => ({ ...prev, [key]: on }));
    const allOff = Object.entries({ ...toggles, [key]: on }).every(([, v]) => !v);
    if (allOff && masterEnabled) {
      setMasterEnabled(false);
      await save({ email_notifications: false });
    } else if (on && !masterEnabled) {
      setMasterEnabled(true);
      await save({ email_notifications: true });
    }
  };

  if (loading) {
    return (
      <AccountPage title="Notifications par e-mail">
        <div className="mt-6 flex flex-col gap-3" aria-busy="true">
          <div className="h-[76px] animate-pulse rounded-[22px] bg-white" />
          <div className="h-[380px] animate-pulse rounded-[22px] bg-white" />
        </div>
      </AccountPage>
    );
  }

  return (
    <AccountPage
      title="Notifications par e-mail"
      subtitle="Choisissez les alertes que vous recevez dans votre boîte mail."
    >
      <div className="mt-5 flex items-center gap-3 rounded-[22px] border border-v3-border bg-white px-4 py-3.5">
        <IconTile tone={masterEnabled ? "ink" : "neutral"}>
          <Bell size={18} strokeWidth={1.8} />
        </IconTile>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="text-[15.5px]">Recevoir des e-mails</b>
          <span className="text-[13px] text-v3-muted">
            {masterEnabled ? "Activés" : "Désactivés"}
          </span>
        </span>
        <Toggle
          checked={masterEnabled}
          onChange={(on) => void toggleMaster(on)}
          label="Recevoir des e-mails"
        />
      </div>

      <SectionLabel>Ce qui vous est envoyé</SectionLabel>
      <Card className={cn(!masterEnabled && "opacity-60")}>
        {NOTIFICATION_TYPES.map((item) => (
          <Row
            key={item.key}
            icon={item.icon}
            label={item.label}
            hint={item.description}
            trailing={
              <Toggle
                checked={toggles[item.key] ?? true}
                onChange={(on) => void toggleOne(item.key, on)}
                label={item.label}
              />
            }
          />
        ))}
      </Card>

      <SectionLabel>Fréquence</SectionLabel>
      <Card>
        {(
          [
            {
              value: "each" as const,
              label: "À chaque réponse",
              description: "Un e-mail par réponse d'invité",
            },
            {
              value: "daily" as const,
              label: "Résumé du soir",
              description: "Un récapitulatif quotidien à 20 h",
            },
          ] as const
        ).map((opt) => {
          const on = frequency === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setFrequency(opt.value)}
              className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left transition active:bg-v3-bg"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="text-[15.5px]">{opt.label}</b>
                <span className="text-[13px] text-v3-muted">{opt.description}</span>
              </span>
              <span
                className={cn(
                  "grid size-[22px] shrink-0 place-items-center rounded-pilule border-2",
                  on ? "border-v3-ink" : "border-[#CFC6C0]",
                )}
                aria-hidden="true"
              >
                <i
                  className={cn(
                    "size-2.5 rounded-pilule bg-v3-ink transition",
                    on ? "opacity-100" : "opacity-0",
                  )}
                />
              </span>
            </button>
          );
        })}
      </Card>

      <div className="mt-6">
        <Card>
          <Row
            icon={<History size={18} strokeWidth={1.8} />}
            label="Historique des notifications"
            to="/app/notifications"
          />
        </Card>
      </div>
    </AccountPage>
  );
}

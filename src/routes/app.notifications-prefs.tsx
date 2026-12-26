import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, BookOpen, History, MailCheck, MoonStar, Sparkles } from "lucide-react";
import { AccountPage, SideTop, Split, SplitMain } from "@/components/app/account-page";
import { Card, IconTile, Row, SectionLabel } from "@/components/app/account-ui";
import { Toggle } from "@/components/editor/v3/ui";
import { PremiumPill } from "@/components/organisation/ui";
import { cn } from "@/lib/utils";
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

/**
 * Deux réglages indépendants, chacun lu par son envoi : les caps
 * (`profiles.email_notifications`, voir `sendMilestoneMails`) et le résumé du
 * soir (`profiles.daily_summary`, voir `runDailySummaries`), réservé à Premium.
 */
type Setting = "email_notifications" | "daily_summary";

interface Prefs {
  email_notifications: boolean;
  daily_summary: boolean;
  has_premium_event: boolean;
  active_event_id: string | null;
}

function NotificationPrefsPage() {
  const [loading, setLoading] = useState(true);
  const [prefs, setPrefs] = useState<Prefs>({
    email_notifications: true,
    daily_summary: true,
    has_premium_event: false,
    active_event_id: null,
  });
  const [saving, setSaving] = useState(false);
  const enabled = prefs.email_notifications;
  const premium = prefs.has_premium_event;
  const evening = premium && prefs.daily_summary;

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      try {
        const { profile } = await getOwnProfile();
        if (profile) setPrefs(profile as Prefs);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    })();
  }, []);

  const toggle = async (setting: Setting, on: boolean) => {
    if (saving) return;
    setSaving(true);
    setPrefs((p) => ({ ...p, [setting]: on }));
    try {
      const res = await saveOwnProfile({ data: { patch: { [setting]: on } } });
      if (!res.ok) throw new Error("not-saved");
      if (setting === "daily_summary")
        toast.success(on ? "Résumé du soir activé." : "Résumé du soir désactivé.");
      else toast.success(on ? "E-mails activés." : "E-mails désactivés.");
    } catch {
      setPrefs((p) => ({ ...p, [setting]: !on }));
      toast.error("Enregistrement impossible. Réessayez dans un instant.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AccountPage title="Alertes par e-mail">
        <div className="mt-6 flex flex-col gap-3" aria-busy="true">
          <div className="h-[76px] animate-pulse rounded-[22px] bg-white" />
          <div className="h-[130px] animate-pulse rounded-[22px] bg-white" />
        </div>
      </AccountPage>
    );
  }

  return (
    <AccountPage
      title="Alertes par e-mail"
      subtitle="Choisissez les e-mails que MonInvit vous envoie sur vos invités."
    >
      <Split>
        <SplitMain>
          <SectionLabel>Chaque soir</SectionLabel>
          <Card>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <IconTile tone={evening ? "ink" : "neutral"}>
                <MoonStar size={18} strokeWidth={1.8} />
              </IconTile>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="text-[15.5px]">Résumé du soir</b>
                <span className="text-[13px] leading-[1.4] text-v3-muted">
                  Vers 20 h, les réponses et les messages du jour. Rien de nouveau, pas d'e-mail.
                </span>
              </span>
              {premium ? (
                <Toggle
                  checked={evening}
                  onChange={(on) => void toggle("daily_summary", on)}
                  label="Résumé du soir"
                />
              ) : (
                <PremiumPill />
              )}
            </div>
            {!premium && (
              <Row
                icon={<Sparkles size={18} strokeWidth={1.8} />}
                label="Voir l'offre Premium"
                hint="Le résumé du soir est compris dans l'offre."
                to={prefs.active_event_id ? `/app/e/${prefs.active_event_id}/offre` : "/app"}
              />
            )}
          </Card>
          {premium && (
            <p className="mt-3 px-1 text-[13px] leading-[1.45] text-v3-muted">
              Un e-mail par événement Premium en ligne, pas pour les événements Standard.
            </p>
          )}

          <SectionLabel>Aux grandes étapes</SectionLabel>
          <div className="flex items-center gap-3 rounded-[22px] border border-v3-border bg-white px-4 py-3.5">
            <IconTile tone={enabled ? "ink" : "neutral"}>
              <Bell size={18} strokeWidth={1.8} />
            </IconTile>
            <span className="flex min-w-0 flex-1 flex-col">
              <b className="text-[15.5px]">Caps franchis</b>
              <span className="text-[13px] leading-[1.4] text-v3-muted">
                Un e-mail quand vos réponses ou votre livre d'or franchissent un cap.
              </span>
            </span>
            <Toggle
              checked={enabled}
              onChange={(on) => void toggle("email_notifications", on)}
              label="Caps franchis"
            />
          </div>

          <Card className={cn("mt-3", !enabled && "opacity-60")}>
            <Row
              icon={<MailCheck size={18} strokeWidth={1.8} />}
              label="Cap de confirmations"
              hint="À 10, 20, 50, 100 confirmations, puis plus loin"
            />
            <Row
              icon={<BookOpen size={18} strokeWidth={1.8} />}
              label="Cap du livre d'or"
              hint="À 10, 20, 50, 100 mots reçus, puis plus loin"
            />
          </Card>
          <p className="mt-3 px-1 text-[13px] leading-[1.45] text-v3-muted">
            Chaque réponse reste visible dans vos notifications. Les e-mails liés à votre compte, à
            vos paiements et à la préparation de votre page ne dépendent pas de ces réglages.
          </p>
        </SplitMain>
        <SideTop>
          <div className="mt-6">
            <Card>
              <Row
                icon={<History size={18} strokeWidth={1.8} />}
                label="Historique des notifications"
                to="/app/notifications"
              />
            </Card>
          </div>
        </SideTop>
      </Split>
    </AccountPage>
  );
}

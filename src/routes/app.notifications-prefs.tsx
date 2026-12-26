import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, BookOpen, History, MailCheck } from "lucide-react";
import { AccountPage, SideTop, Split, SplitMain } from "@/components/app/account-page";
import { Card, IconTile, Row, SectionLabel } from "@/components/app/account-ui";
import { Toggle } from "@/components/editor/v3/ui";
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
 * Un seul réglage, celui que l'envoi des e-mails de palier consulte
 * (`profiles.email_notifications`, voir `sendMilestoneMails`).
 */
function NotificationPrefsPage() {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      try {
        const { profile } = await getOwnProfile();
        const prof = profile as { email_notifications?: boolean } | null;
        setEnabled(prof?.email_notifications !== false);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    })();
  }, []);

  const toggle = async (on: boolean) => {
    if (saving) return;
    setSaving(true);
    setEnabled(on);
    try {
      const res = await saveOwnProfile({ data: { patch: { email_notifications: on } } });
      if (!res.ok) throw new Error("not-saved");
      toast.success(on ? "E-mails activés." : "E-mails désactivés.");
    } catch {
      setEnabled(!on);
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
      subtitle="Un e-mail quand vos réponses et votre livre d'or franchissent un cap."
    >
      <Split>
        <SplitMain>
          <div className="mt-5 flex items-center gap-3 rounded-[22px] border border-v3-border bg-white px-4 py-3.5">
            <IconTile tone={enabled ? "ink" : "neutral"}>
              <Bell size={18} strokeWidth={1.8} />
            </IconTile>
            <span className="flex min-w-0 flex-1 flex-col">
              <b className="text-[15.5px]">Recevoir ces e-mails</b>
              <span className="text-[13px] text-v3-muted">
                {enabled ? "Activés" : "Désactivés"}
              </span>
            </span>
            <Toggle
              checked={enabled}
              onChange={(on) => void toggle(on)}
              label="Recevoir ces e-mails"
            />
          </div>

          <SectionLabel>Ce qui vous est envoyé</SectionLabel>
          <Card className={cn(!enabled && "opacity-60")}>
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
            vos paiements et à la préparation de votre page ne dépendent pas de ce réglage.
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

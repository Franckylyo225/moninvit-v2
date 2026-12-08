import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Bell, MessageCircle, BookOpen, AlertTriangle, Calendar, Megaphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getOwnProfile, saveOwnProfile } from "@/lib/dashboard.functions";

export const Route = createFileRoute("/app/notifications-prefs")({
  head: () => ({
    meta: [{ title: "Notifications — MonInvit.com" }, { name: "robots", content: "noindex" }],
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
  { key: "rsvp", icon: <MessageCircle size={16} strokeWidth={1.75} />, label: "Réponse d'un invité", description: "Quand un invité confirme ou décline" },
  { key: "guestbook", icon: <BookOpen size={16} strokeWidth={1.75} />, label: "Livre d'or", description: "Nouveau message dans le livre d'or" },
  { key: "unpublished", icon: <AlertTriangle size={16} strokeWidth={1.75} />, label: "Page non publiée", description: "Rappel si votre page n'est pas encore en ligne" },
  { key: "deadline", icon: <Calendar size={16} strokeWidth={1.75} />, label: "Date limite", description: "Quand la date de l'événement approche" },
  { key: "removal", icon: <Trash2 size={16} strokeWidth={1.75} />, label: "Retrait de page", description: "Quand votre page arrive en fin de vie" },
  { key: "news", icon: <Megaphone size={16} strokeWidth={1.75} />, label: "Nouveautés MonInvit", description: "Nouvelles fonctionnalités et mises à jour" },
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
      const { profile } = await getOwnProfile();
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
      toast.error("Enregistrement impossible");
    }
  };

  const toggleMaster = async (on: boolean) => {
    setMasterEnabled(on);
    const updated: Record<string, boolean> = {};
    for (const t of NOTIFICATION_TYPES) updated[t.key] = on;
    setToggles(updated);
    await save({ email_notifications: on });
    toast.success(on ? "Notifications activées" : "Notifications désactivées");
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
      <div className="min-h-dvh bg-greige font-ui">
        <div className="mx-auto max-w-md space-y-4 px-4 py-16">
          <div className="h-8 w-32 animate-pulse rounded-champ bg-encre-100" />
          <div className="h-40 w-full animate-pulse rounded-carte bg-encre-100" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-greige font-ui text-encre-900">
      <header className="sticky top-0 z-30 border-b border-encre-100 bg-greige/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4">
          <Link to="/app/profile" className="flex items-center gap-1.5 text-[13px] text-encre-500 transition hover:text-encre-900">
            <ArrowLeft size={16} strokeWidth={1.75} />
            Profil
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pb-10 pt-6">
        <h1 className="font-titre text-[24px] font-semibold">Notifications</h1>
        <p className="mt-1 text-[13px] text-encre-500">Choisissez les alertes que vous recevez par email.</p>

        {/* Master toggle */}
        <div className="mt-5 flex items-center justify-between rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-full bg-framboise-500/10">
              <Bell size={18} className="text-framboise-500" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[14px] font-bold">Notifications par email</p>
              <p className="text-[12px] text-encre-500">{masterEnabled ? "Activées" : "Désactivées"}</p>
            </div>
          </div>
          <Toggle on={masterEnabled} onChange={toggleMaster} />
        </div>

        {/* Individual toggles */}
        <p className="mb-2 mt-6 px-1 text-[11px] font-bold uppercase tracking-wider text-encre-400">Type de notification</p>
        <div className="overflow-hidden rounded-carte bg-white ring-1 ring-encre-100">
          {NOTIFICATION_TYPES.map((item, i) => (
            <div key={item.key}>
              {i > 0 && <div className="mx-4 border-t border-encre-100/60" />}
              <div className="flex items-center gap-3 px-4 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-encre-50 text-encre-600">
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold">{item.label}</p>
                  <p className="text-[12px] text-encre-500">{item.description}</p>
                </div>
                <Toggle
                  on={toggles[item.key] ?? true}
                  onChange={(on) => toggleOne(item.key, on)}
                  disabled={!masterEnabled && !(toggles[item.key] ?? true)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Frequency */}
        <p className="mb-2 mt-6 px-1 text-[11px] font-bold uppercase tracking-wider text-encre-400">Fréquence</p>
        <div className="overflow-hidden rounded-carte bg-white ring-1 ring-encre-100">
          {([
            { value: "each" as const, label: "À chaque réponse", description: "Un email par confirmation" },
            { value: "daily" as const, label: "Résumé du soir", description: "Un récapitulatif quotidien à 20h" },
          ]).map((opt, i) => (
            <div key={opt.value}>
              {i > 0 && <div className="mx-4 border-t border-encre-100/60" />}
              <button
                type="button"
                onClick={() => setFrequency(opt.value)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-encre-50"
              >
                <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${frequency === opt.value ? "border-framboise-500" : "border-encre-300"}`}>
                  {frequency === opt.value && <span className="size-2.5 rounded-full bg-framboise-500" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold">{opt.label}</p>
                  <p className="text-[12px] text-encre-500">{opt.description}</p>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* Link to notification history */}
        <Link
          to="/app/notifications"
          className="mt-6 flex items-center justify-center gap-2 text-[13px] font-bold text-framboise-500"
        >
          <Bell size={14} />
          Voir l'historique des notifications
        </Link>
      </main>
    </div>
  );
}

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-pilule transition ${on ? "bg-framboise-500" : "bg-encre-200"} ${disabled ? "opacity-40" : ""}`}
    >
      <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

import { familyCopy } from "@/lib/family-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Heart, Lock, Monitor } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import {
  getGuestbookSettings,
  saveGuestbookSettings,
  toggleGuestbookApproval,
  type GuestbookSettings,
} from "@/lib/event.functions";
import { eventKey, guestbookQuery, useInvalidateEvent } from "@/lib/event-queries";
import { GuestbookSkeleton } from "@/components/app/skeletons";
import type { GuestbookMessage } from "@/lib/event.functions";
import { BackLink } from "@/components/app/back-link";
import { Columns, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";
import { PremiumPill } from "@/components/organisation/ui";
import { PremiumGate, parentIsPremium } from "@/components/app/premium-gate";

export const Route = createFileRoute("/app/e/$id/livre-or")({
  head: () => ({ meta: [{ title: "Livre d'or — MonInvit" }] }),
  loader: async ({ context, params, parentMatchPromise }) => {
    if (!(await parentIsPremium(parentMatchPromise))) return;
    void context.queryClient.prefetchQuery(guestbookQuery(params.id));
  },
  component: GatedLivreOrPage,
});

type FilterTab = "all" | "pending" | "private" | "hidden";

const EMPTY_MESSAGES: GuestbookMessage[] = [];
const AVATAR = ["#C08A5B", "#16110F", "#4A423E", "#E82050", "#2A4A2E", "#3B4A7A"];

function GatedLivreOrPage() {
  return (
    <PremiumGate feature="livre-or" back="organisation">
      <LivreOrPage />
    </PremiumGate>
  );
}

const settingsQuery = (id: string) => ({
  queryKey: [...eventKey(id), "guestbook-settings"],
  queryFn: () => getGuestbookSettings({ data: { eventId: id } }),
});

/** Validation active : un message non publié attend l'accord des hôtes ; sinon il est masqué. */
const isPending = (m: GuestbookMessage, moderation: boolean) =>
  !m.isApproved && !m.isPrivate && moderation;

function LivreOrPage() {
  const desktop = useIsDesktop();
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const queryClient = useQueryClient();
  const invalidate = useInvalidateEvent(id);
  const query = useQuery(guestbookQuery(id));
  const settings = useQuery(settingsQuery(id));
  const messages: GuestbookMessage[] = query.data?.messages ?? EMPTY_MESSAGES;
  const [filter, setFilter] = useState<FilterTab>("all");
  const moderation = settings.data?.guestbookModeration ?? false;

  const isPremium = event.tier === "premium";

  const counts = useMemo(
    () => ({
      all: messages.length,
      private: messages.filter((m) => m.isPrivate).length,
      pending: messages.filter((m) => isPending(m, moderation)).length,
      hidden: messages.filter((m) => !m.isApproved && !isPending(m, moderation)).length,
    }),
    [messages, moderation],
  );

  const filtered = useMemo(() => {
    if (filter === "private") return messages.filter((m) => m.isPrivate);
    if (filter === "pending") return messages.filter((m) => isPending(m, moderation));
    if (filter === "hidden")
      return messages.filter((m) => !m.isApproved && !isPending(m, moderation));
    return messages;
  }, [messages, filter, moderation]);

  const setApproved = async (msgId: string, approved: boolean) => {
    await toggleGuestbookApproval({ data: { messageId: msgId, isApproved: approved } });
    queryClient.setQueryData(guestbookQuery(id).queryKey, (prev) =>
      prev
        ? {
            messages: prev.messages.map((m) =>
              m.id === msgId ? { ...m, isApproved: approved } : m,
            ),
          }
        : prev,
    );
    void invalidate();
  };

  const saveSetting = async (patch: Partial<GuestbookSettings>) => {
    queryClient.setQueryData(settingsQuery(id).queryKey, (prev: GuestbookSettings | undefined) =>
      prev ? { ...prev, ...patch } : prev,
    );
    try {
      await saveGuestbookSettings({ data: { eventId: id, ...patch } });
    } finally {
      void queryClient.invalidateQueries({ queryKey: settingsQuery(id).queryKey });
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const diffDays = Math.floor((Date.now() - d.getTime()) / 86_400_000);
    if (diffDays <= 0) return "aujourd'hui";
    if (diffDays === 1) return "hier";
    if (diffDays < 7) return `${diffDays} j`;
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  };

  if (query.isPending) return <GuestbookSkeleton />;

  // À droite sur ordinateur, autour des messages sur mobile.
  const statsCard = (
    <div className="grid grid-cols-3 gap-2.5">
      {(
        [
          ["Messages", counts.all],
          ["Privés", counts.private],
          ["En attente", counts.pending],
        ] as const
      ).map(([label, n]) => (
        <div
          key={label}
          className="rounded-feuille border border-v3-border bg-white px-4 py-3 lg:px-3"
        >
          <p className="text-[12px] font-semibold text-v3-muted">{label}</p>
          <p className="mt-0.5 text-[24px] font-extrabold leading-tight">{n}</p>
        </div>
      ))}
    </div>
  );
  const settingsCard = (
    <div className="mt-3 rounded-feuille lg:mt-0 lg:rounded-[26px] border border-v3-border bg-white px-4">
      <Toggle
        title="Afficher les messages aux invités"
        sub="Le livre d'or se lit depuis votre page"
        on={settings.data?.guestbookPublic ?? true}
        disabled={!settings.data}
        onChange={(v) => saveSetting({ guestbookPublic: v })}
      />
      <Toggle
        title="Valider avant publication"
        sub="Chaque nouveau message attend votre accord"
        on={moderation}
        disabled={!settings.data}
        onChange={(v) => saveSetting({ guestbookModeration: v })}
        border
      />
      <Toggle
        title="Me prévenir des nouveaux mots"
        sub="Un e-mail à 10, 20, 50, 100… mots"
        on={settings.data?.guestbookNotifyEmail ?? true}
        disabled={!settings.data}
        onChange={(v) => saveSetting({ guestbookNotifyEmail: v })}
        border
      />
    </div>
  );
  const keepCard = messages.length > 0 && (
    <div className="mt-6 flex flex-col gap-3 lg:mt-0 lg:rounded-[26px] lg:border lg:border-v3-border lg:bg-white lg:p-5">
      <Link
        to="/guestbook/print/$id"
        params={{ id }}
        target="_blank"
        className="flex h-14 w-full lg:h-12 items-center justify-center gap-2.5 rounded-pilule bg-v3-ink text-[16px] lg:text-[14px] font-bold text-white"
      >
        <Download size={18} aria-hidden="true" />
        Télécharger en PDF
      </Link>
      <Link
        to="/guestbook/diaporama/$id"
        params={{ id }}
        target="_blank"
        className="flex h-14 w-full lg:h-12 items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] lg:text-[14px] font-bold"
      >
        <Monitor size={18} aria-hidden="true" />
        Diaporama pour le jour J
      </Link>
    </div>
  );

  return (
    <div className={`${pageClass} pb-12`}>
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight lg:text-[30px]">
          {familyCopy(event.kind).guestbookTitle}
        </h1>
        {!isPremium && <PremiumPill />}
      </div>

      {!desktop && statsCard}
      {!desktop && settingsCard}

      <Columns
        desktop={desktop}
        label="Réglages et téléchargement"
        className="mt-2"
        aside={
          <>
            {statsCard}
            {settingsCard}
            {keepCard}
          </>
        }
      >
        <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:mt-0 lg:flex-wrap lg:px-0">
          {(
            [
              ["all", "Tous", counts.all],
              ["pending", "En attente", counts.pending],
              ["private", "Privés", counts.private],
              ["hidden", "Masqués", counts.hidden],
            ] as const
          ).map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`inline-flex h-[40px] shrink-0 items-center rounded-pilule px-4 text-[14px] font-semibold transition ${
                filter === key
                  ? "border border-v3-ink bg-v3-ink text-white"
                  : "border border-v3-border-soft bg-white"
              }`}
            >
              {label} · {n}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-3 xl:block xl:columns-2 xl:gap-4 xl:[&>*]:mb-4 xl:[&>*]:break-inside-avoid xl:[&>div]:[column-span:all]">
          {filtered.length === 0 && (
            <div className="rounded-feuille border border-v3-border bg-white px-4 py-10 text-center">
              <p className="text-[15px] font-bold">Aucun message</p>
              <p className="mt-1 text-[13px] text-v3-muted">
                {filter === "all"
                  ? "Les mots de vos invités apparaîtront ici."
                  : "Rien dans cette liste pour l'instant."}
              </p>
            </div>
          )}

          {filtered.map((m, i) => {
            const pending = isPending(m, moderation);
            const hidden = !m.isApproved && !pending;
            return (
              <article
                key={m.id}
                className={`rounded-feuille border border-v3-border bg-white px-4 py-4 ${hidden ? "opacity-60" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-extrabold text-white"
                    style={{ background: AVATAR[i % AVATAR.length] }}
                    aria-hidden="true"
                  >
                    {m.authorName
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold">{m.authorName}</p>
                    <p className="text-[12px] text-v3-muted">
                      {[m.authorRelation, formatDate(m.createdAt)].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {m.isPrivate ? (
                    <span className="inline-flex items-center gap-1 rounded-pilule bg-v3-bg px-2.5 py-1 text-[12px] font-bold">
                      <Lock size={12} aria-hidden="true" /> Privé
                    </span>
                  ) : pending ? (
                    <span
                      className="rounded-pilule px-2.5 py-1 text-[12px] font-bold"
                      style={{ background: "#FDE7EC", color: "#B4123A" }}
                    >
                      En attente
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 font-titre text-[17px] leading-relaxed italic">
                  « {m.message} »
                </p>
                <div className="mt-3 flex items-center gap-2">
                  {!m.isPrivate && m.likes > 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-v3-muted">
                      <Heart size={14} aria-hidden="true" /> {m.likes}
                    </span>
                  ) : null}
                  <span className="flex-1" />
                  {m.isPrivate ? null : pending ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setApproved(m.id, true)}
                        className="min-h-[40px] rounded-pilule bg-v3-ink px-4 text-[13px] font-bold text-white"
                      >
                        Publier
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setApproved(m.id, !m.isApproved)}
                      className="min-h-[40px] rounded-pilule border border-v3-border-soft px-4 text-[13px] font-bold"
                      style={m.isApproved ? { color: "#B4123A" } : undefined}
                    >
                      {m.isApproved ? "Masquer" : "Afficher"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {!desktop && keepCard}
      </Columns>
    </div>
  );
}

function Toggle({
  title,
  sub,
  on,
  onChange,
  disabled,
  border,
}: {
  title: string;
  sub: string;
  on: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  border?: boolean;
}) {
  return (
    <label
      className={`flex min-h-[68px] cursor-pointer items-center gap-4 py-3 ${border ? "border-t border-v3-border" : ""}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold">{title}</span>
        <span className="block text-[13px] text-v3-muted">{sub}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={on}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden="true"
        className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition peer-focus-visible:ring-2 peer-focus-visible:ring-v3-ink ${on ? "bg-v3-ink" : "bg-v3-border-soft"}`}
      >
        <span
          className={`absolute top-[3px] size-6 rounded-full bg-white shadow transition-all ${on ? "left-[23px]" : "left-[3px]"}`}
        />
      </span>
    </label>
  );
}

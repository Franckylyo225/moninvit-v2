import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { toggleGuestbookApproval } from "@/lib/event.functions";
import { guestbookQuery, useInvalidateEvent } from "@/lib/event-queries";
import { GuestbookSkeleton } from "@/components/app/skeletons";
import type { GuestbookMessage } from "@/lib/event.functions";
import { BackLink } from "@/components/app/back-link";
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

type FilterTab = "all" | "new" | "hidden";

const EMPTY_MESSAGES: GuestbookMessage[] = [];

function GatedLivreOrPage() {
  return (
    <PremiumGate feature="livre-or" back="organisation">
      <LivreOrPage />
    </PremiumGate>
  );
}

function LivreOrPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const queryClient = useQueryClient();
  const invalidate = useInvalidateEvent(id);
  const query = useQuery(guestbookQuery(id));
  const messages: GuestbookMessage[] = query.data?.messages ?? EMPTY_MESSAGES;
  const loading = query.isPending;
  const [filter, setFilter] = useState<FilterTab>("all");

  const isPremium = event.tier === "premium";

  const newCount = useMemo(() => {
    const twoDaysAgo = Date.now() - 2 * 86_400_000;
    return messages.filter((m) => m.isApproved && new Date(m.createdAt).getTime() > twoDaysAgo).length;
  }, [messages]);

  const hiddenCount = useMemo(() => messages.filter((m) => !m.isApproved).length, [messages]);

  const filtered = useMemo(() => {
    if (filter === "hidden") return messages.filter((m) => !m.isApproved);
    if (filter === "new") {
      const twoDaysAgo = Date.now() - 2 * 86_400_000;
      return messages.filter((m) => m.isApproved && new Date(m.createdAt).getTime() > twoDaysAgo);
    }
    return messages;
  }, [messages, filter]);

  const handleToggle = async (msgId: string, currentApproved: boolean) => {
    await toggleGuestbookApproval({ data: { messageId: msgId, isApproved: !currentApproved } });
    queryClient.setQueryData(guestbookQuery(id).queryKey, (prev) =>
      prev
        ? {
            messages: prev.messages.map((m) =>
              m.id === msgId ? { ...m, isApproved: !currentApproved } : m,
            ),
          }
        : prev,
    );
    void invalidate();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / 86_400_000);
    if (diffDays === 0) return "aujourd'hui";
    if (diffDays === 1) return "hier";
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  };

  if (loading) {
    return <GuestbookSkeleton />;
  }

  return (
    <div className="px-5 pt-2 pb-12">
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight">Livre d'or</h1>
        {!isPremium && <PremiumPill />}
      </div>
      <p className="text-[13px] text-v3-muted">
        {messages.length} message{messages.length > 1 ? "s" : ""}. Vous seuls les lisez.
      </p>

      {/* Filter chips */}
      <div className="mt-3 flex gap-2">
        {([
          { key: "all" as const, label: "Tous", count: messages.length },
          { key: "new" as const, label: "Nouveaux", count: newCount },
          { key: "hidden" as const, label: "Masqués", count: hiddenCount },
        ]).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setFilter(t.key)}
            className={`inline-flex h-[38px] items-center rounded-pilule px-4 text-[14px] font-semibold transition ${
              filter === t.key
                ? "border border-v3-ink bg-v3-ink text-white"
                : "border border-v3-border-soft bg-white"
            }`}
          >
            {t.label} · {t.count}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="mt-4 flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="rounded-feuille border border-v3-border bg-white px-4 py-10 text-center">
            <p className="text-[15px] font-bold">Aucun message</p>
            <p className="mt-1 text-[13px] text-v3-muted">
              {filter === "hidden" ? "Aucun message masqué." : "Les messages de vos invités apparaîtront ici."}
            </p>
          </div>
        )}

        {filtered.map((m) => (
          <div
            key={m.id}
            className={`rounded-feuille border border-v3-border bg-white px-4 py-4 ${!m.isApproved ? "opacity-60" : ""}`}
          >
            <p className="font-titre text-[15px] leading-relaxed italic">
              « {m.message} »
            </p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[13px]">
                <strong>{m.authorName}</strong>
                {m.authorRelation && <span className="text-v3-muted"> · {m.authorRelation}</span>}
                <span className="text-v3-hover"> · {formatDate(m.createdAt)}</span>
              </p>
              <button
                type="button"
                onClick={() => handleToggle(m.id, m.isApproved)}
                className="rounded-pilule border border-v3-border-soft px-3 py-1.5 text-[12px] font-bold transition hover:bg-v3-border/40"
              >
                {m.isApproved ? "Masquer" : "Afficher"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Print button */}
      {messages.length > 0 && (
        <div className="mt-6">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold"
          >
            <Download size={18} />
            Imprimer le livre d'or en PDF
          </button>
        </div>
      )}
    </div>
  );
}

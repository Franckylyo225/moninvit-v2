import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useCallback, useMemo, useEffect } from "react";
import { Download } from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { getGuestbookMessages, toggleGuestbookApproval } from "@/lib/event.functions";
import type { GuestbookMessage } from "@/lib/event.functions";

export const Route = createFileRoute("/app/e/$id/livre-or")({
  head: () => ({ meta: [{ title: "Livre d'or — MonInvit" }] }),
  component: LivreOrPage,
});

type FilterTab = "all" | "new" | "hidden";

function LivreOrPage() {
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterTab>("all");

  const isPremium = event.tier === "premium";

  const load = useCallback(async () => {
    const res = await getGuestbookMessages({ data: { eventId: id } });
    if (res) setMessages(res.messages);
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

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
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, isApproved: !currentApproved } : m))
    );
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
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-framboise-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="px-5 pt-11 pb-28">
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <div className="flex-1">
          {!isPremium && (
            <span className="rounded-pilule bg-v3-gold/15 px-2.5 py-0.5 text-[10px] font-bold text-[#9A6512]">
              Premium
            </span>
          )}
          <h1 className="text-[28px] font-bold tracking-tight">Livre d'or</h1>
        </div>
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

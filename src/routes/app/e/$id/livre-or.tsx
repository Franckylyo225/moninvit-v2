import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useCallback, useMemo } from "react";
import { ChevronLeft, Download } from "lucide-react";
import { useEditorEvent } from "../$id";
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

  useState(() => { load(); });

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
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-encre-100 px-4 py-3">
        <Link
          to="/app/e/$id/accueil"
          params={{ id }}
          className="grid size-9 place-items-center rounded-full text-encre-500 hover:bg-encre-50"
        >
          <ChevronLeft className="size-5" />
        </Link>
        <div className="flex-1">
          {!isPremium && (
            <span className="rounded-pilule bg-champagne-500/10 px-2.5 py-0.5 text-[10px] font-bold text-champagne-700">
              Premium
            </span>
          )}
          <h1 className="font-titre text-[24px] font-semibold">Livre d'or</h1>
          <p className="text-[13px] text-encre-500">
            {messages.length} message{messages.length > 1 ? "s" : ""}. Vous seuls les lisez.
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 px-4 pt-3">
        {([
          { key: "all" as const, label: "Tous", count: messages.length },
          { key: "new" as const, label: "Nouveaux", count: newCount },
          { key: "hidden" as const, label: "Masqués", count: hiddenCount },
        ]).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setFilter(t.key)}
            className={`rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${
              filter === t.key
                ? "bg-encre-900 text-white"
                : "bg-encre-50 text-encre-500 hover:bg-encre-100"
            }`}
          >
            {t.label} · {t.count}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="mt-4 flex flex-col gap-3 px-4">
        {filtered.length === 0 && (
          <div className="rounded-carte bg-white px-4 py-10 text-center ring-1 ring-encre-100">
            <p className="text-[15px] font-bold">Aucun message</p>
            <p className="mt-1 text-[13px] text-encre-500">
              {filter === "hidden" ? "Aucun message masqué." : "Les messages de vos invités apparaîtront ici."}
            </p>
          </div>
        )}

        {filtered.map((m) => (
          <div
            key={m.id}
            className={`rounded-carte bg-white px-4 py-4 ring-1 ring-encre-100 ${!m.isApproved ? "opacity-60" : ""}`}
          >
            <p className="font-titre text-[15px] leading-relaxed italic">
              « {m.message} »
            </p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[13px]">
                <strong>{m.authorName}</strong>
                {m.authorRelation && <span className="text-encre-500"> · {m.authorRelation}</span>}
                <span className="text-encre-400"> · {formatDate(m.createdAt)}</span>
              </p>
              <button
                type="button"
                onClick={() => handleToggle(m.id, m.isApproved)}
                className="rounded-bouton border border-encre-200 px-3 py-1.5 text-[12px] font-bold transition hover:bg-encre-50"
              >
                {m.isApproved ? "Masquer" : "Afficher"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Print button */}
      {messages.length > 0 && (
        <div className="fixed inset-x-0 bottom-16 z-20 px-4" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <div className="mx-auto max-w-xl">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex h-[48px] w-full items-center justify-center gap-2 rounded-bouton border border-encre-200 bg-white text-[14px] font-bold transition hover:bg-encre-50"
            >
              <Download className="size-4" />
              Imprimer le livre d'or en PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

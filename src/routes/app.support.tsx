import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { markOwnNotificationsReadFn } from "@/lib/dashboard.functions";
import { toast } from "sonner";
import { Loader2, MessageCircle, Plus, Send } from "lucide-react";
import { whatsappSupportUrl } from "@/lib/support-contact";
import { AccountPage, SideTop, Split, SplitMain } from "@/components/app/account-page";
import {
  EmptyState,
  Field,
  SectionLabel,
  Sheet,
  WhatsAppCard,
  primaryButton,
  v3Input,
  v3Textarea,
} from "@/components/app/account-ui";
import { Chip } from "@/components/editor/v3/ui";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import {
  listMyTickets,
  getTicket,
  createTicket,
  replyToTicket,
  type SupportTicket,
  type SupportMessage,
} from "@/lib/support.functions";

export const Route = createFileRoute("/app/support")({
  head: () => ({
    meta: [
      { title: "Contacter le support — MonInvit" },
      { name: "description", content: "Ouvrez un ticket et échangez avec l'équipe MonInvit." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SupportPage,
});

const STATUS_LABEL: Record<string, string> = {
  open: "Ouvert",
  pending: "En attente",
  resolved: "Résolu",
  closed: "Fermé",
};
const STATUS_COLOR: Record<string, string> = {
  open: "bg-[#E6F6EC] text-[#1F8A55]",
  pending: "bg-[#FFF4E0] text-[#9A6512]",
  resolved: "bg-[#EAF1FA] text-[#2C5A8C]",
  closed: "bg-v3-bg text-v3-muted",
};

const CATEGORIES = [
  { value: "general", label: "Question générale" },
  { value: "billing", label: "Paiement et facture" },
  { value: "technical", label: "Problème technique" },
  { value: "account", label: "Compte et connexion" },
  { value: "feature", label: "Suggestion" },
];

function fmt(iso: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function SupportPage() {
  const listFn = useServerFn(listMyTickets);
  const getFn = useServerFn(getTicket);
  const createFn = useServerFn(createTicket);
  const replyFn = useServerFn(replyToTicket);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "general", message: "" });
  const [creating, setCreating] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
  }, []);

  const reload = useCallback(() => {
    setLoading(true);
    listFn()
      .then((r) => setTickets(r.tickets))
      .catch((e) => toast.error("Action impossible pour l'instant. Réessayez dans un instant."))
      .finally(() => setLoading(false));
  }, [listFn]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Mark all support_reply notifications as read when opening the support page
  useEffect(() => {
    // Le serveur borne au porteur du jeton : plus besoin de lui passer un
    // identifiant d'utilisateur depuis le navigateur.
    void markOwnNotificationsReadFn({ data: { type: "support_reply" } }).catch(() => {});
  }, []);

  const openTicket = useCallback(
    (id: string) => {
      setSelectedId(id);
      setMsgLoading(true);
      getFn({ data: { ticketId: id } })
        .then((r) => setMessages(r.messages))
        .catch((e) => toast.error("Action impossible pour l'instant. Réessayez dans un instant."))
        .finally(() => setMsgLoading(false));
    },
    [getFn],
  );

  const selected = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? null,
    [tickets, selectedId],
  );

  async function submitNew(e: React.FormEvent) {
    e.preventDefault();
    const subject = form.subject.trim();
    const message = form.message.trim();
    if (subject.length < 3) {
      toast.error("Le sujet doit contenir au moins 3 caractères.");
      return;
    }
    if (message.length < 5) {
      toast.error("Le message doit contenir au moins 5 caractères.");
      return;
    }
    setCreating(true);
    try {
      const r = await createFn({ data: { ...form, subject, message } });
      toast.success("Message envoyé. Nous vous répondons au plus vite.");
      setShowNew(false);
      setForm({ subject: "", category: "general", message: "" });
      reload();
      openTicket(r.ticket.id);
    } catch (e) {
      toast.error("Action impossible pour l'instant. Réessayez dans un instant.");
    } finally {
      setCreating(false);
    }
  }

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !reply.trim()) return;
    setSending(true);
    try {
      await replyFn({ data: { ticketId: selectedId, body: reply } });
      setReply("");
      openTicket(selectedId);
      reload();
    } catch (e) {
      toast.error("Action impossible pour l'instant. Réessayez dans un instant.");
    } finally {
      setSending(false);
    }
  }

  const categoryLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;

  if (selected) {
    return (
      <AccountPage
        title={selected.subject}
        subtitle={`${STATUS_LABEL[selected.status] ?? selected.status} · ${categoryLabel(selected.category)}`}
        onBack={() => setSelectedId(null)}
      >
        <div className="mt-5 flex flex-col gap-2.5 pb-40 lg:max-w-3xl lg:pb-6">
          {msgLoading ? (
            <div className="flex items-center gap-2 py-6 text-[14px] text-v3-muted" role="status">
              <Loader2 size={16} className="animate-spin" />
              Chargement de la conversation…
            </div>
          ) : (
            messages.map((m) => {
              const admin = m.author_role === "admin";
              return (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[85%] rounded-[20px] px-4 py-2.5 text-[15px] leading-[1.45]",
                    admin
                      ? "self-start rounded-bl-[6px] border border-v3-border bg-white"
                      : "self-end rounded-br-[6px] bg-v3-ink text-white",
                  )}
                >
                  <p
                    className={cn(
                      "mb-0.5 text-[12px] font-semibold",
                      admin ? "text-v3-muted" : "text-white/65",
                    )}
                  >
                    {admin ? "Équipe MonInvit" : "Vous"} · {fmt(m.created_at)}
                  </p>
                  <p className="whitespace-pre-wrap">{m.body}</p>
                </div>
              );
            })
          )}
        </div>

        {selected.status !== "closed" ? (
          <form
            onSubmit={submitReply}
            className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-xl items-end gap-2 border-t border-v3-border bg-v3-bg/95 px-5 pt-3 backdrop-blur lg:sticky lg:mx-0 lg:max-w-3xl lg:px-0"
            style={{ paddingBottom: "max(14px, env(safe-area-inset-bottom))" }}
          >
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={1}
              maxLength={5000}
              placeholder="Votre message…"
              aria-label="Votre réponse"
              className={cn(v3Textarea, "max-h-36 min-h-[52px] py-3")}
            />
            <button
              type="submit"
              disabled={sending || !reply.trim()}
              aria-label="Envoyer"
              className="grid size-[52px] shrink-0 place-items-center rounded-pilule bg-v3-ink text-white transition active:scale-95 disabled:opacity-40"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </form>
        ) : (
          <p className="mt-2 text-center text-[13.5px] text-v3-muted lg:max-w-3xl">
            Cette conversation est fermée. Écrivez un nouveau message si besoin.
          </p>
        )}
      </AccountPage>
    );
  }

  return (
    <AccountPage
      title="Contacter le support"
      subtitle="Notre équipe vous répond en général sous 24 h ouvrées."
    >
      <Split>
        <SideTop>
          <div className="mt-5 flex flex-col gap-3">
            <WhatsAppCard
              href={whatsappSupportUrl(userEmail)}
              title="Discuter sur WhatsApp"
              text="Une question urgente ? Écrivez-nous directement."
            />
            <button type="button" onClick={() => setShowNew(true)} className={primaryButton}>
              <Plus size={18} strokeWidth={2.2} />
              Écrire un message
            </button>
          </div>
        </SideTop>
        <SplitMain>
          <SectionLabel>Mes messages</SectionLabel>
          {loading ? (
            <div className="flex flex-col gap-2.5" aria-busy="true">
              {[0, 1].map((i) => (
                <div key={i} className="h-[76px] animate-pulse rounded-[22px] bg-white" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <EmptyState
              icon={<MessageCircle size={26} strokeWidth={1.7} />}
              title="Aucun message pour l'instant"
              text="Vos échanges avec l'équipe MonInvit apparaîtront ici."
            />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {tickets.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => openTicket(t.id)}
                    className="flex w-full items-center gap-3 rounded-[22px] border border-v3-border bg-white p-4 text-left transition active:scale-[0.99]"
                  >
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <b className="line-clamp-1 text-[15.5px]">{t.subject}</b>
                      <span className="text-[13px] text-v3-muted">
                        Dernier message : {fmt(t.last_message_at)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-[24px] shrink-0 items-center rounded-pilule px-2.5 text-[12px] font-bold",
                        STATUS_COLOR[t.status] ?? "bg-v3-bg text-v3-muted",
                      )}
                    >
                      {STATUS_LABEL[t.status] ?? t.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SplitMain>
      </Split>

      {showNew && (
        <Sheet
          title="Écrire au support"
          description="Décrivez votre besoin : nous vous répondons ici et par e-mail."
          onClose={() => setShowNew(false)}
          dismissible={!creating}
        >
          <form onSubmit={submitNew} className="flex flex-col gap-4">
            <Field label="Sujet" htmlFor="t-subject">
              <input
                id="t-subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                minLength={3}
                maxLength={140}
                required
                className={v3Input}
                placeholder="En quelques mots"
              />
            </Field>
            <div className="flex flex-col gap-2">
              <span className="text-[13px] font-bold text-[#4A423E]">Catégorie</span>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Catégorie">
                {CATEGORIES.map((c) => (
                  <Chip
                    key={c.value}
                    active={form.category === c.value}
                    onClick={() => setForm({ ...form, category: c.value })}
                  >
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>
            <Field label="Message" htmlFor="t-message">
              <textarea
                id="t-message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={5}
                minLength={5}
                maxLength={5000}
                required
                className={v3Textarea}
                placeholder="Ce qui se passe, ce que vous avez déjà essayé, le téléphone utilisé…"
              />
            </Field>
            <button type="submit" disabled={creating} className={primaryButton}>
              {creating ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              {creating ? "Envoi…" : "Envoyer"}
            </button>
          </form>
        </Sheet>
      )}
    </AccountPage>
  );
}

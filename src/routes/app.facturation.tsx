import { eventName, pageFamily } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download, Loader2, Receipt } from "lucide-react";
import { AccountPage, SideTop, SideBottom, Split, SplitMain } from "@/components/app/account-page";
import { Badge, EmptyState, SectionLabel } from "@/components/app/account-ui";
import { supabase } from "@/integrations/supabase/client";
import { getOwnBilling } from "@/lib/dashboard.functions";
import type { InvoiceLine } from "@/lib/invoice-pdf";

export const Route = createFileRoute("/app/facturation")({
  head: () => ({
    meta: [{ title: "Facturation et reçus — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  component: FacturationPage,
});

interface PaymentRow {
  id: string;
  label: string;
  publishedAt: string;
  slug: string | null;
  tier: string | null;
  amount: number;
  lines: InvoiceLine[];
}

function formatDateLong(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function formatXOF(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ") + " F";
}

function FacturationPage() {
  const [rows, setRows] = useState<PaymentRow[] | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (cancelled) return;
      const uid = userData.user?.id;
      if (!uid) {
        setRows([]);
        return;
      }
      setEmail(userData.user?.email ?? null);

      let billing;
      try {
        billing = await getOwnBilling();
      } catch {
        if (!cancelled) setRows([]);
        return;
      }
      if (cancelled) return;

      const payments = billing.payments;

      setRows(
        billing.events.map((w) => {
          const id = w.id as string;
          const p1 = w.partner1_name as string;
          const p2 = w.partner2_name as string;
          const kind = pageFamily({
            family: w.family as string,
            theme: w.theme as string,
            partner1Name: p1,
            partner2Name: p2,
          });
          const label = eventName(kind, p1, p2) || "Mon événement";
          const own = payments.filter((p) => p.event_id === id);
          const paid = own.reduce((s, p) => s + Number(p.amount_fcfa ?? 0), 0);
          const tier = (w.tier as string | null) ?? null;
          const addonPaid =
            (w.has_guestbook as boolean) === true ||
            own.some(
              (p) =>
                p.payment_type === "addon_guestbook" ||
                (p.metadata as { include_guestbook?: boolean } | null)?.include_guestbook === true,
            );

          const lines: InvoiceLine[] = [
            { description: `Publication « ${label} »`, amountXof: paid > 0 ? paid : 0 },
          ];
          if (addonPaid) {
            lines.push({ description: "Option Livre d'or", amountXof: 1990 });
          }
          const amount = paid > 0 ? paid : lines.reduce((s, l) => s + l.amountXof, 0);

          return {
            id,
            label,
            publishedAt: (w.published_at as string) ?? "",
            slug: (w.slug as string | null) ?? null,
            tier,
            amount,
            lines,
          };
        }),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const total = rows?.reduce((s, r) => s + r.amount, 0) ?? 0;

  return (
    <AccountPage
      title="Facturation et reçus"
      subtitle="Vos paiements et leurs factures, à télécharger à tout moment."
    >
      <Split>
        <SideTop>
          <section className="mt-5 rounded-[26px] bg-v3-ink p-5 text-white">
            <p className="text-[12px] font-bold tracking-wider text-white/60 uppercase">
              Total réglé
            </p>
            <p className="mt-1 text-[34px] leading-[40px] font-bold tracking-tight tabular-nums">
              {rows ? formatXOF(total) : "…"}
            </p>
            <p className="mt-1 text-[13.5px] text-white/70">
              {rows
                ? `${rows.length} événement${rows.length > 1 ? "s" : ""} publié${rows.length > 1 ? "s" : ""}`
                : "Chargement…"}
            </p>
          </section>
        </SideTop>
        <SplitMain>
          {rows === null && (
            <div className="mt-6 flex flex-col gap-3" aria-busy="true">
              {[1, 2].map((i) => (
                <div key={i} className="h-[128px] animate-pulse rounded-[22px] bg-white" />
              ))}
            </div>
          )}

          {rows !== null && rows.length === 0 && (
            <div className="mt-6">
              <EmptyState
                icon={<Receipt size={26} strokeWidth={1.7} />}
                title="Aucun paiement pour l'instant"
                text="Vos factures apparaîtront ici dès la publication d'un événement."
              />
            </div>
          )}

          {rows !== null && rows.length > 0 && (
            <>
              <SectionLabel>Historique</SectionLabel>
              <ul className="flex flex-col gap-3">
                {rows.map((r) => (
                  <InvoiceCard key={r.id} row={r} email={email} />
                ))}
              </ul>
            </>
          )}
        </SplitMain>
        <SideBottom>
          <p className="mt-8 text-center text-[13.5px] leading-[1.5] text-v3-muted lg:mt-4 lg:rounded-[22px] lg:border lg:border-v3-border lg:bg-white lg:p-4 lg:text-left">
            Besoin d'une facture au nom de votre société ?{" "}
            <Link
              to="/app/support"
              className="font-bold text-v3-ink underline underline-offset-[3px]"
            >
              Écrivez au support
            </Link>
          </p>
        </SideBottom>
      </Split>
    </AccountPage>
  );
}

function InvoiceCard({ row: r, email }: { row: PaymentRow; email: string | null }) {
  const [busy, setBusy] = useState(false);
  const invoiceNumber = `INV-${(r.publishedAt || "").slice(0, 10).replace(/-/g, "")}-${r.id.slice(0, 6).toUpperCase()}`;

  const download = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { downloadInvoicePdf } = await import("@/lib/invoice-pdf");
      const safeName = r.label
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      await downloadInvoicePdf(
        {
          invoiceNumber,
          issuedAt: r.publishedAt,
          paidAt: r.publishedAt,
          customerName: r.label,
          customerEmail: email,
          description: `Publication « ${r.label} » sur MonInvit.com`,
          amountXof: r.amount,
          lines: r.lines,
          slug: r.slug,
        },
        `facture-moninvit-${safeName}-${invoiceNumber}.pdf`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-[22px] border border-v3-border bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-[16px]">{r.label}</b>
          <span className="text-[13.5px] text-v3-muted">
            {r.publishedAt
              ? `Publié le ${formatDateLong(r.publishedAt)}`
              : "Date de publication inconnue"}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5">
          <b className="text-[16px] tabular-nums">{formatXOF(r.amount)}</b>
          {r.tier && (
            <Badge tone={r.tier === "premium" ? "premium" : "neutral"}>
              {r.tier === "premium" ? "Premium" : "Standard"}
            </Badge>
          )}
        </span>
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-v3-border pt-3">
        <span className="truncate font-mono text-[12px] text-v3-muted-light">{invoiceNumber}</span>
        <button
          type="button"
          onClick={() => void download()}
          disabled={busy}
          className="flex h-11 shrink-0 items-center gap-2 rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-4 text-[14px] font-bold transition active:scale-[0.97] disabled:opacity-60"
        >
          {busy ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Download size={16} strokeWidth={1.9} />
          )}
          Facture PDF
        </button>
      </div>
    </li>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Receipt, CircleCheck, Download, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnBilling } from "@/lib/dashboard.functions";
import type { InvoiceLine } from "@/lib/invoice-pdf";

export const Route = createFileRoute("/app/facturation")({
  head: () => ({
    meta: [{ title: "Facturation — MonInvit.com" }, { name: "robots", content: "noindex" }],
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
    return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  } catch {
    return iso;
  }
}

function formatXOF(amount: number): string {
  return amount.toLocaleString("fr-FR").replace(/ | /g, " ") + " F";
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
      if (!uid) { setRows([]); return; }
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
          const p1 = (w.partner1_name as string) || "…";
          const p2 = (w.partner2_name as string) || "…";
          const label = `${p1} & ${p2}`;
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
    return () => { cancelled = true; };
  }, []);

  const total = rows?.reduce((s, r) => s + r.amount, 0) ?? 0;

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
        <h1 className="font-titre text-[24px] font-semibold">Facturation</h1>
        <p className="mt-1 text-[13px] text-encre-500">Vos paiements et factures.</p>

        {/* Total card */}
        <section className="mt-5 rounded-carte bg-white p-5 ring-1 ring-encre-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">Total dépensé</p>
          <p className="mt-1 font-titre text-[28px] font-semibold">{formatXOF(total)}</p>
          <p className="mt-0.5 text-[12px] text-encre-400">
            {rows ? `${rows.length} événement${rows.length > 1 ? "s" : ""}` : "…"}
          </p>
        </section>

        {/* Loading */}
        {rows === null && (
          <div className="mt-6 space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-carte bg-encre-100" />
            ))}
          </div>
        )}

        {/* Empty */}
        {rows !== null && rows.length === 0 && (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-carte bg-white px-6 py-12 text-center ring-1 ring-encre-100">
            <div className="grid size-14 place-items-center rounded-full bg-encre-50">
              <Receipt className="size-6 text-encre-400" strokeWidth={1.75} />
            </div>
            <p className="font-titre text-[18px] font-semibold">Aucun paiement</p>
            <p className="max-w-xs text-[13px] text-encre-500">
              Vos factures apparaîtront ici après la publication d'un événement.
            </p>
          </div>
        )}

        {/* Payment list */}
        {rows !== null && rows.length > 0 && (
          <div className="mt-6">
            <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-wider text-encre-400">Historique</p>
            <ul className="space-y-3">
              {rows.map((r) => {
                const invoiceNumber = `INV-${(r.publishedAt || "").slice(0, 10).replace(/-/g, "")}-${r.id.slice(0, 6).toUpperCase()}`;
                const handleDownload = async () => {
                  const { downloadInvoicePdf } = await import("@/lib/invoice-pdf");
                  const safeName = r.label.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                  void downloadInvoicePdf(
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
                };

                return (
                  <li key={r.id} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-green-50">
                        <CircleCheck className="size-5 text-green-600" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold">{r.label}</p>
                        <p className="text-[12px] text-encre-500">
                          {formatDateLong(r.publishedAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <p className="text-[14px] font-bold tabular-nums">{formatXOF(r.amount)}</p>
                        {r.tier && (
                          <span className={`flex items-center gap-1 rounded-pilule px-2 py-0.5 text-[10px] font-bold ${r.tier === "premium" ? "bg-champagne-500/10 text-champagne-700" : "bg-encre-100 text-encre-500"}`}>
                            {r.tier === "premium" && <Crown className="size-3" />}
                            {r.tier === "premium" ? "Premium" : "Standard"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-encre-100 pt-3">
                      <p className="truncate font-mono text-[10px] text-encre-400">{invoiceNumber}</p>
                      <button
                        type="button"
                        onClick={() => void handleDownload()}
                        className="flex shrink-0 items-center gap-1.5 rounded-bouton border border-encre-200 bg-white px-3 py-2 text-[12px] font-bold transition hover:bg-encre-50"
                      >
                        <Download size={14} strokeWidth={1.75} />
                        Facture PDF
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <p className="mt-8 text-center text-[12px] text-encre-400">
          Pour une facture au nom de votre société, contactez le support.
        </p>
      </main>
    </div>
  );
}

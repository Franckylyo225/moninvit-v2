import { IconBadge, PageHeader, StatusPill } from "@/components/dashboard/premium";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Receipt, CircleCheck, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOwnBilling } from "@/lib/dashboard.functions";
import { useWedding } from "@/lib/wedding-store";
import type { InvoiceLine } from "@/lib/invoice-pdf";

export const Route = createFileRoute("/dashboard/billing")({
  head: () => ({ meta: [{ title: "Paiement & facture — MonInvit.com" }] }),
  component: BillingPage,
});

const UNIT_PRICE_XOF = 24900;
const GUESTBOOK_PRICE_XOF = 1990;

interface PaymentRow {
  id: string;
  partner1Name: string;
  partner2Name: string;
  publishedAt: string;
  slug: string | null;
  hasGuestbook: boolean;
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
  return amount.toLocaleString("fr-FR").replace(/\u202f|\u00a0/g, " ") + " F CFA";
}

function BillingPage() {
  const { account, loading: accountLoading } = useWedding();
  const [rows, setRows] = useState<PaymentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (accountLoading || !account.isAuthenticated) return;
    let cancelled = false;
    (async () => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (cancelled) return;
      if (!uid) {
        setRows([]);
        return;
      }

      // Servi par Neon : mariages publiés et paiements aboutis de l'utilisateur,
      // bornés côté serveur par son jeton.
      let billing;
      try {
        billing = await getOwnBilling();
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Lecture impossible.");
        setRows([]);
        return;
      }
      if (cancelled) return;

      const payments = billing.payments;

      setRows(
        billing.events.map((w) => {
          const id = w.id as string;
          const label = `${(w.partner1_name as string) || "…"} & ${(w.partner2_name as string) || "…"}`;
          const own = payments.filter((p) => p.event_id === id);
          const paid = own.reduce((s, p) => s + Number(p.amount_fcfa ?? 0), 0);
          const addonPaid =
            (w.has_guestbook as boolean) === true ||
            own.some(
              (p) =>
                p.payment_type === "addon_guestbook" ||
                (p.metadata as { include_guestbook?: boolean } | null)?.include_guestbook === true,
            );

          const lines: InvoiceLine[] = [
            {
              description: `Publication de l'invitation « ${label} » sur MonInvit.com`,
              amountXof: UNIT_PRICE_XOF,
            },
          ];
          if (addonPaid) {
            lines.push({
              description: "Option Livre d'or (add-on)",
              amountXof: GUESTBOOK_PRICE_XOF,
            });
          }
          const gross = lines.reduce((s, l) => s + l.amountXof, 0);
          const amount = paid > 0 ? paid : gross;
          if (paid > 0 && paid !== gross) {
            lines.push({ description: "Remise appliquée", amountXof: paid - gross });
          }

          return {
            id,
            partner1Name: (w.partner1_name as string) ?? "",
            partner2Name: (w.partner2_name as string) ?? "",
            publishedAt: (w.published_at as string) ?? "",
            slug: (w.slug as string | null) ?? null,
            hasGuestbook: addonPaid,
            amount,
            lines,
          };
        }),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [accountLoading, account.isAuthenticated]);

  if (accountLoading || rows === null) {
    return (
      <div className="space-y-6 pt-2">
        <PageHeader title="Paiement & facture" />
        <Skeleton className="h-28 w-full rounded-carte" />
        <Skeleton className="h-24 w-full rounded-carte" />
      </div>
    );
  }

  const total = rows.reduce((s, r) => s + r.amount, 0);

  return (
    <div className="space-y-6 pt-2">
      <PageHeader title="Paiement & facture" subtitle="Vos publications et vos factures." />

      <section className="rounded-carte border border-encre-100 bg-gradient-to-b from-rose-poudre/50 to-white p-5">
        <p className="text-[12px] font-medium text-encre-500">Total dépensé</p>
        <p className="font-titre mt-1 text-[30px] font-bold leading-tight tracking-tight">
          {formatXOF(total)}
        </p>
        <p className="mt-1 text-[12px] text-encre-500">
          {rows.length} publication{rows.length > 1 ? "s" : ""}
        </p>
      </section>

      {error ? <p className="text-[12px] text-red-600">Erreur : {error}</p> : null}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-carte border border-encre-100 bg-white px-6 py-12 text-center">
          <IconBadge className="size-14">
            <Receipt className="size-6" strokeWidth={1.75} />
          </IconBadge>
          <div>
            <p className="font-titre text-lg font-bold">Aucun paiement pour le moment</p>
            <p className="mx-auto mt-1 max-w-xs text-[13px] text-encre-500">
              Vos factures apparaîtront ici après la publication d'un événement.
            </p>
          </div>
        </div>
      ) : (
        <section>
          <h2 className="mb-3 text-[15px] font-semibold">Historique</h2>
          <ul className="space-y-3">
            {rows.map((r) => {
              const label =
                r.partner1Name || r.partner2Name
                  ? `${r.partner1Name || "…"} & ${r.partner2Name || "…"}`
                  : "Publication";
              const invoiceNumber = `INV-${(r.publishedAt || "").slice(0, 10).replace(/-/g, "")}-${r.id.slice(0, 6).toUpperCase()}`;
              const safeName = (r.partner1Name || r.partner2Name || "moninvit")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "");
              const handleDownload = async () => {
                const { downloadInvoicePdf } = await import("@/lib/invoice-pdf");
                void downloadInvoicePdf(
                  {
                    invoiceNumber,
                    issuedAt: r.publishedAt,
                    paidAt: r.publishedAt,
                    customerName: label,
                    customerEmail: account.email ?? null,
                    description: `Publication de l'invitation « ${label} » sur MonInvit.com`,
                    amountXof: r.amount,
                    lines: r.lines,
                    slug: r.slug,
                  },
                  `facture-moninvit-${safeName}-${invoiceNumber}.pdf`,
                );
              };
              return (
                <li key={r.id}>
                  <div className="rounded-carte border border-encre-100 bg-white p-4">
                    <div className="flex items-center gap-3">
                      <IconBadge>
                        <CircleCheck className="size-[18px]" strokeWidth={1.75} />
                      </IconBadge>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold">{label}</p>
                        <p className="truncate text-[12px] text-encre-500">
                          Publication{r.hasGuestbook ? " + Livre d'or" : ""} ·{" "}
                          {formatDateLong(r.publishedAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <p className="text-[14px] font-semibold tabular-nums">
                          {formatXOF(r.amount)}
                        </p>
                        <StatusPill ready readyLabel="Payé" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-encre-100/60 pt-3">
                      <p className="truncate font-mono text-[11px] text-encre-500">
                        {invoiceNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() => void handleDownload()}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-bouton border border-encre-100 bg-white px-3 py-2 text-[12px] font-medium transition hover:bg-encre-50"
                      >
                        <Download size={14} strokeWidth={1.75} />
                        Facture PDF
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <p className="text-center text-[12px] text-encre-500">
        Pour toute question de facturation, contactez le support.
      </p>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { listPayments } from "@/lib/admin.functions";
import { DataTable, type Column } from "@/components/admin/DataTable";

export const Route = createFileRoute("/admin/payments")({
  component: AdminPayments,
});

type Row = Awaited<ReturnType<typeof listPayments>>[number];

function formatF(n: number) {
  return n.toLocaleString("fr-FR") + " F";
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "En attente", className: "bg-champagne-500/10 text-champagne-700" },
  success: { label: "Payé", className: "bg-green-100 text-green-700" },
  failed: { label: "Échoué", className: "bg-framboise-500/10 text-framboise-500" },
  abandoned: { label: "Annulé", className: "bg-encre-100 text-encre-400" },
};

function statusMeta(s: string) {
  return STATUS_META[s] ?? { label: s, className: "bg-encre-100 text-encre-400" };
}

const TYPE_LABEL: Record<string, string> = {
  publication: "Publication",
  addon_guestbook: "Livre d'or",
};

type PeriodKey = "all" | "week" | "month" | "year";

const DAY_MS = 24 * 3600 * 1000;

const FILTERS = [
  { key: "all", label: "Tous" },
  { key: "success", label: "Payés" },
  { key: "pending", label: "En attente" },
  { key: "failed", label: "Échoués" },
  { key: "abandoned", label: "Annulés" },
] as const;

function AdminPayments() {
  const fetchPayments = useServerFn(listPayments);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [period, setPeriod] = useState<PeriodKey>("all");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "payments"],
    queryFn: () => fetchPayments(),
  });

  const periodData = useMemo(() => {
    if (!data) return data;
    if (period === "all") return data;
    const now = Date.now();
    const days = period === "week" ? 7 : period === "month" ? 30 : 365;
    const from = now - days * DAY_MS;
    return data.filter((p) => p.created_at && new Date(p.created_at).getTime() >= from);
  }, [data, period]);

  const totals = useMemo(() => {
    const base = { total: 0, count: 0, pending: 0, failed: 0 };
    if (!periodData) return base;
    for (const p of periodData) {
      if (p.status === "success") { base.total += p.amount_xof; base.count += 1; }
      else if (p.status === "pending") base.pending += 1;
      else base.failed += 1;
    }
    return base;
  }, [periodData]);

  const rows = useMemo(() => {
    if (!periodData) return periodData;
    if (filter === "all") return periodData;
    return periodData.filter((p) => p.status === filter);
  }, [periodData, filter]);

  const columns: Column<Row>[] = [
    {
      key: "date",
      label: "Date",
      sortValue: (p) => p.created_at ?? "",
      csvValue: (p) => p.created_at ?? "",
      render: (p) => (
        <span className="text-[12px] text-encre-500">
          {p.created_at ? new Date(p.created_at).toLocaleString("fr-FR") : "—"}
        </span>
      ),
    },
    {
      key: "reference",
      label: "Réf. Paystack",
      sortValue: (p) => p.reference,
      csvValue: (p) => p.reference,
      render: (p) => <span className="font-mono text-[11px] text-encre-600">{p.reference}</span>,
    },
    {
      key: "couple",
      label: "Événement",
      sortValue: (p) => p.couple,
      render: (p) => <span className="font-bold">{p.couple}</span>,
    },
    {
      key: "type",
      label: "Type",
      sortValue: (p) => p.payment_type,
      csvValue: (p) => p.payment_type,
      render: (p) => <span className="text-[12px]">{TYPE_LABEL[p.payment_type] ?? p.payment_type}</span>,
    },
    {
      key: "method",
      label: "Méthode",
      sortValue: (p) => p.method ?? "",
      render: (p) => (
        <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] font-bold text-encre-600">
          {p.method ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "État",
      sortValue: (p) => p.status,
      csvValue: (p) => statusMeta(p.status).label,
      render: (p) => {
        const m = statusMeta(p.status);
        return (
          <span className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${m.className}`}>
            {m.label}
          </span>
        );
      },
    },
    {
      key: "amount",
      label: "Montant",
      align: "right",
      sortValue: (p) => p.amount_xof,
      csvValue: (p) => p.amount_xof,
      render: (p) => <span className="font-bold tabular-nums">{formatF(p.amount_xof)}</span>,
    },
  ];

  return (
    <div className="space-y-4 text-encre-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titre text-[24px] font-semibold">Paiements</h1>
          <p className="mt-1 text-[13px] text-encre-500">
            Historique complet des transactions Paystack
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50">
          <RefreshCw size={14} /> Réconciliation Paystack
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Revenu encaissé", value: formatF(totals.total), color: "text-green-700" },
          { label: "Payés", value: String(totals.count), color: "text-encre-900" },
          { label: "En attente", value: String(totals.pending), color: "text-champagne-700" },
          { label: "Échoués / annulés", value: String(totals.failed), color: "text-framboise-500" },
        ].map((s) => (
          <div key={s.label} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
            <div className="text-[11px] font-bold uppercase tracking-wider text-encre-400">{s.label}</div>
            <div className={`text-[22px] font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Period + Status filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex overflow-hidden rounded-bouton border border-encre-200 bg-white text-[12px] font-bold">
          {(["all", "week", "month", "year"] as PeriodKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              className={"px-3 py-1.5 transition " + (period === k ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50")}
            >
              {k === "all" ? "Tout" : k === "week" ? "7 j" : k === "month" ? "30 j" : "1 an"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-pilule px-3 py-1.5 text-[12px] font-bold transition ${
                filter === f.key
                  ? "bg-encre-900 text-white"
                  : "bg-white text-encre-500 ring-1 ring-encre-200 hover:bg-encre-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={rows}
        columns={columns}
        isLoading={isLoading}
        searchable={(p) =>
          `${p.reference} ${p.couple} ${p.owner_email ?? ""} ${p.slug ?? ""} ${p.status} ${p.method ?? ""}`
        }
        rowKey={(p) => p.id}
        filename="paiements.csv"
      />
    </div>
  );
}

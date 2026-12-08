import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  Banknote,
  Globe,
  LifeBuoy,
  ShoppingCart,
  Star,
} from "lucide-react";
import { getPlatformStats } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function formatF(n: number) {
  return n.toLocaleString("fr-FR") + " F";
}

function TrendBadge({ value }: { value: number }) {
  if (value === 0) return <span className="text-[11px] text-encre-400">—</span>;
  const positive = value > 0;
  return (
    <span
      className={
        "inline-flex items-center gap-0.5 rounded-pilule px-1.5 py-0.5 text-[10px] font-bold " +
        (positive ? "bg-green-100 text-green-700" : "bg-framboise-500/10 text-framboise-500")
      }
    >
      {positive ? "+" : ""}
      {value}%
    </span>
  );
}

const FAMILY_COLORS: Record<string, string> = {
  mariage: "#E82050",
  anniversaire: "#C6A15B",
  baptême: "#6366F1",
  entreprise: "#0EA5E9",
  inauguration: "#F97316",
  hommage: "#8B5CF6",
  autres: "#94A3B8",
};

const EXAMPLE_CA = [
  { family: "mariage", standard: 1_287_000, premium: 893_000 },
  { family: "anniversaire", standard: 312_000, premium: 138_000 },
  { family: "baptême", standard: 195_000, premium: 69_000 },
  { family: "entreprise", standard: 468_000, premium: 345_000 },
  { family: "inauguration", standard: 78_000, premium: 27_600 },
  { family: "hommage", standard: 39_000, premium: 13_800 },
  { family: "autres", standard: 117_000, premium: 55_200 },
];

const EXAMPLE_PUBS = [
  { id: "1", title: "Aya & Konan", family: "mariage", tier: "premium", date: "19 nov. 2026" },
  { id: "2", title: "Mariam & Yao", family: "mariage", tier: "standard", date: "18 nov. 2026" },
  { id: "3", title: "Anniversaire de Noël", family: "anniversaire", tier: "standard", date: "18 nov. 2026" },
  { id: "4", title: "Atlantis Partners", family: "entreprise", tier: "premium", date: "17 nov. 2026" },
  { id: "5", title: "Baptême de Grâce", family: "baptême", tier: "standard", date: "17 nov. 2026" },
];

const EXAMPLE_TICKETS = [
  { id: "1", subject: "Page qui ne charge pas", status: "ouvert", date: "19 nov." },
  { id: "2", subject: "Paiement Wave en attente", status: "en cours", date: "18 nov." },
  { id: "3", subject: "Changer mon lien", status: "résolu", date: "17 nov." },
];

function AdminDashboard() {
  const fetchStats = useServerFn(getPlatformStats);
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  const DAY_MS = 24 * 3600 * 1000;
  const range = useMemo(() => {
    const now = Date.now();
    const days = period === "week" ? 7 : period === "month" ? 30 : 365;
    return { from: new Date(now - days * DAY_MS).toISOString(), to: new Date(now).toISOString() };
  }, [period]);

  const { data, isFetching } = useQuery({
    queryKey: ["admin", "stats", range.from, range.to],
    queryFn: () => fetchStats({ data: range }),
    retry: false,
    placeholderData: keepPreviousData,
  });

  const tiles = data
    ? [
        { label: "Publications aujourd'hui", value: String(data.published), trend: data.trends.published, Icon: Globe, color: "bg-green-100 text-green-700" },
        { label: "Encaissé 30 j", value: formatF(data.revenueXof), trend: data.trends.revenue, Icon: Banknote, color: "bg-champagne-500/10 text-champagne-700" },
        { label: "Part Premium", value: "—", trend: 0, Icon: Star, color: "bg-framboise-500/10 text-framboise-500" },
        { label: "Panier moyen", value: data.published > 0 ? formatF(Math.round(data.revenueXof / data.published)) : "—", trend: 0, Icon: ShoppingCart, color: "bg-encre-100 text-encre-600" },
      ]
    : [
        { label: "Publications aujourd'hui", value: "12", trend: 15, Icon: Globe, color: "bg-green-100 text-green-700" },
        { label: "Encaissé 30 j", value: formatF(2_496_000), trend: 23, Icon: Banknote, color: "bg-champagne-500/10 text-champagne-700" },
        { label: "Part Premium", value: "38 %", trend: 5, Icon: Star, color: "bg-framboise-500/10 text-framboise-500" },
        { label: "Panier moyen", value: formatF(10_400), trend: -2, Icon: ShoppingCart, color: "bg-encre-100 text-encre-600" },
      ];

  const maxCa = Math.max(...EXAMPLE_CA.map((f) => f.standard + f.premium), 1);

  return (
    <div className="space-y-6 text-encre-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titre text-[24px] font-semibold">Tableau de bord</h1>
          <p className="mt-1 text-[13px] text-encre-500">
            Vue d'ensemble de la plateforme.
            {isFetching && (
              <span className="ml-2 inline-block size-3 animate-spin rounded-full border-2 border-framboise-500/30 border-t-framboise-500" />
            )}
          </p>
        </div>
        <div className="flex overflow-hidden rounded-bouton border border-encre-200 bg-white text-[12px] font-bold">
          {(["week", "month", "year"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              className={
                "px-4 py-2 transition " +
                (period === k ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50")
              }
            >
              {k === "week" ? "7 j" : k === "month" ? "30 j" : "1 an"}
            </button>
          ))}
        </div>
      </div>

      {/* Stat tiles */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
            <div className="mb-3 flex items-start justify-between">
              <div className={`grid size-10 place-items-center rounded-[12px] ${t.color}`}>
                <t.Icon size={18} strokeWidth={1.75} />
              </div>
              <TrendBadge value={t.trend} />
            </div>
            <div className="text-[22px] font-bold leading-tight">{t.value}</div>
            <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-encre-400">
              {t.label}
            </div>
          </div>
        ))}
      </section>

      {/* CA by family + Support */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-carte bg-white ring-1 ring-encre-100 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-encre-100 px-5 py-4">
            <div>
              <h2 className="font-titre text-[18px] font-semibold">CA par famille</h2>
              <p className="text-[12px] text-encre-500">Standard vs Premium — Données d'exemple</p>
            </div>
          </div>
          <div className="space-y-3 px-5 py-4">
            {EXAMPLE_CA.map((f) => {
              const total = f.standard + f.premium;
              const pctStd = (f.standard / maxCa) * 100;
              const pctPrem = (f.premium / maxCa) * 100;
              return (
                <div key={f.family} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-bold capitalize">{f.family}</span>
                    <span className="tabular-nums text-encre-500">{formatF(total)}</span>
                  </div>
                  <div className="flex h-5 gap-0.5 overflow-hidden rounded-champ bg-encre-50">
                    <div
                      className="rounded-l-champ transition-all"
                      style={{ width: `${pctStd}%`, backgroundColor: FAMILY_COLORS[f.family] ?? "#94A3B8", opacity: 0.5 }}
                    />
                    <div
                      className="rounded-r-champ transition-all"
                      style={{ width: `${pctPrem}%`, backgroundColor: FAMILY_COLORS[f.family] ?? "#94A3B8" }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="flex items-center gap-4 pt-2 text-[11px] text-encre-500">
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm bg-framboise-500/50" /> Standard
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-3 rounded-sm bg-framboise-500" /> Premium
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-carte bg-white ring-1 ring-encre-100">
          <div className="flex items-center gap-2 border-b border-encre-100 px-5 py-4">
            <LifeBuoy size={16} className="text-encre-500" />
            <h2 className="font-titre text-[18px] font-semibold">Support</h2>
          </div>
          <ul className="divide-y divide-encre-100/60">
            {EXAMPLE_TICKETS.map((t) => (
              <li key={t.id} className="flex items-center justify-between px-5 py-3 text-[13px]">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{t.subject}</p>
                  <p className="text-[11px] text-encre-400">{t.date}</p>
                </div>
                <span
                  className={`shrink-0 rounded-pilule px-2 py-0.5 text-[10px] font-bold ${
                    t.status === "ouvert"
                      ? "bg-framboise-500/10 text-framboise-500"
                      : t.status === "en cours"
                        ? "bg-champagne-500/10 text-champagne-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {t.status}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-encre-100 px-5 py-3 text-center text-[11px] italic text-encre-400">
            Données d'exemple
          </p>
        </div>
      </section>

      {/* Recent publications */}
      <section className="rounded-carte bg-white ring-1 ring-encre-100">
        <div className="flex items-center justify-between border-b border-encre-100 px-5 py-4">
          <h2 className="font-titre text-[18px] font-semibold">Publications récentes</h2>
          <span className="text-[11px] italic text-encre-400">Données d'exemple</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
              <tr>
                <th className="px-5 py-3 font-bold">Événement</th>
                <th className="px-5 py-3 font-bold">Famille</th>
                <th className="px-5 py-3 font-bold">Offre</th>
                <th className="px-5 py-3 font-bold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-encre-100/60">
              {EXAMPLE_PUBS.map((p) => (
                <tr key={p.id} className="transition hover:bg-encre-50/50">
                  <td className="px-5 py-3 font-bold">{p.title}</td>
                  <td className="px-5 py-3 capitalize">{p.family}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${p.tier === "premium" ? "bg-champagne-500/10 text-champagne-700" : "bg-encre-100 text-encre-600"}`}>
                      {p.tier === "premium" ? "Premium" : "Standard"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-encre-400">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Real data */}
      {data && (
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-carte bg-white ring-1 ring-encre-100">
            <h2 className="border-b border-encre-100 px-5 py-4 font-titre text-[18px] font-semibold">
              Derniers événements
            </h2>
            <ul className="divide-y divide-encre-100/60">
              {data.recentWeddings.map((w) => (
                <li key={w.id} className="flex items-center gap-3 px-5 py-3 text-[13px] transition hover:bg-encre-50/50">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-framboise-500/10 font-titre text-[12px] font-semibold text-framboise-500">
                    {(w.partner1_name?.[0] ?? "?").toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{w.partner1_name} & {w.partner2_name}</p>
                    <p className="text-[11px] text-encre-400">
                      {new Date(w.created_at).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-pilule px-2 py-0.5 text-[10px] font-bold ${w.is_published ? "bg-green-100 text-green-700" : "bg-encre-100 text-encre-500"}`}>
                    {w.is_published ? "Publié" : "Brouillon"}
                  </span>
                </li>
              ))}
              {data.recentWeddings.length === 0 && (
                <li className="px-5 py-4 text-[13px] text-encre-400">Aucun événement.</li>
              )}
            </ul>
          </div>

          <div className="rounded-carte bg-white ring-1 ring-encre-100">
            <h2 className="border-b border-encre-100 px-5 py-4 font-titre text-[18px] font-semibold">
              Derniers inscrits
            </h2>
            <ul className="divide-y divide-encre-100/60">
              {data.recentUsers.map((u) => (
                <li key={u.id} className="flex items-center gap-3 px-5 py-3 text-[13px] transition hover:bg-encre-50/50">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-encre-100 text-[12px] font-bold text-encre-600">
                    {(u.user_first_name?.[0] ?? u.email?.[0] ?? "?").toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{u.user_first_name ?? u.email ?? "Utilisateur"}</p>
                    <p className="truncate text-[11px] text-encre-400">{u.email}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-encre-400">
                    {new Date(u.created_at).toLocaleDateString("fr-FR")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}

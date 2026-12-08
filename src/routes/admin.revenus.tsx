import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TrendingUp, Banknote, Star, CalendarHeart } from "lucide-react";

export const Route = createFileRoute("/admin/revenus")({
  component: AdminRevenus,
});

function formatF(n: number) {
  return n.toLocaleString("fr-FR") + " F";
}

const EXAMPLE_WEEKLY = [
  { week: "S44", standard: 234_000, premium: 178_000 },
  { week: "S45", standard: 312_000, premium: 223_000 },
  { week: "S46", standard: 195_000, premium: 149_000 },
  { week: "S47", standard: 468_000, premium: 312_000 },
  { week: "S48", standard: 390_000, premium: 268_000 },
  { week: "S49", standard: 273_000, premium: 194_000 },
  { week: "S50", standard: 351_000, premium: 253_000 },
  { week: "S51", standard: 429_000, premium: 297_000 },
];

const EXAMPLE_FAMILIES = [
  { family: "Mariage", grid: "A", events: 87, encaisse: 1_287_000, panierMoyen: 14_793, partPremium: 42 },
  { family: "Entreprise", grid: "A", events: 34, encaisse: 468_000, panierMoyen: 13_765, partPremium: 38 },
  { family: "Anniversaire", grid: "B", events: 65, encaisse: 312_000, panierMoyen: 4_800, partPremium: 28 },
  { family: "Baptême", grid: "B", events: 41, encaisse: 195_000, panierMoyen: 4_756, partPremium: 22 },
  { family: "Inauguration", grid: "B", events: 18, encaisse: 78_000, panierMoyen: 4_333, partPremium: 17 },
  { family: "Hommage", grid: "B", events: 9, encaisse: 39_000, panierMoyen: 4_333, partPremium: 15 },
  { family: "Autres", grid: "B", events: 26, encaisse: 117_000, panierMoyen: 4_500, partPremium: 20 },
];

const totalEncaisse = EXAMPLE_FAMILIES.reduce((s, f) => s + f.encaisse, 0);
const totalEvents = EXAMPLE_FAMILIES.reduce((s, f) => s + f.events, 0);
const avgPanier = totalEvents > 0 ? Math.round(totalEncaisse / totalEvents) : 0;
const avgPremium = Math.round(EXAMPLE_FAMILIES.reduce((s, f) => s + f.partPremium * f.events, 0) / totalEvents);

function AdminRevenus() {
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("quarter");

  const maxWeek = Math.max(...EXAMPLE_WEEKLY.map((w) => w.standard + w.premium), 1);

  return (
    <div className="space-y-6 text-encre-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-titre text-[24px] font-semibold">Revenus V2</h1>
          <p className="mt-1 text-[13px] text-encre-500">Analyse des revenus par grille, famille et niveau — Données d'exemple</p>
        </div>
        <div className="flex overflow-hidden rounded-bouton border border-encre-200 bg-white text-[12px] font-bold">
          {(["month", "quarter", "year"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              className={"px-4 py-2 transition " + (period === k ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50")}
            >
              {k === "month" ? "Mois" : k === "quarter" ? "Trimestre" : "Année"}
            </button>
          ))}
        </div>
      </div>

      {/* Top stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "CA total", value: formatF(totalEncaisse), Icon: Banknote, color: "bg-green-100 text-green-700" },
          { label: "Événements payés", value: String(totalEvents), Icon: CalendarHeart, color: "bg-framboise-500/10 text-framboise-500" },
          { label: "Panier moyen", value: formatF(avgPanier), Icon: TrendingUp, color: "bg-champagne-500/10 text-champagne-700" },
          { label: "Part Premium", value: `${avgPremium} %`, Icon: Star, color: "bg-encre-100 text-encre-600" },
        ].map((t) => (
          <div key={t.label} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
            <div className="mb-3">
              <div className={`inline-grid size-10 place-items-center rounded-[12px] ${t.color}`}>
                <t.Icon size={18} strokeWidth={1.75} />
              </div>
            </div>
            <div className="text-[22px] font-bold leading-tight">{t.value}</div>
            <div className="mt-0.5 text-[11px] font-bold uppercase tracking-wider text-encre-400">{t.label}</div>
          </div>
        ))}
      </section>

      {/* Weekly stacked bar chart */}
      <section className="rounded-carte bg-white ring-1 ring-encre-100">
        <div className="flex items-center justify-between border-b border-encre-100 px-5 py-4">
          <div>
            <h2 className="font-titre text-[18px] font-semibold">CA hebdomadaire</h2>
            <p className="text-[12px] text-encre-500">Standard vs Premium — 8 dernières semaines</p>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-encre-500">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-framboise-500/40" /> Standard
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-framboise-500" /> Premium
            </span>
          </div>
        </div>
        <div className="flex h-48 items-end gap-2 px-5 pb-2 pt-6">
          {EXAMPLE_WEEKLY.map((w) => {
            const total = w.standard + w.premium;
            const hStd = (w.standard / maxWeek) * 100;
            const hPrem = (w.premium / maxWeek) * 100;
            return (
              <div key={w.week} className="group relative flex flex-1 flex-col items-stretch justify-end">
                <div className="flex flex-col overflow-hidden rounded-t-champ">
                  <div className="bg-framboise-500 transition group-hover:bg-framboise-600" style={{ height: `${hPrem * 1.8}px` }} />
                  <div className="bg-framboise-500/40 transition group-hover:bg-framboise-500/60" style={{ height: `${hStd * 1.8}px` }} />
                </div>
                <span className="mt-1 text-center text-[10px] text-encre-400">{w.week}</span>
                <span className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-champ bg-encre-900 px-2 py-1 text-[10px] text-white opacity-0 shadow-lg group-hover:opacity-100">
                  {formatF(total)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Family breakdown table */}
      <section className="rounded-carte bg-white ring-1 ring-encre-100">
        <div className="border-b border-encre-100 px-5 py-4">
          <h2 className="font-titre text-[18px] font-semibold">Détail par famille</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
              <tr>
                <th className="px-5 py-3 font-bold">Famille</th>
                <th className="px-5 py-3 font-bold">Grille</th>
                <th className="px-5 py-3 text-right font-bold">Événements</th>
                <th className="px-5 py-3 text-right font-bold">Encaissé</th>
                <th className="px-5 py-3 text-right font-bold">Panier moyen</th>
                <th className="px-5 py-3 text-right font-bold">Part Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-encre-100/60">
              {EXAMPLE_FAMILIES.map((f) => (
                <tr key={f.family} className="transition hover:bg-encre-50/50">
                  <td className="px-5 py-3 font-bold">{f.family}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[11px] font-bold text-encre-600">
                      {f.grid}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums">{f.events}</td>
                  <td className="px-5 py-3 text-right tabular-nums font-bold">{formatF(f.encaisse)}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatF(f.panierMoyen)}</td>
                  <td className="px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-encre-100">
                        <div className="h-full rounded-full bg-champagne-500" style={{ width: `${f.partPremium}%` }} />
                      </div>
                      <span className="tabular-nums text-encre-500">{f.partPremium} %</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-encre-200 bg-encre-50/50 font-bold">
              <tr>
                <td className="px-5 py-3">Total</td>
                <td className="px-5 py-3" />
                <td className="px-5 py-3 text-right tabular-nums">{totalEvents}</td>
                <td className="px-5 py-3 text-right tabular-nums">{formatF(totalEncaisse)}</td>
                <td className="px-5 py-3 text-right tabular-nums">{formatF(avgPanier)}</td>
                <td className="px-5 py-3 text-right tabular-nums">{avgPremium} %</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="border-t border-encre-100 px-5 py-3 text-center text-[11px] italic text-encre-400">
          Données d'exemple
        </p>
      </section>
    </div>
  );
}

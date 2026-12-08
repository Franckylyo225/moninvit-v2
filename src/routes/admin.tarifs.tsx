import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Tag, Plus, History, Eye } from "lucide-react";

export const Route = createFileRoute("/admin/tarifs")({
  component: AdminTarifs,
});

type Grid = { id: string; name: string; standard: number; premium: number };
type FamilyMap = { family: string; grid: string };
type Promo = { id: string; code: string; type: "percent" | "amount"; value: number; expiresAt: string; usedCount: number; maxUses: number | null };
type HistoryEntry = { id: string; date: string; author: string; description: string };

const EXAMPLE_GRIDS: Grid[] = [
  { id: "a", name: "Grille A — Mariage et entreprise", standard: 9_900, premium: 14_900 },
  { id: "b", name: "Grille B — Autres événements", standard: 3_900, premium: 6_900 },
];

const EXAMPLE_FAMILY_MAP: FamilyMap[] = [
  { family: "Mariage", grid: "Grille A" },
  { family: "Entreprise", grid: "Grille A" },
  { family: "Anniversaire", grid: "Grille B" },
  { family: "Baptême", grid: "Grille B" },
  { family: "Inauguration", grid: "Grille B" },
  { family: "Hommage", grid: "Grille B" },
  { family: "Autres célébrations", grid: "Grille B" },
];

const EXAMPLE_PROMOS: Promo[] = [
  { id: "1", code: "LAUNCH25", type: "percent", value: 25, expiresAt: "2026-12-31", usedCount: 42, maxUses: 100 },
  { id: "2", code: "NOEL2026", type: "amount", value: 2_000, expiresAt: "2026-12-25", usedCount: 7, maxUses: 50 },
  { id: "3", code: "AMIS500", type: "amount", value: 500, expiresAt: "2027-03-01", usedCount: 0, maxUses: null },
];

const EXAMPLE_HISTORY: HistoryEntry[] = [
  { id: "1", date: "15 nov. 2026", author: "Admin", description: "Grille A : Standard passé de 7 900 F à 9 900 F" },
  { id: "2", date: "10 oct. 2026", author: "Admin", description: "Promo LAUNCH25 créée (25 %, 100 utilisations max)" },
  { id: "3", date: "1 sept. 2026", author: "Admin", description: "Grille B créée : 3 900 F / 6 900 F" },
];

function formatF(n: number) {
  return n.toLocaleString("fr-FR") + " F";
}

function AdminTarifs() {
  const [tab, setTab] = useState<"grids" | "promos" | "history">("grids");
  const [promoPreview, setPromoPreview] = useState<Promo | null>(null);

  return (
    <div className="space-y-6 text-encre-900">
      <div>
        <h1 className="font-titre text-[24px] font-semibold">Tarifs V2</h1>
        <p className="mt-1 text-[13px] text-encre-500">Grilles tarifaires, familles, promotions et historique — Données d'exemple</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-bouton bg-encre-100 p-1">
        {([
          { key: "grids" as const, label: "Grilles & familles", Icon: Tag },
          { key: "promos" as const, label: "Promotions", Icon: Plus },
          { key: "history" as const, label: "Historique", Icon: History },
        ]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-champ px-4 py-2 text-[13px] font-bold transition ${
              tab === t.key ? "bg-white text-encre-900 shadow-sm" : "text-encre-500 hover:text-encre-700"
            }`}
          >
            <t.Icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "grids" && (
        <div className="space-y-4">
          {/* Price grids */}
          <div className="grid gap-4 lg:grid-cols-2">
            {EXAMPLE_GRIDS.map((g) => (
              <div key={g.id} className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
                <h3 className="font-titre text-[16px] font-semibold">{g.name}</h3>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-champ bg-encre-50 p-3 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">Standard</p>
                    <p className="mt-1 text-[22px] font-bold">{formatF(g.standard)}</p>
                  </div>
                  <div className="rounded-champ bg-champagne-500/10 p-3 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-champagne-700">Premium</p>
                    <p className="mt-1 text-[22px] font-bold text-champagne-700">{formatF(g.premium)}</p>
                  </div>
                </div>
                <button className="mt-4 w-full rounded-bouton border border-encre-200 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50">
                  Modifier les montants
                </button>
              </div>
            ))}
          </div>

          {/* Family mapping table */}
          <div className="rounded-carte bg-white ring-1 ring-encre-100">
            <div className="border-b border-encre-100 px-5 py-4">
              <h3 className="font-titre text-[16px] font-semibold">Rattachement des familles</h3>
              <p className="text-[12px] text-encre-500">Quelle grille s'applique à chaque type d'événement</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
                  <tr>
                    <th className="px-5 py-3 font-bold">Famille</th>
                    <th className="px-5 py-3 font-bold">Grille tarifaire</th>
                    <th className="px-5 py-3 text-right font-bold">Standard</th>
                    <th className="px-5 py-3 text-right font-bold">Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-encre-100/60">
                  {EXAMPLE_FAMILY_MAP.map((fm) => {
                    const grid = EXAMPLE_GRIDS.find((g) => g.name.includes(fm.grid.replace("Grille ", "")));
                    return (
                      <tr key={fm.family} className="transition hover:bg-encre-50/50">
                        <td className="px-5 py-3 font-bold">{fm.family}</td>
                        <td className="px-5 py-3">
                          <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[11px] font-bold text-encre-600">
                            {fm.grid}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">{grid ? formatF(grid.standard) : "—"}</td>
                        <td className="px-5 py-3 text-right tabular-nums text-champagne-700">{grid ? formatF(grid.premium) : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "promos" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[13px] text-encre-500">{EXAMPLE_PROMOS.length} codes promotionnels</p>
            <button className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-framboise-600">
              <Plus size={14} /> Nouveau code
            </button>
          </div>

          <div className="rounded-carte bg-white ring-1 ring-encre-100">
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
                  <tr>
                    <th className="px-5 py-3 font-bold">Code</th>
                    <th className="px-5 py-3 font-bold">Réduction</th>
                    <th className="px-5 py-3 font-bold">Expire le</th>
                    <th className="px-5 py-3 text-right font-bold">Utilisations</th>
                    <th className="px-5 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-encre-100/60">
                  {EXAMPLE_PROMOS.map((p) => (
                    <tr key={p.id} className="transition hover:bg-encre-50/50">
                      <td className="px-5 py-3">
                        <span className="rounded-champ bg-encre-100 px-2 py-1 font-mono text-[12px] font-bold">{p.code}</span>
                      </td>
                      <td className="px-5 py-3">
                        {p.type === "percent" ? `${p.value} %` : formatF(p.value)}
                      </td>
                      <td className="px-5 py-3 text-encre-500">
                        {new Date(p.expiresAt).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums">
                        {p.usedCount}{p.maxUses ? ` / ${p.maxUses}` : ""}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => setPromoPreview(p)}
                          className="inline-flex items-center gap-1 rounded-champ border border-encre-200 px-2.5 py-1 text-[11px] font-bold transition hover:bg-encre-50"
                        >
                          <Eye size={12} /> Aperçu client
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Client preview modal */}
          {promoPreview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-encre-900/40 p-4" onClick={() => setPromoPreview(null)}>
              <div className="w-full max-w-sm rounded-feuille bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">Aperçu client</p>
                <h3 className="mt-2 font-titre text-[20px] font-semibold">Code promo appliqué</h3>
                <div className="mt-4 rounded-carte bg-green-50 p-4 text-center">
                  <p className="font-mono text-[18px] font-bold text-green-700">{promoPreview.code}</p>
                  <p className="mt-1 text-[14px] text-green-600">
                    {promoPreview.type === "percent" ? `−${promoPreview.value} %` : `−${formatF(promoPreview.value)}`} sur votre publication
                  </p>
                </div>
                <div className="mt-4 space-y-1 text-[13px] text-encre-500">
                  <p>Exemple : mariage Standard à {formatF(9_900)}</p>
                  <p className="font-bold text-encre-900">
                    Prix final :{" "}
                    {promoPreview.type === "percent"
                      ? formatF(Math.round(9_900 * (1 - promoPreview.value / 100)))
                      : formatF(Math.max(0, 9_900 - promoPreview.value))}
                  </p>
                </div>
                <button
                  onClick={() => setPromoPreview(null)}
                  className="mt-5 w-full rounded-bouton border border-encre-200 py-2.5 text-[13px] font-bold transition hover:bg-encre-50"
                >
                  Fermer
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "history" && (
        <div className="rounded-carte bg-white ring-1 ring-encre-100">
          <div className="border-b border-encre-100 px-5 py-4">
            <h3 className="font-titre text-[16px] font-semibold">Historique des modifications</h3>
          </div>
          <ul className="divide-y divide-encre-100/60">
            {EXAMPLE_HISTORY.map((h) => (
              <li key={h.id} className="flex items-start gap-4 px-5 py-4">
                <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-encre-100">
                  <History size={14} className="text-encre-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold">{h.description}</p>
                  <p className="mt-0.5 text-[11px] text-encre-400">{h.date} · {h.author}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="border-t border-encre-100 px-5 py-3 text-center text-[11px] italic text-encre-400">
            Données d'exemple
          </p>
        </div>
      )}
    </div>
  );
}

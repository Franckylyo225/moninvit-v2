import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Copy, Send } from "lucide-react";

export const Route = createFileRoute("/admin/campaigns/report")({
  component: CampaignReport,
});

const STATS = {
  openRate: 52,
  opensCount: 249,
  deliveredCount: 479,
  clickRate: 14.2,
  clicksCount: 68,
  pubs: 23,
  pubsRate: 4.8,
  revenue: 224_900,
  unsubs: 3,
  unsubRate: 0.6,
};

const FUNNEL = [
  { label: "Envoyés", count: 486, pct: 100 },
  { label: "Délivrés", count: 479, pct: 100 },
  { label: "Ouverts", count: 249, pct: 52 },
  { label: "Cliqués", count: 68, pct: 14 },
  { label: "Ont publié avec MONINVIT40", count: 23, pct: 5 },
];

const HOURLY_OPENS = [
  38, 52, 41, 28, 18, 14, 11, 9, 7, 6, 5, 4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1,
];

const LINKS_CLICKED = [
  { label: "Publier mon invitation (bouton)", count: 41 },
  { label: "Reprendre là où j'en étais", count: 19 },
  { label: "Logo MonInvit", count: 5 },
  { label: "Se désinscrire", count: 3 },
];

function formatF(n: number) {
  return n.toLocaleString("fr-FR") + " F";
}

function CampaignReport() {
  const maxOpen = Math.max(...HOURLY_OPENS);

  return (
    <div className="space-y-6 text-encre-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/emails"
            className="rounded-champ p-2 text-encre-400 transition hover:bg-encre-100 hover:text-encre-900"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">
              Campagne envoyée le 2 nov. 2026 à 10 h 00 · 486 destinataires
            </p>
            <h1 className="font-titre text-[22px] font-semibold">Promo de novembre −40 %</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-bouton border border-encre-200 px-3 py-2 text-[12px] font-bold text-champagne-700">
            Données d'exemple
          </span>
          <button className="inline-flex items-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50">
            <Copy size={14} /> Dupliquer
          </button>
          <button className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-framboise-600">
            <Send size={14} /> Relancer les non-ouvreurs
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="text-[11px] font-bold text-encre-400">Ouverture</div>
          <div className="mt-1 text-[26px] font-bold leading-tight">{STATS.openRate} %</div>
          <div className="text-[11px] text-encre-400">{STATS.opensCount} sur {STATS.deliveredCount} délivrés</div>
        </div>
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="text-[11px] font-bold text-encre-400">Clic</div>
          <div className="mt-1 text-[26px] font-bold leading-tight">{STATS.clickRate} %</div>
          <div className="text-[11px] text-encre-400">{STATS.clicksCount} personnes</div>
        </div>
        <div className="rounded-carte bg-white p-4 ring-1 ring-champagne-500/30">
          <div className="text-[11px] font-bold text-encre-400">Publications avec le code</div>
          <div className="mt-1 text-[26px] font-bold leading-tight">{STATS.pubs}</div>
          <div className="text-[11px] text-encre-400">{STATS.pubsRate} % des destinataires</div>
        </div>
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="text-[11px] font-bold text-encre-400">Encaissé grâce au code</div>
          <div className="mt-1 text-[26px] font-bold leading-tight">{formatF(STATS.revenue)}</div>
          <div className="text-[11px] text-encre-400">après remise de 40 %</div>
        </div>
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="text-[11px] font-bold text-encre-400">Désinscriptions</div>
          <div className="mt-1 text-[26px] font-bold leading-tight">{STATS.unsubs}</div>
          <div className="text-[11px] text-encre-400">{STATS.unsubRate} %</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Funnel */}
          <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
            <h2 className="mb-4 font-titre text-[18px] font-semibold">Du clic à la publication</h2>
            <div className="space-y-3">
              {FUNNEL.map((f, i) => (
                <div key={f.label} className="flex items-center gap-4">
                  <span className="w-56 text-[13px] text-encre-600">{f.label}</span>
                  <div className="flex-1">
                    <div
                      className={`h-6 rounded-champ ${
                        i <= 1
                          ? "bg-encre-800"
                          : i === 2
                            ? "bg-blue-500"
                            : i === 3
                              ? "bg-framboise-500"
                              : "bg-champagne-500"
                      }`}
                      style={{ width: `${Math.max(f.pct, 3)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[13px] font-bold tabular-nums">
                    {f.count.toLocaleString("fr-FR")}
                    {i >= 2 && <span className="ml-1 text-encre-400">· {f.pct} %</span>}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-encre-400">
              Une publication est attribuée à la campagne si le code est utilisé dans les 30 jours qui suivent l'envoi.
            </p>
          </section>

          {/* Hourly opens */}
          <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-titre text-[18px] font-semibold">Ouvertures dans les 24 heures</h2>
              <span className="text-[12px] text-encre-400">par heure après l'envoi</span>
            </div>
            <div className="flex h-40 items-end gap-1">
              {HOURLY_OPENS.map((v, i) => (
                <div key={i} className="group relative flex flex-1 flex-col items-stretch justify-end">
                  <div
                    className="rounded-t-sm bg-encre-700 transition group-hover:bg-encre-900"
                    style={{ height: `${(v / maxOpen) * 100}%` }}
                  />
                  {i % 3 === 0 && (
                    <span className="mt-1 text-center text-[9px] text-encre-400">
                      {(10 + i) % 24} h
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-encre-400">
              72 % des ouvertures dans les 4 premières heures : garder l'envoi en matinée.
            </p>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* A/B test */}
          <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
            <h2 className="mb-3 font-titre text-[18px] font-semibold">Test A/B sur l'objet</h2>
            <div className="space-y-3">
              <div className="rounded-carte border-2 border-green-500 p-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="rounded-pilule bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                    Gagnant · B
                  </span>
                  <span className="text-[20px] font-bold">58 %</span>
                </div>
                <p className="text-[13px] text-encre-600">
                  « Aya, votre invitation vous attend (-40 %) »
                </p>
              </div>
              <div className="rounded-carte border border-encre-100 p-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="rounded-pilule bg-encre-100 px-2 py-0.5 text-[10px] font-bold text-encre-500">
                    A
                  </span>
                  <span className="text-[20px] font-bold">46 %</span>
                </div>
                <p className="text-[13px] text-encre-600">
                  « -40 % pour publier votre invitation, jusqu'au 30 novembre »
                </p>
              </div>
            </div>
            <p className="mt-3 text-[12px] text-encre-400">
              Le prénom dans l'objet a fait la différence. B est parti aux 80 % restants à 14 h.
            </p>
          </section>

          {/* Links clicked */}
          <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
            <h2 className="mb-3 font-titre text-[18px] font-semibold">Liens cliqués</h2>
            <div className="space-y-2">
              {LINKS_CLICKED.map((l) => (
                <div key={l.label} className="flex items-center justify-between py-1.5 text-[13px]">
                  <span>{l.label}</span>
                  <span className="font-bold tabular-nums">{l.count}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Mail,
  MousePointerClick,
  TrendingUp,
  UserMinus,
  Play,
  Send,
  Pencil,
  Settings2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import {
  listEmailLog,
  listEmailAutomations,
  updateEmailAutomation,
  sendAutomationTest,
  runEmailAutomationsNow,
  listCampaignHistory,
  type EmailAutomationRow,
} from "@/lib/admin.functions";
import { DataTable, type Column } from "@/components/admin/DataTable";

export const Route = createFileRoute("/admin/emails")({
  component: AdminEmails,
});

type LogRow = Awaited<ReturnType<typeof listEmailLog>>["logs"][number];

type TabKey = "automations" | "campaigns" | "templates" | "settings";
const TABS: { key: TabKey; label: string; count?: number }[] = [
  { key: "automations", label: "Automatiques", count: 8 },
  { key: "campaigns", label: "Campagnes", count: 5 },
  { key: "templates", label: "Modèles", count: 12 },
  { key: "settings", label: "Réglages d'envoi" },
];

const EXAMPLE_STATS = {
  sent30d: 3128,
  systemSent: 2480,
  campaignSent: 648,
  openRate: 68,
  campaignOpenRate: 52,
  clickRate: 33,
  campaignClickRate: 14,
  attributions: 27,
  unsubRate: 0.9,
};

const AUTOMATION_CODES: {
  code: string;
  name: string;
  subtitle: string;
  envoi: string;
  envoyés: number;
  ouverture: number;
  clic: number;
  active: boolean;
}[] = [
  { code: "M1", name: "Bienvenue et confirmation", subtitle: "Inscription", envoi: "Immédiat", envoyés: 412, ouverture: 71, clic: 58, active: true },
  { code: "M2", name: "Mot de passe", subtitle: "Demande de réinitialisation", envoi: "Immédiat", envoyés: 64, ouverture: 83, clic: 76, active: true },
  { code: "M3", name: "Paiement confirmé et reçu", subtitle: "Paiement validé", envoi: "Immédiat", envoyés: 92, ouverture: 88, clic: 61, active: true },
  { code: "M4", name: "Résumé des réponses", subtitle: "Nouvelles réponses du jour", envoi: "20 h 00", envoyés: 1806, ouverture: 64, clic: 29, active: true },
  { code: "M5", name: "Rappel J-7", subtitle: "7 jours avant l'événement", envoi: "08 h 30", envoyés: 57, ouverture: 79, clic: 44, active: true },
  { code: "M6", name: "Fin de mise en ligne", subtitle: "7 jours avant retrait (Standard)", envoi: "10 h 00", envoyés: 31, ouverture: 74, clic: 22, active: true },
  { code: "M7", name: "Paiement non abouti", subtitle: "Paiement annulé ou échoué", envoi: "15 min après", envoyés: 18, ouverture: 81, clic: 50, active: true },
  { code: "M8", name: "Brouillon abandonné", subtitle: "3 jours sans activité, non publié", envoi: "10 h 00", envoyés: 0, ouverture: 0, clic: 0, active: false },
];

function AdminEmails() {
  const [tab, setTab] = useState<TabKey>("automations");

  return (
    <div className="space-y-6 text-encre-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">Communication</p>
          <h1 className="font-titre text-[24px] font-semibold">E-mails</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-bouton border border-encre-200 px-3 py-2 text-[12px] font-bold text-champagne-700">
            Données d'exemple
          </span>
          <button className="inline-flex items-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50">
            <Plus size={14} /> Nouvel e-mail automatique
          </button>
          <Link
            to="/admin/campaigns"
            className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-framboise-600"
          >
            <Send size={14} /> Nouvelle campagne
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          label="Envoyés, 30 jours"
          value={EXAMPLE_STATS.sent30d.toLocaleString("fr-FR")}
          sub={`système ${EXAMPLE_STATS.systemSent.toLocaleString("fr-FR")} · campagnes ${EXAMPLE_STATS.campaignSent}`}
          Icon={Mail}
        />
        <StatCard
          label="Taux d'ouverture"
          value={`${EXAMPLE_STATS.openRate} %`}
          sub={`campagnes : ${EXAMPLE_STATS.campaignOpenRate} %`}
          Icon={TrendingUp}
        />
        <StatCard
          label="Taux de clic"
          value={`${EXAMPLE_STATS.clickRate} %`}
          sub={`campagnes : ${EXAMPLE_STATS.campaignClickRate} %`}
          Icon={MousePointerClick}
        />
        <StatCard
          label="Publications après un e-mail"
          value={String(EXAMPLE_STATS.attributions)}
          sub="dans les 7 jours suivant un clic"
          Icon={TrendingUp}
          accent
        />
        <StatCard
          label="Désinscriptions"
          value={`${EXAMPLE_STATS.unsubRate} %`}
          sub="sur les campagnes"
          Icon={UserMinus}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-bouton border border-encre-200 bg-white p-1 text-[13px] font-bold w-fit">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-champ px-4 py-2 transition ${
              tab === t.key
                ? "bg-encre-900 text-white"
                : "text-encre-500 hover:bg-encre-50"
            }`}
          >
            {t.label}
            {t.count != null && (
              <span className={`ml-1.5 text-[11px] ${tab === t.key ? "text-white/60" : "text-encre-400"}`}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "automations" && <AutomationsTab />}
      {tab === "campaigns" && <CampaignsTab />}
      {tab === "templates" && <TemplatesTab />}
      {tab === "settings" && <SettingsTab />}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  Icon: React.ComponentType<{ size: number; strokeWidth?: number }>;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-carte bg-white p-4 ring-1 ${accent ? "ring-champagne-500/30" : "ring-encre-100"}`}>
      <div className="text-[11px] font-bold text-encre-400">{label}</div>
      <div className="mt-1 text-[26px] font-bold leading-tight">{value}</div>
      <div className="mt-0.5 text-[11px] text-encre-400">{sub}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Automations Tab --- */

function AutomationsTab() {
  const qc = useQueryClient();
  const listFn = useServerFn(listEmailAutomations);
  const updateFn = useServerFn(updateEmailAutomation);
  const testFn = useServerFn(sendAutomationTest);
  const runNowFn = useServerFn(runEmailAutomationsNow);
  const [editing, setEditing] = useState<EmailAutomationRow | null>(null);

  const { data: liveData } = useQuery({
    queryKey: ["admin", "email-automations"],
    queryFn: () => listFn(),
  });

  const saveMutation = useMutation({
    mutationFn: (input: Parameters<typeof updateEmailAutomation>[0]["data"]) =>
      updateFn({ data: input }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "email-automations"] });
    },
  });

  const runMutation = useMutation({
    mutationFn: () => runNowFn(),
    onSuccess: (r: any) => {
      toast.success(`Moteur exécuté · ${r.sent} envoyé(s), ${r.skipped} ignoré(s)`);
      qc.invalidateQueries({ queryKey: ["admin", "email-automations"] });
    },
    onError: () => toast.error("Échec de l'exécution du moteur"),
  });

  const activeCount = AUTOMATION_CODES.filter((a) => a.active).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-encre-500">
          Envoyés tout seuls à partir d'un événement.{" "}
          <strong>{activeCount} actifs sur {AUTOMATION_CODES.length}.</strong>
        </p>
        <span className="text-[11px] text-encre-400">Ouvertures et clics sur 30 jours</span>
      </div>

      <div className="rounded-carte bg-white ring-1 ring-encre-100">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
              <tr>
                <th className="px-5 py-3 font-bold" />
                <th className="px-5 py-3 font-bold">E-mail</th>
                <th className="px-5 py-3 font-bold">Envoi</th>
                <th className="px-5 py-3 text-right font-bold">Envoyés</th>
                <th className="px-5 py-3 text-right font-bold">Ouverture</th>
                <th className="px-5 py-3 text-right font-bold">Clic</th>
                <th className="px-5 py-3 font-bold">État</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-encre-100/60">
              {AUTOMATION_CODES.map((a) => (
                <tr key={a.code} className="transition hover:bg-encre-50/50">
                  <td className="px-5 py-4 font-bold text-encre-400">{a.code}</td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-bold">{a.name}</p>
                      <p className="text-[11px] text-encre-400">{a.subtitle}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-encre-500">{a.envoi}</td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {a.envoyés > 0 ? a.envoyés.toLocaleString("fr-FR") : "—"}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {a.envoyés > 0 ? `${a.ouverture} %` : "—"}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {a.envoyés > 0 ? `${a.clic} %` : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <ToggleSwitch active={a.active} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button className="inline-flex items-center gap-1.5 rounded-bouton border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50">
                        <Pencil size={12} /> Modifier
                      </button>
                      <button className="inline-flex items-center gap-1.5 rounded-bouton border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50">
                        <Settings2 size={12} /> Règles
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <EditDialog
          automation={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            saveMutation.mutate(
              { id: editing.id, ...patch },
              {
                onSuccess: () => {
                  toast.success("Automatisation mise à jour");
                  setEditing(null);
                },
                onError: () => toast.error("Enregistrement impossible"),
              },
            );
          }}
          saving={saveMutation.isPending}
        />
      )}
    </div>
  );
}

function ToggleSwitch({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`relative h-6 w-11 rounded-pilule transition ${
          active ? "bg-green-500" : "bg-encre-200"
        }`}
      >
        <div
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${
            active ? "left-[22px]" : "left-0.5"
          }`}
        />
      </div>
      <span className={`text-[12px] font-bold ${active ? "text-green-700" : "text-encre-400"}`}>
        {active ? "Active" : "En pause"}
      </span>
    </div>
  );
}

function EditDialog({
  automation,
  onClose,
  onSave,
  saving,
}: {
  automation: EmailAutomationRow;
  onClose: () => void;
  onSave: (patch: Record<string, unknown>) => void;
  saving: boolean;
}) {
  const [delayValue, setDelayValue] = useState(String(automation.delay_value));
  const [delayUnit, setDelayUnit] = useState(automation.delay_unit);
  const [subject, setSubject] = useState(automation.subject);
  const [bodyHtml, setBodyHtml] = useState(automation.body_html);
  const [ctaLabel, setCtaLabel] = useState(automation.cta_label ?? "");
  const [ctaUrl, setCtaUrl] = useState(automation.cta_url_pattern ?? "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-encre-900/40 p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-feuille bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-titre text-[18px] font-semibold">{automation.name}</h3>
        <p className="mb-4 text-[12px] text-encre-500">
          Variables : {"{first_name}"}, {"{partner1_name}"}, {"{partner2_name}"}, {"{slug}"}, {"{cta}"}.
        </p>

        <div className="space-y-3 text-[14px]">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-[12px] font-bold text-encre-500">Délai</label>
              <input
                type="number"
                min={0}
                value={delayValue}
                onChange={(e) => setDelayValue(e.target.value)}
                className="w-full rounded-champ border border-encre-200 px-3 py-2.5 outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-[12px] font-bold text-encre-500">Unité</label>
              <select
                value={delayUnit}
                onChange={(e) => setDelayUnit(e.target.value as typeof delayUnit)}
                className="w-full rounded-champ border border-encre-200 px-3 py-2.5 outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
              >
                <option value="minutes">minutes</option>
                <option value="hours">heures</option>
                <option value="days">jours</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-encre-500">Objet</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-champ border border-encre-200 px-3 py-2.5 outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-encre-500">Corps (HTML)</label>
            <textarea
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              rows={12}
              className="w-full rounded-champ border border-encre-200 px-3 py-2.5 font-mono text-[12px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-[12px] font-bold text-encre-500">Libellé bouton</label>
              <input
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full rounded-champ border border-encre-200 px-3 py-2.5 outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-[12px] font-bold text-encre-500">Lien bouton</label>
              <input
                value={ctaUrl}
                onChange={(e) => setCtaUrl(e.target.value)}
                placeholder="/publish"
                className="w-full rounded-champ border border-encre-200 px-3 py-2.5 outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
              />
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-bouton border border-encre-200 px-4 py-2 text-[13px] font-bold transition hover:bg-encre-50"
          >
            Annuler
          </button>
          <button
            disabled={saving}
            onClick={() =>
              onSave({
                delay_value: Math.max(0, Number(delayValue) || 0),
                delay_unit: delayUnit,
                subject,
                body_html: bodyHtml,
                cta_label: ctaLabel || null,
                cta_url_pattern: ctaUrl || null,
              })
            }
            className="rounded-bouton bg-framboise-500 px-5 py-2 text-[13px] font-bold text-white transition hover:bg-framboise-600 disabled:opacity-50"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Campaigns Tab --- */

function CampaignsTab() {
  const historyFn = useServerFn(listCampaignHistory);
  const { data: history } = useQuery({
    queryKey: ["admin", "campaign-history"],
    queryFn: () => historyFn() as Promise<{ key: string; sent: number; failed: number; last: string }[]>,
  });

  const EXAMPLE_CAMPAIGNS = [
    { key: "promo-novembre-2026", name: "Promo de novembre −40 %", sent: 486, opens: 52, clicks: 14.2, status: "envoyée" as const },
    { key: "newsletter-oct-2026", name: "La lettre d'octobre", sent: 1120, opens: 38, clicks: 8.5, status: "envoyée" as const },
    { key: "lancement-plan-table", name: "Nouveau : plan de table", sent: 892, opens: 45, clicks: 12.1, status: "envoyée" as const },
    { key: "promo-rentree-2026", name: "Promo de rentrée −20 %", sent: 342, opens: 48, clicks: 11.3, status: "envoyée" as const },
    { key: "black-friday-2026", name: "Black Friday −50 %", sent: 0, opens: 0, clicks: 0, status: "brouillon" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-carte bg-white ring-1 ring-encre-100">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="border-b border-encre-100 bg-encre-50/50 text-left text-[10px] uppercase tracking-wider text-encre-400">
              <tr>
                <th className="px-5 py-3 font-bold">Campagne</th>
                <th className="px-5 py-3 text-right font-bold">Envoyés</th>
                <th className="px-5 py-3 text-right font-bold">Ouverture</th>
                <th className="px-5 py-3 text-right font-bold">Clic</th>
                <th className="px-5 py-3 font-bold">Statut</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-encre-100/60">
              {EXAMPLE_CAMPAIGNS.map((c) => (
                <tr key={c.key} className="transition hover:bg-encre-50/50">
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-bold">{c.name}</p>
                      <p className="font-mono text-[11px] text-encre-400">{c.key}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {c.sent > 0 ? c.sent.toLocaleString("fr-FR") : "—"}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {c.sent > 0 ? `${c.opens} %` : "—"}
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">
                    {c.sent > 0 ? `${c.clicks} %` : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${
                        c.status === "envoyée"
                          ? "bg-green-100 text-green-700"
                          : "bg-encre-100 text-encre-500"
                      }`}
                    >
                      {c.status === "envoyée" ? "Envoyée" : "Brouillon"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {c.status === "envoyée" ? (
                      <Link
                        to="/admin/campaigns/report"
                        className="inline-flex items-center gap-1.5 rounded-bouton border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50"
                      >
                        Rapport
                      </Link>
                    ) : (
                      <Link
                        to="/admin/campaigns"
                        className="inline-flex items-center gap-1.5 rounded-bouton border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600 transition hover:bg-encre-50"
                      >
                        <Pencil size={12} /> Modifier
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-encre-100 px-5 py-3 text-center text-[11px] italic text-encre-400">
          Données d'exemple
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Templates Tab --- */

function TemplatesTab() {
  const TEMPLATES = [
    { code: "M1", name: "Bienvenue et confirmation", type: "système" },
    { code: "M2", name: "Mot de passe", type: "système" },
    { code: "M3", name: "Paiement confirmé et reçu", type: "système" },
    { code: "M4", name: "Résumé des réponses", type: "système" },
    { code: "M5", name: "Rappel J-7", type: "système" },
    { code: "M6", name: "Fin de mise en ligne", type: "système" },
    { code: "M7", name: "Paiement non abouti", type: "système" },
    { code: "M8", name: "Brouillon abandonné", type: "système" },
    { code: "P1", name: "Promo de novembre", type: "promotionnel" },
    { code: "P2", name: "Newsletter mensuelle", type: "promotionnel" },
    { code: "P3", name: "Nouveauté fonctionnalité", type: "promotionnel" },
    { code: "TX", name: "Layout de base", type: "layout" },
  ];

  return (
    <div className="space-y-4">
      <p className="text-[13px] text-encre-500">
        Gabarits React Email rendus côté serveur. Chaque modèle est versionné dans le code.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((t) => (
          <div key={t.code} className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
            <div className="flex items-center gap-2">
              <span className="rounded-champ bg-encre-100 px-2 py-0.5 text-[11px] font-bold text-encre-600">
                {t.code}
              </span>
              <span
                className={`rounded-pilule px-2 py-0.5 text-[10px] font-bold ${
                  t.type === "système"
                    ? "bg-blue-100 text-blue-700"
                    : t.type === "promotionnel"
                      ? "bg-champagne-500/10 text-champagne-700"
                      : "bg-encre-100 text-encre-500"
                }`}
              >
                {t.type}
              </span>
            </div>
            <h3 className="mt-2 font-titre text-[14px] font-semibold">{t.name}</h3>
            <div className="mt-3 flex gap-2">
              <button className="inline-flex items-center gap-1 rounded-bouton border border-encre-200 px-3 py-1.5 text-[11px] font-bold text-encre-600 transition hover:bg-encre-50">
                <Pencil size={11} /> Modifier
              </button>
              <button className="inline-flex items-center gap-1 rounded-bouton border border-encre-200 px-3 py-1.5 text-[11px] font-bold text-encre-600 transition hover:bg-encre-50">
                <Send size={11} /> Test
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-[11px] italic text-encre-400">Données d'exemple</p>
    </div>
  );
}

/* ------------------------------------------------------------ Settings Tab --- */

function SettingsTab() {
  return (
    <div className="space-y-6">
      <div className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
        <h2 className="font-titre text-[18px] font-semibold">Règles de pression</h2>
        <p className="mt-1 text-[13px] text-encre-500">
          Contrôlent la fréquence des e-mails promotionnels par destinataire.
        </p>
        <div className="mt-4 space-y-3">
          <SettingRow
            label="Fréquence maximale"
            value="1 e-mail promotionnel par 7 jours"
          />
          <SettingRow
            label="Heures d'envoi"
            value="Pas d'envoi entre 21 h et 7 h (Africa/Abidjan)"
          />
          <SettingRow
            label="Après un paiement"
            value="Aucune promotion pendant 3 jours après un paiement"
          />
        </div>
      </div>

      <div className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
        <h2 className="font-titre text-[18px] font-semibold">Domaines d'envoi</h2>
        <p className="mt-1 text-[13px] text-encre-500">
          Séparation des flux pour préserver la délivrabilité.
        </p>
        <div className="mt-4 space-y-3">
          <SettingRow label="Système" value="notif.moninvit.com" />
          <SettingRow label="Campagnes" value="news.moninvit.com" />
          <SettingRow label="Réponse" value="bonjour@moninvit.com" />
        </div>
      </div>

      <div className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
        <h2 className="font-titre text-[18px] font-semibold">Prestataire</h2>
        <div className="mt-4 space-y-3">
          <SettingRow label="Service" value="Resend" />
          <SettingRow label="Webhooks" value="Ouverture, clic, rebond, désinscription" />
        </div>
      </div>

      <p className="text-center text-[11px] italic text-encre-400">Données d'exemple</p>
    </div>
  );
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-champ border border-encre-100 px-4 py-3">
      <span className="text-[13px] font-bold">{label}</span>
      <span className="text-[13px] text-encre-500">{value}</span>
    </div>
  );
}

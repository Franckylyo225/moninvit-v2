import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  GripVertical,
  LoaderCircle,
  Monitor,
  Send,
  Smartphone,
  Users,
} from "lucide-react";
import {
  getCampaignAudience,
  listCampaignHistory,
  previewCampaign,
  sendCampaignBatch,
  sendCampaignTest,
} from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/campaigns")({
  head: () => ({ meta: [{ title: "Campagne — Administration" }] }),
  component: AdminCampaigns,
});

/* -------------------------------------------------------------------------- */

type Segment = "tous" | "sans_publication" | "avec_publication" | "sans_evenement";

const SEGMENTS: { id: Segment; label: string; hint: string; count: number }[] = [
  { id: "sans_publication", label: "Brouillons non publiés", hint: "Compte confirmé, au moins un brouillon, aucune publication", count: 486 },
  { id: "avec_publication", label: "Événement dans les 90 jours", hint: "Organisateurs dont l'événement approche, publiés ou non", count: 318 },
  { id: "sans_evenement", label: "Clients Standard", hint: "Ont publié en Standard, événement à venir", count: 141 },
  { id: "tous", label: "Abonnés à la lettre", hint: "Consentement « La lettre » actif", count: 1120 },
];

const ALL_SEGMENTS_COUNT = 1868;

interface Draft {
  key: string;
  segment: Segment;
  subject: string;
  subjectB: string;
  abTest: boolean;
  preheader: string;
  sender: string;
  eyebrow: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaUrl: string;
  testEmail: string;
}

const DEFAULT_DRAFT: Draft = {
  key: "promo-novembre-2026",
  segment: "sans_publication",
  subject: "-40 % pour publier votre invitation, jusqu'au 30 novembre",
  subjectB: "{prenom}, votre invitation vous attend (-40 %)",
  abTest: true,
  preheader: "Votre brouillon {evenement} est prêt. Code MONINVIT40.",
  sender: "Aya de MonInvit <lettre@news.moninvit.com>",
  eyebrow: "Offre de novembre",
  bodyHtml: `<h1>-40 % sur la publication de votre invitation</h1>
<p>Bonjour {prenom},</p>
<p>Pendant tout le mois de novembre, la publication de votre invitation est à <strong>-40 %</strong>.</p>`,
  ctaLabel: "Publier mon invitation",
  ctaUrl: "https://moninvit.com/dashboard",
  testEmail: "",
};

const DRAFT_STORAGE_KEY = "moninvit.admin.campaign-draft";

type Audience = {
  eligible: number;
  alreadySent: number;
  pending: number;
  excluded: {
    sansEmail: number;
    suppressionDemandee: number;
    desabonnes: number;
    doublons: number;
    horsSegment: number;
  };
  sample: string[];
};

type Step = "content" | "audience" | "send" | "verify";

const STEPS: { key: Step; label: string; num: number }[] = [
  { key: "content", label: "Contenu", num: 1 },
  { key: "audience", label: "Audience", num: 2 },
  { key: "send", label: "Envoi", num: 3 },
  { key: "verify", label: "Vérification", num: 4 },
];

const BLOCKS = [
  "Bandeau promo",
  "Code promo",
  "Bouton",
  "Brouillon du destinataire",
  "Trois avantages",
  "Conditions",
];

const ADD_BLOCKS = [
  { icon: "T", label: "Titre" },
  { icon: "≡", label: "Texte" },
  { icon: "⊡", label: "Bouton" },
  { icon: "▭", label: "Image" },
  { icon: "⊕", label: "Code promo" },
  { icon: "◫", label: "Brouillon" },
  { icon: "—", label: "Séparateur" },
  { icon: "⊞", label: "Colonnes" },
];

const VARIABLES = [
  "{prenom}", "{evenement}", "{famille}", "{date_evenement}",
  "{theme}", "{code_promo}", "{lien_brouillon}", "{prix_premium}",
];

function AdminCampaigns() {
  const audienceFn = useServerFn(getCampaignAudience);
  const previewFn = useServerFn(previewCampaign);
  const testFn = useServerFn(sendCampaignTest);
  const batchFn = useServerFn(sendCampaignBatch);
  const historyFn = useServerFn(listCampaignHistory);

  const [draft, setDraft] = useState<Draft>(DEFAULT_DRAFT);
  const [step, setStep] = useState<Step>("content");
  const [audience, setAudience] = useState<Audience | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [busy, setBusy] = useState<null | "audience" | "preview" | "test" | "send">(null);
  const [progress, setProgress] = useState<{ sent: number; failed: number; remaining: number } | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<number>(1);
  const [sendMode, setSendMode] = useState<"now" | "schedule">("schedule");
  const stopRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) setDraft({ ...DEFAULT_DRAFT, ...(JSON.parse(raw) as Partial<Draft>) });
    } catch { /* noop */ }
  }, []);

  useEffect(() => {
    try { localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft)); } catch { /* noop */ }
  }, [draft]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });

  const contentOf = () => ({
    key: draft.key,
    subject: draft.subject,
    eyebrow: draft.eyebrow,
    bodyHtml: draft.bodyHtml,
    ctaLabel: draft.ctaLabel,
    ctaUrl: draft.ctaUrl,
  });

  const checkAudience = async () => {
    setBusy("audience");
    try {
      const res = (await audienceFn({ data: { segment: draft.segment, key: draft.key } })) as Audience;
      setAudience(res);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Audience indisponible.");
    } finally {
      setBusy(null);
    }
  };

  const doTest = async () => {
    setBusy("test");
    try {
      const res = (await testFn({ data: { ...contentOf(), email: draft.testEmail || undefined } })) as { recipient: string };
      toast.success(`Test envoyé à ${res.recipient}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi de test impossible.");
    } finally {
      setBusy(null);
    }
  };

  const doSend = async () => {
    if (!audience) { toast.error("Vérifiez l'audience avant d'envoyer."); return; }
    if (audience.pending === 0) { toast.info("Rien à envoyer."); return; }
    const ok = confirm(`Envoyer « ${draft.subject} » à ${audience.pending} destinataire${audience.pending > 1 ? "s" : ""} ?`);
    if (!ok) return;
    stopRef.current = false;
    setBusy("send");
    let sent = 0;
    let failed = 0;
    setProgress({ sent: 0, failed: 0, remaining: audience.pending });
    try {
      for (;;) {
        if (stopRef.current) { toast.info(`Arrêté. ${sent} email${sent > 1 ? "s" : ""} envoyé${sent > 1 ? "s" : ""}.`); break; }
        const res = (await batchFn({ data: { ...contentOf(), segment: draft.segment } })) as { sent: number; failed: number; remaining: number; failures: { email: string; error: string }[] };
        sent += res.sent;
        failed += res.failed;
        setProgress({ sent, failed, remaining: res.remaining });
        if (res.failures.length) for (const f of res.failures.slice(0, 3)) toast.error(`${f.email} : ${f.error}`);
        if (res.sent === 0) { if (res.remaining > 0) toast.error(`Arrêt : ${res.remaining} en échec.`); break; }
        if (res.remaining <= 0) break;
      }
      if (!stopRef.current && failed === 0) toast.success(`Campagne envoyée : ${sent} email${sent > 1 ? "s" : ""}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi interrompu.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6 text-encre-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/admin/emails" className="rounded-champ p-2 text-encre-400 transition hover:bg-encre-100 hover:text-encre-900">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-encre-400">
              Campagne · Brouillon enregistré à {new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <h1 className="font-titre text-[22px] font-semibold">Promo de novembre −40 %</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={doTest}
            disabled={busy !== null}
            className="inline-flex items-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50 disabled:opacity-50"
          >
            <Send size={14} /> Envoyer un test
          </button>
          <button className="inline-flex items-center gap-2 rounded-bouton border border-encre-200 bg-white px-4 py-2.5 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50">
            <Copy size={14} /> Dupliquer
          </button>
          <button
            onClick={() => setStep(step === "content" ? "audience" : "send")}
            className="inline-flex items-center gap-2 rounded-bouton bg-framboise-500 px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-framboise-600"
          >
            Suivant : {step === "content" ? "audience" : step === "audience" ? "envoi" : "vérification"}
          </button>
        </div>
      </div>

      {/* Steps */}
      {step !== "content" && (
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => {
            const done = STEPS.findIndex((x) => x.key === step) > i;
            const current = s.key === step;
            return (
              <div key={s.key} className="flex items-center gap-2">
                {i > 0 && <div className="h-px w-16 bg-encre-200" />}
                <button
                  onClick={() => setStep(s.key)}
                  className="flex items-center gap-2"
                >
                  <span
                    className={`inline-grid size-7 place-items-center rounded-full text-[12px] font-bold ${
                      done
                        ? "bg-green-500 text-white"
                        : current
                          ? "bg-framboise-500 text-white"
                          : "bg-encre-100 text-encre-400"
                    }`}
                  >
                    {done ? <Check size={14} /> : s.num}
                  </span>
                  <span className={`text-[13px] font-bold ${current ? "text-encre-900" : "text-encre-400"}`}>
                    {s.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {step === "content" && (
        <ContentStep
          draft={draft}
          set={set}
          previewMode={previewMode}
          setPreviewMode={setPreviewMode}
          selectedBlock={selectedBlock}
          setSelectedBlock={setSelectedBlock}
        />
      )}

      {step === "audience" && (
        <AudienceStep
          draft={draft}
          set={set}
          audience={audience}
          checkAudience={checkAudience}
          busy={busy}
          sendMode={sendMode}
          setSendMode={setSendMode}
          doSend={doSend}
          doTest={doTest}
          progress={progress}
          stopRef={stopRef}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------- Content Step --- */

function ContentStep({
  draft,
  set,
  previewMode,
  setPreviewMode,
  selectedBlock,
  setSelectedBlock,
}: {
  draft: Draft;
  set: <K extends keyof Draft>(k: K, v: Draft[K]) => void;
  previewMode: "desktop" | "mobile";
  setPreviewMode: (m: "desktop" | "mobile") => void;
  selectedBlock: number;
  setSelectedBlock: (n: number) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr_280px]">
      {/* Left: Subject + Blocks */}
      <div className="space-y-4">
        {/* Subject A */}
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <label className="mb-1 block text-[11px] font-bold text-encre-400">Objet · version A</label>
          <input
            value={draft.subject}
            onChange={(e) => set("subject", e.target.value)}
            className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
          />
        </div>

        {/* Subject B + toggle */}
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-[11px] font-bold text-encre-400">Objet · version B</label>
            <label className="flex items-center gap-2 text-[11px] font-bold text-encre-500">
              Test A/B
              <TogglePill checked={draft.abTest} onChange={(v) => set("abTest", v)} />
            </label>
          </div>
          <input
            value={draft.subjectB}
            onChange={(e) => set("subjectB", e.target.value)}
            disabled={!draft.abTest}
            className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20 disabled:opacity-40"
          />
        </div>

        {/* Preheader + Sender */}
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100 space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-encre-400">Pré-en-tête</label>
            <input
              value={draft.preheader}
              onChange={(e) => set("preheader", e.target.value)}
              className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-encre-400">Expéditeur</label>
            <input
              value={draft.sender}
              onChange={(e) => set("sender", e.target.value)}
              className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] outline-none transition focus:border-framboise-500 focus:ring-2 focus:ring-framboise-500/20"
            />
          </div>
        </div>

        {/* Block list */}
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-encre-400">
            Blocs de l'e-mail
          </h3>
          <div className="space-y-1">
            {BLOCKS.map((b, i) => (
              <button
                key={b}
                onClick={() => setSelectedBlock(i)}
                className={`flex w-full items-center gap-2 rounded-champ px-3 py-2 text-left text-[13px] font-bold transition ${
                  selectedBlock === i
                    ? "bg-framboise-500/10 text-framboise-500"
                    : "text-encre-600 hover:bg-encre-50"
                }`}
              >
                <GripVertical size={14} className="text-encre-300" />
                {b}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-encre-400">Glissez pour réordonner.</p>
        </div>

        {/* Add block */}
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-encre-400">
            Ajouter un bloc
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {ADD_BLOCKS.map((b) => (
              <button
                key={b.label}
                className="flex flex-col items-center gap-1 rounded-champ border border-encre-200 py-3 text-[11px] font-bold text-encre-600 transition hover:bg-encre-50"
              >
                <span className="text-[16px]">{b.icon}</span>
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Center: Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex overflow-hidden rounded-bouton border border-encre-200 bg-white text-[12px] font-bold">
            <button
              onClick={() => setPreviewMode("desktop")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition ${previewMode === "desktop" ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50"}`}
            >
              <Monitor size={14} /> Ordinateur
            </button>
            <button
              onClick={() => setPreviewMode("mobile")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 transition ${previewMode === "mobile" ? "bg-encre-900 text-white" : "text-encre-500 hover:bg-encre-50"}`}
            >
              <Smartphone size={14} /> Mobile
            </button>
          </div>
          <span className="text-[12px] text-encre-400">
            Aperçu pour : <strong>Aya Kouassi</strong> · a un brouillon
          </span>
        </div>

        {/* Email preview mock */}
        <div className={`mx-auto rounded-carte bg-[#161012] p-6 ring-1 ring-encre-200 ${previewMode === "mobile" ? "max-w-[375px]" : "max-w-[600px]"}`}>
          <div className="mb-4 flex items-center gap-2">
            <span className="text-framboise-500">❤</span>
            <span className="font-titre text-[14px] font-semibold text-white">MonInvit</span>
          </div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-framboise-400">
            Tout le mois de novembre
          </p>
          <p className="mb-2 text-[48px] font-bold leading-none text-white">-40 %</p>
          <p className="mb-6 text-[14px] text-white/80">sur la publication de votre invitation</p>
          <div className="mb-4 rounded-champ border-2 border-dashed border-framboise-500 bg-framboise-500/10 py-3 text-center font-mono text-[16px] font-bold tracking-widest text-white">
            MONINVIT40
          </div>
          <div className="mb-6 rounded-bouton bg-framboise-500 py-3 text-center text-[14px] font-bold text-white">
            Publier mon invitation
          </div>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-framboise-400">
            Votre brouillon vous attend
          </div>
          <div className="flex items-center gap-3 rounded-champ bg-white/10 p-3">
            <div className="size-10 rounded-champ bg-champagne-500/30" />
            <div>
              <p className="text-[13px] font-bold text-white">{"{evenement}"}</p>
              <p className="text-[11px] text-white/60">Thème {"{theme}"}</p>
            </div>
          </div>
          <p className="mt-4 text-[11px] text-white/40">
            Bloc masqué pour les destinataires sans brouillon.
          </p>
          <div className="mt-6 flex gap-4 text-[11px] text-white/50">
            <span>Un lien à envoyer sur WhatsApp</span>
            <span>Les réponses en direct</span>
          </div>
          <p className="mt-4 text-[10px] text-white/30">
            Offre valable du 1er au 30 novembre 2026 sur la publication d'une invitation, avec le code MONINVIT40.
            Une utilisation par événement. Se désinscrire
          </p>
        </div>
      </div>

      {/* Right: Block editor + Variables */}
      <div className="space-y-4">
        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-encre-400">
            Bloc sélectionné
          </h3>
          <p className="mb-3 font-titre text-[16px] font-semibold">{BLOCKS[selectedBlock]}</p>
          {selectedBlock === 1 && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Code</label>
                <input
                  value="MONINVIT40"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] text-encre-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Lié à la promotion</label>
                <input
                  value="Novembre −40 % · Paiements"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] text-encre-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Afficher la date de fin</label>
                <input
                  value="Oui · 30 nov. à minuit"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px] text-encre-600"
                />
              </div>
            </div>
          )}
        </div>

        <div className="rounded-carte bg-white p-4 ring-1 ring-encre-100">
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-encre-400">
            Variables
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {VARIABLES.map((v) => (
              <button
                key={v}
                className="rounded-pilule bg-framboise-500/10 px-2.5 py-1 text-[11px] font-bold text-framboise-500 transition hover:bg-framboise-500/20"
              >
                {v}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-encre-400">
            Valeur de secours si vide : {"{prenom}"} → « Bonjour » sans prénom.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Audience Step --- */

function AudienceStep({
  draft,
  set,
  audience,
  checkAudience,
  busy,
  sendMode,
  setSendMode,
  doSend,
  doTest,
  progress,
  stopRef,
}: {
  draft: Draft;
  set: <K extends keyof Draft>(k: K, v: Draft[K]) => void;
  audience: Audience | null;
  checkAudience: () => void;
  busy: string | null;
  sendMode: "now" | "schedule";
  setSendMode: (m: "now" | "schedule") => void;
  doSend: () => void;
  doTest: () => void;
  progress: { sent: number; failed: number; remaining: number } | null;
  stopRef: React.RefObject<boolean>;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
      {/* Left */}
      <div className="space-y-6">
        {/* À qui ? */}
        <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
          <h2 className="mb-4 font-titre text-[20px] font-semibold">À qui ?</h2>
          <div className="space-y-2">
            {SEGMENTS.map((s) => (
              <button
                key={s.id}
                onClick={() => set("segment", s.id)}
                className={`flex w-full items-center justify-between rounded-carte border-2 px-4 py-3 text-left transition ${
                  draft.segment === s.id
                    ? "border-framboise-500 bg-framboise-500/5"
                    : "border-encre-100 hover:border-encre-200"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`size-4 rounded-full border-2 ${
                    draft.segment === s.id ? "border-framboise-500 bg-framboise-500" : "border-encre-300"
                  }`}>
                    {draft.segment === s.id && (
                      <span className="flex size-full items-center justify-center">
                        <span className="size-1.5 rounded-full bg-white" />
                      </span>
                    )}
                  </span>
                  <div>
                    <p className="text-[14px] font-bold">{s.label}</p>
                    <p className="text-[12px] text-encre-400">{s.hint}</p>
                  </div>
                </div>
                <span className="text-[20px] font-bold tabular-nums">{s.count.toLocaleString("fr-FR")}</span>
              </button>
            ))}
            <button className="flex w-full items-center justify-between rounded-carte border-2 border-encre-100 px-4 py-3 text-left transition hover:border-encre-200">
              <div className="flex items-center gap-3">
                <span className="size-4 rounded-full border-2 border-encre-300" />
                <div>
                  <p className="text-[14px] font-bold">Tous les inscrits</p>
                  <p className="text-[12px] text-encre-400">Hors désinscrits des offres</p>
                </div>
              </div>
              <span className="text-[20px] font-bold tabular-nums">{ALL_SEGMENTS_COUNT.toLocaleString("fr-FR")}</span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600">Famille : toutes</span>
            <span className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-600">Inscrit : depuis le 1er sept.</span>
            <button className="rounded-pilule border border-encre-200 px-3 py-1.5 text-[12px] font-bold text-encre-400 transition hover:bg-encre-50">+ Condition</button>
          </div>
        </section>

        {/* Quand ? */}
        <section className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
          <h2 className="mb-4 font-titre text-[20px] font-semibold">Quand ?</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setSendMode("now")}
              className={`inline-flex items-center gap-2 rounded-bouton px-4 py-2.5 text-[13px] font-bold transition ${
                sendMode === "now"
                  ? "bg-encre-900 text-white"
                  : "border border-encre-200 text-encre-600 hover:bg-encre-50"
              }`}
            >
              <Send size={14} /> Maintenant
            </button>
            <button
              onClick={() => setSendMode("schedule")}
              className={`inline-flex items-center gap-2 rounded-bouton px-4 py-2.5 text-[13px] font-bold transition ${
                sendMode === "schedule"
                  ? "bg-encre-900 text-white"
                  : "border border-encre-200 text-encre-600 hover:bg-encre-50"
              }`}
            >
              <Clock size={14} /> Programmer
            </button>
          </div>

          {sendMode === "schedule" && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Date</label>
                <input
                  type="text"
                  value="Lundi 9 novembre 2026"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Heure</label>
                <input
                  type="text"
                  value="10 h 00"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-encre-400">Fuseau</label>
                <input
                  type="text"
                  value="Abidjan (GMT)"
                  readOnly
                  className="w-full rounded-champ border border-encre-200 px-3 py-2 text-[13px]"
                />
              </div>
            </div>
          )}

          <div className="mt-4 space-y-3">
            <ToggleRow
              label="Test A/B sur l'objet"
              hint="10 % reçoivent A, 10 % reçoivent B ; après 4 h, le meilleur taux d'ouverture part aux 80 % restants."
              checked={draft.abTest}
              onChange={(v) => set("abTest", v)}
            />
            <ToggleRow
              label="Respecter les règles de pression"
              hint="1 promo par 7 jours, rien entre 21 h et 7 h, pas de promo après un paiement récent."
              checked={true}
              onChange={() => {}}
            />
          </div>
        </section>
      </div>

      {/* Right: Recap */}
      <div className="space-y-4">
        <div className="rounded-carte bg-white p-5 ring-1 ring-encre-100">
          <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-encre-400">Récapitulatif</h3>
          <div className="space-y-2 text-[13px]">
            <div className="flex justify-between">
              <span>Brouillons non publiés</span>
              <span className="font-bold">486</span>
            </div>
            <div className="flex justify-between text-encre-400">
              <span>– Désinscrits des offres</span>
              <span>214</span>
            </div>
            <div className="flex justify-between text-encre-400">
              <span>– A déjà payé ces 3 derniers jours</span>
              <span>9</span>
            </div>
            <div className="flex justify-between text-encre-400">
              <span>– Exclusions totales</span>
              <span>68</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-encre-100 pt-3">
            <span className="text-[14px] font-bold">Destinataires</span>
            <span className="text-[28px] font-bold">418</span>
          </div>
          <p className="mt-2 text-[12px] text-encre-400">
            Test A/B : 42 par version, puis le gagnant.
          </p>
          <div className="mt-3 rounded-champ border border-encre-100 px-3 py-2 text-[12px] text-encre-500">
            <Clock size={14} className="mb-0.5 mr-1 inline text-encre-400" />
            Lundi 9 novembre 2026 à 10 h 00 (heure d'Abidjan)
          </div>
        </div>

        <button
          onClick={doSend}
          disabled={busy !== null}
          className="w-full rounded-bouton bg-framboise-500 py-3.5 text-[14px] font-bold text-white transition hover:bg-framboise-600 disabled:opacity-50"
        >
          {busy === "send" ? (
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="animate-spin" size={16} /> Envoi en cours…
            </span>
          ) : (
            "Programmer l'envoi"
          )}
        </button>

        <button
          onClick={doTest}
          disabled={busy !== null}
          className="w-full rounded-bouton border border-encre-200 py-3 text-[13px] font-bold text-encre-600 transition hover:bg-encre-50 disabled:opacity-50"
        >
          <Send size={14} className="mb-0.5 mr-1.5 inline" /> M'envoyer un test
        </button>

        {progress && (
          <div className="rounded-carte bg-green-50 p-4 ring-1 ring-green-200">
            <p className="text-[12px] text-green-800">
              Envoyés : {progress.sent} · Échecs : {progress.failed} · Restants : {Math.max(0, progress.remaining)}
            </p>
          </div>
        )}

        {busy === "send" && (
          <button
            onClick={() => { stopRef.current = true; }}
            className="w-full rounded-bouton border border-framboise-500 py-2.5 text-[13px] font-bold text-framboise-500 transition hover:bg-framboise-500/5"
          >
            Arrêter après ce lot
          </button>
        )}

        {/* Promo warning */}
        <div className="rounded-carte border border-champagne-500/30 bg-champagne-500/10 p-4">
          <p className="text-[12px] text-champagne-700">
            <strong className="mr-1">⚠</strong>
            Le code MONINVIT40 expire le 30 novembre : un envoi programmé après cette date sera bloqué.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Shared UI --- */

function TogglePill({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 rounded-pilule transition ${checked ? "bg-green-500" : "bg-encre-200"}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-all ${checked ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start gap-3">
      <TogglePill checked={checked} onChange={onChange} />
      <div>
        <p className="text-[13px] font-bold">{label}</p>
        <p className="text-[12px] text-encre-400">{hint}</p>
      </div>
    </div>
  );
}

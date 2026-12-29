import { useWedding } from "@/lib/wedding-store";
import { trackEvent } from "@/lib/analytics";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  BookOpen,
  Check,
  ChevronLeft,
  Clock,
  Info,
  LayoutGrid,
  Loader2,
  Lock,
  Mic,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEditorEvent } from "@/lib/event-editor-context";
import { eventKey, offerQuery } from "@/lib/event-queries";
import { formatPrice } from "@/lib/offer.functions";
import {
  previewOfferCode,
  publishEventNow,
  redeemOfferCode,
  startOfferCheckout,
} from "@/lib/offers.functions";
import { safeReturnTo, tierRank, type OfferTier } from "@/lib/offers";
import { Columns } from "@/components/app/desktop-columns";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";
import { useIsDesktop } from "@/hooks/use-desktop";

interface OffreSearch {
  /** L'offre à présélectionner. */
  target?: OfferTier;
  /** `publish` : l'utilisateur vient publier, la mise en ligne suit l'achat. */
  intent?: "publish";
  /** Où revenir ensuite : un chemin de l'espace connecté. */
  from?: string;
}

export const Route = createFileRoute("/app/e/$id/offre")({
  head: () => ({ meta: [{ title: "Offre — MonInvit" }] }),
  validateSearch: (s: Record<string, unknown>): OffreSearch => ({
    target: s.target === "standard" || s.target === "premium" ? s.target : undefined,
    intent: s.intent === "publish" ? "publish" : undefined,
    from: typeof s.from === "string" ? s.from : undefined,
  }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(offerQuery(params.id));
  },
  component: OffrePage,
});

const cleanSlug = (v: string) =>
  v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 60);

const longDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    : null;

/** 21 jours se disent « 3 sem. » ; le reste reste en jours. */
const duration = (days: number) => (days >= 7 && days % 7 === 0 ? `${days / 7} sem.` : `${days} j`);

function OffrePage() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const { reload } = useEditorEvent();
  const { refreshActiveWedding } = useWedding();
  const router = useRouter();
  const desktop = useIsDesktop();
  const queryClient = useQueryClient();
  const { data: o, isPending, error: loadError } = useQuery(offerQuery(id));

  const owned = o?.tier ?? null;
  const [picked, setPicked] = useState<OfferTier | null>(search.target ?? null);
  // Une offre déjà acquise ne se rachète pas : Premium acquis, Premium reste choisi.
  const choice: OfferTier = owned === "premium" ? "premium" : (picked ?? owned ?? "premium");

  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  useEffect(() => {
    if (o && !slugTouched) setSlug(o.slug || o.suggestedSlug);
  }, [o, slugTouched]);

  const [codeOpen, setCodeOpen] = useState(false);
  const [code, setCode] = useState("");
  const [codeQuote, setCodeQuote] = useState<{
    code: string;
    standard: number;
    premium: number;
  } | null>(null);
  const [busy, setBusy] = useState<null | "code" | "action">(null);
  const [error, setError] = useState<string | null>(null);

  const back = safeReturnTo(search.from, `/app/e/${id}/accueil`);

  const owns = (t: OfferTier) => tierRank(owned) >= tierRank(t);
  /** Ce que l'utilisateur paiera pour une offre, ou `null` s'il n'a rien à payer. */
  const priceOf = (t: OfferTier): number | null => {
    if (!o || owns(t)) return null;
    if (owned === "standard") return o.upgradePrice;
    return codeQuote ? codeQuote[t] : o.prices[t];
  };
  /** L'utilisateur vient publier, ou l'offre voulue est déjà à lui. */
  const publishing = (t: OfferTier) =>
    !!o && !o.isPublished && (search.intent === "publish" || owns(t));

  const done = async (to: string) => {
    await queryClient.invalidateQueries({ queryKey: eventKey(id) });
    // Le reste du site doit savoir que la page est en ligne (wizard, éditeur).
    refreshActiveWedding();
    reload();
    router.history.push(to);
  };

  const applyCode = async () => {
    if (!code.trim()) return;
    setBusy("code");
    setError(null);
    try {
      setCodeQuote(await previewOfferCode({ data: { eventId: id, code: code.trim() } }));
    } catch (e) {
      setCodeQuote(null);
      setError(e instanceof Error ? e.message : "Code invalide.");
    } finally {
      setBusy(null);
    }
  };

  const act = async (target: OfferTier = choice) => {
    if (!o) return;
    setBusy("action");
    setError(null);
    const wantsPublish = publishing(target);
    const price = priceOf(target);
    const publishSlug = wantsPublish ? slug.replace(/-+$/, "") || null : null;
    try {
      if (owns(target)) {
        const out = await publishEventNow({ data: { eventId: id, slug: publishSlug } });
        await done(out.slug ? `/app/e/${id}/en-ligne` : back);
        return;
      }
      if (price === 0 && codeQuote) {
        const out = await redeemOfferCode({
          data: {
            eventId: id,
            code: codeQuote.code,
            target,
            publishAfter: wantsPublish,
            slug: publishSlug,
          },
        });
        await done(
          out.published && wantsPublish ? `/app/e/${id}/en-ligne?montant=0&offre=${target}` : back,
        );
        return;
      }
      const buy = { offer: target, value: price ?? undefined, currency: "XOF" as const };
      if (target === "premium") trackEvent("premium_activation_started", buy);
      const out = await startOfferCheckout({
        data: {
          eventId: id,
          target,
          publishAfter: wantsPublish,
          slug: publishSlug,
          returnTo: wantsPublish ? `/app/e/${id}/en-ligne?offre=${target}` : back,
          promoCode: codeQuote?.code ?? null,
          callbackUrl: `${window.location.origin}/payment/callback`,
        },
      });
      if (out.status === "redirect") {
        trackEvent("begin_checkout", {
          ...buy,
          items: [
            { item_id: target, item_name: `Offre ${target}`, price: price ?? 0, quantity: 1 },
          ],
        });
        window.location.assign(out.url);
        return;
      }
      setError("Le paiement en ligne n'est pas encore ouvert.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(null);
    }
  };

  if (isPending) return <OffreSkeleton />;
  if (!o) {
    return (
      <div className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
        <Header onBack={() => router.history.push(back)} title="Offre" />
        <p role="alert" className="mt-6 text-[15px] text-v3-muted">
          {loadError instanceof Error ? loadError.message : "Impossible de charger l'offre."}
        </p>
      </div>
    );
  }

  const mode: "first" | "upgrade" | "active" =
    owned === "premium" ? "active" : owned === "standard" ? "upgrade" : "first";
  const goBack = () => router.history.push(back);
  const slugField = (
    <SlugField
      slug={slug}
      onChange={(v) => {
        setSlugTouched(true);
        setSlug(v);
      }}
    />
  );
  const note = (
    <>
      {error && (
        <p role="alert" className="mt-4 text-[14px] font-semibold text-framboise-500">
          {error}
        </p>
      )}
    </>
  );

  /* ------------------------------------------------- Premium déjà actif --- */
  if (mode === "active") {
    const publishNow = publishing("premium");
    return (
      <Page>
        <Header onBack={goBack} title="Votre formule" />
        <div className="contents lg:mt-3 lg:block lg:max-w-3xl">
          <StatusCard
            label="Formule actuelle : Premium"
            detail={
              o.isPublished
                ? `En ligne jusqu'au ${longDate(o.onlineUntil)}`
                : "Tout est débloqué. Publiez quand vous êtes prêts."
            }
            pill="Premium acquis"
          />
          {desktop && <Included rows={featureRows(o.family, o.durations)} />}
          {publishNow && <div className="mt-5">{slugField}</div>}
          {note}
          <Dock plain>
            {publishNow ? (
              <PrimaryButton busy={busy === "action"} onClick={() => act("premium")}>
                Publier ma page
              </PrimaryButton>
            ) : (
              <button
                type="button"
                onClick={goBack}
                className="flex h-[54px] w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white lg:hidden"
              >
                Retour
              </button>
            )}
          </Dock>
        </div>
      </Page>
    );
  }

  /* -------------------------------- Standard acquis : changer de formule --- */
  if (mode === "upgrade") {
    const price = o.upgradePrice;
    const closed = price != null && price > 0 && !o.paymentsEnabled;
    const bd = o.upgradeBreakdown;
    const publishStandard = publishing("standard");
    const rows = featureRows(o.family, o.durations);
    const notes = (
      <>
        {closed && (
          <Note>
            Le paiement en ligne ouvre bientôt. Votre page reste enregistrée : vous pourrez passer
            en Premium dès son ouverture.
          </Note>
        )}
        {o.hasPendingPayment && o.paymentsEnabled && (
          <Note>
            Un paiement a déjà été commencé pour cet événement. S'il a abouti, l'offre s'activera
            d'elle-même dans quelques minutes.
          </Note>
        )}
        {note}
      </>
    );
    const dock = (
      <Dock>
        {bd && (
          <>
            <DockRow label="Premium" value={formatPrice(bd.premium) ?? ""} />
            <DockRow
              label="Standard déjà acquis"
              value={`− ${formatPrice(bd.standardAcquired) ?? ""}`}
            />
          </>
        )}
        <div className="mt-2 mb-3 flex items-baseline justify-between border-t border-dashed border-v3-border-soft pt-2 lg:mt-3 lg:mb-5 lg:border-solid lg:border-white/15 lg:pt-4">
          <span className="font-bold">À payer</span>
          <b className="text-[24px] tracking-tight">{formatPrice(price) ?? "—"}</b>
        </div>
        <PrimaryButton busy={busy === "action"} disabled={closed} onClick={() => act("premium")}>
          {closed ? "Paiement bientôt disponible" : "Passer à Premium"}
        </PrimaryButton>
        {publishStandard && (
          <button
            type="button"
            onClick={() => act("standard")}
            disabled={busy !== null}
            className="mt-2 flex h-11 w-full items-center justify-center text-[14px] font-bold underline underline-offset-4 disabled:opacity-50"
          >
            Publier en Standard
          </button>
        )}
        {o.paymentsEnabled && (
          <SecureLine text="Activation immédiate · paiement sécurisé par Paystack" />
        )}
      </Dock>
    );
    return (
      <Page>
        <Header onBack={goBack} title="Changer de formule" />
        <Columns
          desktop={desktop}
          label="Récapitulatif"
          aside={
            <div>
              {dock}
              {notes}
            </div>
          }
          className="lg:mt-3"
        >
          <StatusCard
            label="Formule actuelle : Standard"
            detail={
              o.isPublished ? `En ligne jusqu'au ${longDate(o.onlineUntil)}` : "Pas encore publiée"
            }
            pill="Standard acquis"
          />

          <div className="mt-3 text-center lg:mt-6 lg:text-left">
            <span className="inline-flex h-[26px] items-center gap-1.5 rounded-pilule bg-v3-ink px-2.5 text-[12px] font-bold text-v3-gold">
              <Sparkles size={13} strokeWidth={2.2} aria-hidden="true" />
              Premium
            </span>
          </div>
          <h2 className="mt-2 text-center text-[24px] leading-[1.15] font-bold tracking-tight lg:text-left">
            Tout débloquer pour
            <br className="lg:hidden" /> votre événement
          </h2>

          <Included rows={rows} />

          <p className="mt-3 flex items-center gap-2 text-[12.5px] text-[#4A423E]">
            <ShieldCheck
              size={15}
              strokeWidth={2}
              className="shrink-0 text-[#1F8A55]"
              aria-hidden="true"
            />
            Votre page, votre lien et vos réponses sont conservés.
          </p>

          {!o.isPublished && <div className="mt-5">{slugField}</div>}
          {!desktop && notes}

          {!desktop && dock}
        </Columns>
      </Page>
    );
  }

  /* ------------------------------------ Premier achat : choisir l'offre --- */
  const price = priceOf(choice);
  const wantsPublish = publishing(choice);
  const closed = price != null && price > 0 && !o.paymentsEnabled;
  const showPremiumLoss =
    choice === "standard" && o.premiumItems.length > 0 && (wantsPublish || o.isPublished);
  const stdDur = duration(o.durations.standardDaysAfterEvent);

  let cta: string;
  if (price === 0) cta = wantsPublish ? "Activer et publier" : "Activer avec le code";
  else cta = wantsPublish ? "Payer et publier ma page" : `Payer ${formatPrice(price)}`;

  const table = (
    <div className="mt-3.5 rounded-[24px] border border-v3-border bg-white px-3.5 pt-3.5 pb-1 lg:mt-4 lg:p-6">
      <h2 className="mb-3 hidden text-[19px] font-bold tracking-tight lg:block">
        Ce qui est inclus
      </h2>
      <table className="w-full border-collapse text-[13.5px] lg:text-[14.5px]">
        <thead>
          <tr>
            <th className="pb-2 text-left text-[12px] font-bold text-v3-muted">Fonctionnalités</th>
            <th
              className={`w-[84px] rounded-t-[12px] lg:w-[88px] xl:w-[132px] px-1 pt-2 pb-2 text-center text-[13px] ${choice === "standard" ? "bg-[#F3EFEB]" : ""}`}
            >
              Standard
            </th>
            <th
              className={`w-[84px] rounded-t-[12px] lg:w-[88px] xl:w-[132px] px-1 pt-2 pb-2 text-center text-[13px] text-framboise-500 ${choice === "premium" ? "bg-[#FFF1F4]" : ""}`}
            >
              Premium
            </th>
          </tr>
        </thead>
        <tbody>
          {compareRows(o.durations, stdDur).map((r) => (
            <tr key={r.label} className="border-t border-[#F1ECE8]">
              <td className="py-2.5 pr-2 leading-tight lg:py-3.5 lg:font-medium">{r.label}</td>
              <td className={`text-center ${choice === "standard" ? "bg-[#F3EFEB]" : ""}`}>
                <Cell value={r.standard} />
              </td>
              <td className={`text-center ${choice === "premium" ? "bg-[#FFF1F4]" : ""}`}>
                <Cell value={r.premium} premium />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const tiles = (
    <div
      role="radiogroup"
      aria-label="Offre"
      className="mt-3.5 grid grid-cols-2 gap-2.5 lg:mt-0 lg:gap-4"
    >
      <OfferTile
        tier="premium"
        selected={choice === "premium"}
        onSelect={() => setPicked("premium")}
        price={formatPrice(codeQuote ? codeQuote.premium : o.prices.premium)}
        was={
          codeQuote && codeQuote.premium !== o.prices.premium ? formatPrice(o.prices.premium) : null
        }
        sub={`En ligne ${o.durations.premiumMonthsOnline} mois`}
        promo={o.promoLabels.premium}
      />
      <OfferTile
        tier="standard"
        selected={choice === "standard"}
        onSelect={() => setPicked("standard")}
        price={formatPrice(codeQuote ? codeQuote.standard : o.prices.standard)}
        was={
          codeQuote && codeQuote.standard !== o.prices.standard
            ? formatPrice(o.prices.standard)
            : null
        }
        sub={`En ligne ${stdDur} après l'événement`}
        promo={o.promoLabels.standard}
      />
    </div>
  );
  const codeField = (
    <div className="mt-5 lg:mt-4">
      {!codeOpen ? (
        <button
          type="button"
          onClick={() => setCodeOpen(true)}
          className="flex h-11 items-center text-[14px] font-bold underline underline-offset-4"
        >
          J'ai un code
        </button>
      ) : (
        <div>
          <label htmlFor="code" className="text-[14px] font-bold">
            Votre code
          </label>
          <div className="mt-2 flex gap-2">
            <input
              id="code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setCodeQuote(null);
              }}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="h-[50px] min-w-0 flex-1 rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[16px] font-semibold tracking-wide outline-none focus:border-v3-ink"
            />
            <button
              type="button"
              onClick={applyCode}
              disabled={busy !== null || !code.trim()}
              className="flex h-[50px] items-center rounded-pilule border-[1.5px] border-v3-ink bg-white px-5 text-[14px] font-bold disabled:opacity-50"
            >
              {busy === "code" ? <Loader2 size={16} className="animate-spin" /> : "Appliquer"}
            </button>
          </div>
          {codeQuote && (
            <p className="mt-1.5 text-[12.5px] font-semibold text-[#1F8A55]">
              Code {codeQuote.code} appliqué.
            </p>
          )}
        </div>
      )}
    </div>
  );
  const notes = (
    <>
      {o.hasPendingPayment && o.paymentsEnabled && (
        <Note>
          Un paiement a déjà été commencé pour cet événement. S'il a abouti, l'offre s'activera
          d'elle-même dans quelques minutes.
        </Note>
      )}
      {closed && (
        <Note>
          Le paiement en ligne ouvre bientôt. Votre page reste enregistrée : vous pourrez la publier
          dès son ouverture. Si vous avez un code, il fonctionne déjà.
        </Note>
      )}
      {note}
    </>
  );
  const dock = (
    <Dock>
      {desktop && (
        <>
          <DockRow
            label={`Offre ${choice === "premium" ? "Premium" : "Standard"}`}
            value={formatPrice(o.prices[choice]) ?? "—"}
          />
          {codeQuote && price !== null && price < o.prices[choice] && (
            <DockRow
              label={`Code ${codeQuote.code}`}
              value={`− ${formatPrice(o.prices[choice] - price)}`}
            />
          )}
        </>
      )}
      <div className="mt-0.5 mb-2.5 flex items-baseline justify-between lg:mt-3 lg:mb-5 lg:border-t lg:border-white/15 lg:pt-4">
        <span className="font-semibold text-v3-muted lg:text-white">
          Total<span className="lg:hidden"> · {choice === "premium" ? "Premium" : "Standard"}</span>
        </span>
        <b className="text-[22px] tracking-tight lg:text-[28px]">{formatPrice(price) ?? "—"}</b>
      </div>
      <PrimaryButton busy={busy === "action"} disabled={closed} onClick={() => act(choice)}>
        {closed ? "Paiement bientôt disponible" : cta}
      </PrimaryButton>
      {o.paymentsEnabled && <SecureLine text="Paiement sécurisé par Paystack · reçu par e-mail" />}
    </Dock>
  );

  return (
    <Page>
      <Header
        onBack={goBack}
        title={wantsPublish ? "Publier" : "Offre"}
        long={wantsPublish ? "Publier ma page" : "Choisissez votre offre"}
        sub="Paiement unique · votre lien ne change pas"
      />
      {!desktop && (
        <>
          <h2 className="mt-1 text-center text-[26px] leading-[1.1] font-bold tracking-tight">
            Choisissez votre offre
          </h2>
          <p className="mt-1 text-center text-[13px] text-v3-muted">
            Paiement unique · votre lien ne change pas
          </p>
        </>
      )}
      <Columns
        desktop={desktop}
        label="Récapitulatif"
        aside={
          <div>
            {dock}
            {codeField}
            {notes}
          </div>
        }
        className="lg:mt-5"
      >
        {!desktop && table}
        {tiles}
        {showPremiumLoss && (
          <Note>
            Votre page utilise des éléments Premium : {o.premiumItems.join(", ")}. En Standard, la
            page en ligne ne les affichera pas. Vous pourrez passer en Premium plus tard.
          </Note>
        )}
        {wantsPublish && <div className="mt-5">{slugField}</div>}
        {desktop && table}
        {!desktop && codeField}
        {!desktop && notes}
        {!desktop && dock}
      </Columns>
    </Page>
  );
}

/* ------------------------------------------------------------- contenu --- */

type Durations = {
  standardDaysAfterEvent: number;
  premiumMonthsOnline: number;
  standardGuestCap?: number | null;
};

function compareRows(d: Durations, stdDur: string) {
  const cap = d.standardGuestCap ? String(d.standardGuestCap) : "Illimité";
  return [
    { label: "Page d'invitation", standard: true, premium: true },
    { label: "Confirmations de présence", standard: true, premium: true },
    { label: "Nombre d'invités", standard: cap, premium: "Illimité" },
    { label: "Thèmes premium", standard: false, premium: true },
    { label: "Livre d'or numérique", standard: false, premium: true },
    { label: "Plan de table et accueil", standard: false, premium: true },
    { label: "Budget et planning", standard: false, premium: true },
    { label: "Durée en ligne", standard: stdDur, premium: `${d.premiumMonthsOnline} mois` },
  ] as Array<{ label: string; standard: boolean | string; premium: boolean | string }>;
}

function featureRows(family: string, d: Durations) {
  const rows = [
    { icon: Sparkles, title: "Thèmes premium", sub: "Changez de thème quand vous voulez" },
    family === "entreprise"
      ? {
          icon: Mic,
          title: "Intervenants et partenaires",
          sub: "Programme, avantages et logos de vos partenaires",
        }
      : { icon: BookOpen, title: "Livre d'or numérique", sub: "Les mots de vos invités, gardés" },
    { icon: LayoutGrid, title: "Plan de table et accueil", sub: "Placement et contrôle le jour J" },
    { icon: BarChart3, title: "Budget et planning", sub: "Dépenses et tâches au même endroit" },
    {
      icon: Clock,
      title: `En ligne ${d.premiumMonthsOnline} mois`,
      sub: `Au lieu de ${duration(d.standardDaysAfterEvent)} après l'événement`,
    },
  ];
  return rows;
}

/* ---------------------------------------------------------- composants --- */

/** Ce que Premium apporte, ligne par ligne. */
function Included({ rows }: { rows: ReturnType<typeof featureRows> }) {
  return (
    <ul className="mt-3 rounded-[24px] border border-v3-border bg-white px-4 py-1 lg:mt-4 lg:px-6 lg:py-2 [&>*+*]:border-t [&>*+*]:border-[#F1ECE8]">
      {rows.map((r) => (
        <li key={r.title} className="flex items-center gap-3 py-2 lg:gap-4 lg:py-3.5">
          <span className="grid size-[38px] shrink-0 place-items-center rounded-[12px] bg-[#FDE8EE] text-framboise-500">
            <r.icon size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-[14.5px] leading-tight">{r.title}</b>
            <span className="text-[12.5px] text-v3-muted">{r.sub}</span>
          </span>
          <Check
            size={16}
            strokeWidth={2.6}
            className="shrink-0 text-framboise-500"
            aria-label="inclus"
          />
        </li>
      ))}
    </ul>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col px-5 pt-2 lg:block lg:min-h-0 lg:px-8 lg:pt-4 lg:pb-12 xl:px-10">
      {children}
    </div>
  );
}

/**
 * Prix, action principale, mention de sécurité : collés en bas de l'écran sur
 * mobile, dans une carte de la colonne de droite sur ordinateur.
 */
function Dock({
  children,
  plain = false,
}: {
  children: React.ReactNode;
  /** Sans prix à rappeler : le bouton seul, sur ordinateur. */
  plain?: boolean;
}) {
  const desktop = useIsDesktop();
  if (desktop && plain) return <div className="mt-6 max-w-sm">{children}</div>;
  if (desktop) {
    return (
      <section className="rounded-[26px] bg-v3-ink p-6 text-white">
        <h2 className="mb-4 text-[19px] font-bold tracking-tight">Récapitulatif</h2>
        {children}
      </section>
    );
  }
  return (
    <div className="mt-auto pt-6">
      <div className="sticky bottom-0 -mx-5 rounded-t-[28px] border-t border-v3-border bg-white px-5 pt-4 pb-[calc(22px+env(safe-area-inset-bottom))]">
        {children}
      </div>
    </div>
  );
}

function DockRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-1 flex justify-between text-[13px] text-v3-muted first:mt-0 lg:mt-2 lg:text-[14px] lg:text-white/70">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function PrimaryButton({
  children,
  onClick,
  busy,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || disabled}
      aria-disabled={busy || disabled}
      className="flex h-[54px] w-full items-center justify-center gap-2 rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
    >
      {busy && <Loader2 size={18} className="animate-spin" />}
      {children}
    </button>
  );
}

function SecureLine({ text }: { text: string }) {
  return (
    <p className="mt-2 text-center text-[11.5px] text-balance text-v3-muted lg:mt-3 lg:text-[12.5px] lg:text-white/70">
      <Lock
        size={12}
        strokeWidth={1.8}
        className="mr-1.5 inline-block align-[-1.5px]"
        aria-hidden="true"
      />
      {text}
    </p>
  );
}

function StatusCard({ label, detail, pill }: { label: string; detail: string; pill: string }) {
  return (
    <div className="mt-1.5 flex items-center gap-2.5 rounded-[18px] border border-v3-border bg-white px-3.5 py-3">
      <span className="size-2 shrink-0 rounded-full bg-[#1F8A55]" aria-hidden="true" />
      <span className="min-w-0 flex-1 text-[13px] leading-snug">
        <b>{label}</b>
        <br />
        <span className="text-v3-muted">{detail}</span>
      </span>
      <span className="inline-flex h-[26px] shrink-0 items-center rounded-pilule bg-[#F3EFEB] px-2.5 text-[12px] font-bold text-v3-muted">
        {pill}
      </span>
    </div>
  );
}

function SlugField({ slug, onChange }: { slug: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor="slug" className="text-[14px] font-bold">
        Le lien de votre page
      </label>
      <div className="mt-2 flex h-[54px] items-center rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 focus-within:border-v3-ink">
        <span className="shrink-0 text-[15px] text-v3-muted">moninvit.com/e/</span>
        <input
          id="slug"
          value={slug}
          onChange={(e) => onChange(cleanSlug(e.target.value))}
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-[16px] font-semibold outline-none"
        />
      </div>
      <p className="mt-1.5 text-[12.5px] text-v3-muted">
        Si ce lien est déjà pris, un numéro y sera ajouté.
      </p>
    </div>
  );
}

function Cell({ value, premium }: { value: boolean | string; premium?: boolean }) {
  if (value === true)
    return (
      <Check
        size={15}
        strokeWidth={2.6}
        aria-label="inclus"
        className={`mx-auto ${premium ? "text-framboise-500" : "text-[#1F8A55]"}`}
      />
    );
  if (value === false)
    return (
      <span
        role="img"
        aria-label="non inclus"
        className="mx-auto block h-0.5 w-3 rounded bg-v3-border-soft"
      />
    );
  return <b className={`text-[12px] ${premium ? "text-framboise-500" : ""}`}>{value}</b>;
}

function OfferTile({
  tier,
  selected,
  onSelect,
  price,
  was,
  sub,
  promo,
}: {
  tier: OfferTier;
  selected: boolean;
  onSelect: () => void;
  price: string | null;
  was?: string | null;
  sub: string;
  promo?: string | null;
}) {
  const premium = tier === "premium";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`relative flex min-h-[112px] flex-col items-start gap-0.5 rounded-[20px] border-2 p-3.5 text-left transition lg:rounded-[26px] lg:p-5 xl:p-6 ${
        selected ? "border-v3-ink bg-white" : "border-v3-border bg-[#FBF9F7]"
      }`}
    >
      {selected && (
        <span className="absolute right-2.5 bottom-2.5 xl:top-5 xl:right-5 xl:bottom-auto grid size-5 place-items-center rounded-full bg-v3-ink text-white">
          <Check size={13} strokeWidth={3} aria-hidden="true" />
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <b className="text-[15px] lg:text-[16px]">{premium ? "Premium" : "Standard"}</b>
        {premium && (
          <span className="inline-flex h-5 items-center rounded-pilule bg-[#FDE8EE] px-[7px] text-[10px] font-bold text-framboise-500">
            Conseillé
          </span>
        )}
      </span>
      <span className="mt-0.5">
        {was && <s className="mr-1.5 text-[13px] text-v3-muted">{was}</s>}
        <b
          className={`text-[23px] tracking-tight lg:text-[34px] lg:leading-[42px] ${selected ? "" : "text-v3-muted"}`}
        >
          {price}
        </b>
      </span>
      <span className="text-[12px] text-v3-muted lg:text-[13.5px]">{sub}</span>
      {promo && <span className="text-[12px] font-semibold text-v3-muted">{promo}</span>}
    </button>
  );
}

function Header({
  onBack,
  title,
  long = title,
  sub,
}: {
  onBack: () => void;
  title: string;
  /** Titre et sous-titre sur ordinateur, où la place ne manque pas. */
  long?: string;
  sub?: string;
}) {
  return (
    <div className="flex h-[52px] items-center gap-3 lg:h-auto lg:min-h-[60px] lg:gap-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Retour"
        className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
      >
        <ChevronLeft size={20} strokeWidth={1.8} />
      </button>
      <div className="min-w-0 flex-1 text-center lg:text-left">
        <h1 className="text-[16px] font-bold lg:text-[30px] lg:leading-9 lg:tracking-tight">
          <span className="lg:hidden">{title}</span>
          <span className="hidden lg:inline">{long}</span>
        </h1>
        {sub && <p className="hidden text-[14.5px] text-v3-muted lg:block">{sub}</p>}
      </div>
      <span className="w-11 shrink-0 lg:hidden" aria-hidden="true" />
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex gap-2.5 rounded-[18px] bg-white px-4 py-3 text-[13.5px] leading-relaxed text-v3-ink">
      <Info size={17} strokeWidth={2} className="mt-0.5 shrink-0 text-v3-muted" />
      <span>{children}</span>
    </p>
  );
}

function OffreSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2 lg:px-8 lg:pt-4 xl:px-10">
      <div className="flex h-16 items-center gap-3">
        <Bone className="size-11 rounded-pilule" />
        <Bone className="h-4 w-16" />
      </div>
      <Bone className="mt-2 h-8 w-3/4" />
      <Bone className="mt-3 h-4 w-full" />
      <Bone className="mt-6 h-[170px] w-full rounded-feuille" />
      <Bone className="mt-3 h-[170px] w-full rounded-feuille" />
    </SkeletonRegion>
  );
}

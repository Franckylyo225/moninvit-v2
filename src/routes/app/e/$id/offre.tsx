import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronLeft, Info, Loader2 } from "lucide-react";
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
import { GoldDot } from "@/components/organisation/ui";
import { Bone, SkeletonRegion } from "@/components/app/skeletons";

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

function OffrePage() {
  const { id } = Route.useParams();
  const search = Route.useSearch();
  const { reload } = useEditorEvent();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: o, isPending, error: loadError } = useQuery(offerQuery(id));

  const owned = o?.tier ?? null;
  const [picked, setPicked] = useState<OfferTier | null>(search.target ?? null);
  // Une offre déjà acquise ne se rachète pas : Premium acquis, Premium reste choisi.
  const choice: OfferTier = owned === "premium" ? "premium" : (picked ?? owned ?? "premium");
  const ownsChoice = tierRank(owned) >= tierRank(choice);

  const wantsPublish = !!o && !o.isPublished && (search.intent === "publish" || ownsChoice);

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

  /** Ce que l'utilisateur paiera pour l'offre choisie, ou `null` s'il n'a rien à payer. */
  const price = useMemo(() => {
    if (!o || ownsChoice) return null;
    if (owned === "standard") return o.upgradePrice;
    return codeQuote ? codeQuote[choice] : o.prices[choice];
  }, [o, ownsChoice, owned, codeQuote, choice]);

  const done = async (to: string) => {
    await queryClient.invalidateQueries({ queryKey: eventKey(id) });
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

  const act = async () => {
    if (!o) return;
    setBusy("action");
    setError(null);
    const publishSlug = wantsPublish ? slug.replace(/-+$/, "") || null : null;
    try {
      if (ownsChoice) {
        const out = await publishEventNow({ data: { eventId: id, slug: publishSlug } });
        await done(out.slug ? `/app/e/${id}/partage` : back);
        return;
      }
      if (price === 0 && codeQuote) {
        const out = await redeemOfferCode({
          data: {
            eventId: id,
            code: codeQuote.code,
            target: choice,
            publishAfter: wantsPublish,
            slug: publishSlug,
          },
        });
        await done(out.published && wantsPublish ? `/app/e/${id}/partage` : back);
        return;
      }
      const out = await startOfferCheckout({
        data: {
          eventId: id,
          target: choice,
          publishAfter: wantsPublish,
          slug: publishSlug,
          returnTo: wantsPublish ? `/app/e/${id}/partage` : back,
          promoCode: codeQuote?.code ?? null,
          callbackUrl: `${window.location.origin}/payment/callback`,
        },
      });
      if (out.status === "redirect") {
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
      <div className="px-5 pt-2">
        <Header onBack={() => router.history.push(back)} title="Offre" />
        <p role="alert" className="mt-6 text-[15px] text-v3-muted">
          {loadError instanceof Error ? loadError.message : "Impossible de charger l'offre."}
        </p>
      </div>
    );
  }

  const premiumActive = owned === "premium";
  const title = premiumActive
    ? "Premium est actif"
    : owned === "standard"
      ? wantsPublish && choice === "standard"
        ? "Publier votre page"
        : "Passer en Premium"
      : "Choisissez votre offre";
  const lead = premiumActive
    ? o.isPublished
      ? `Votre page est en ligne jusqu'au ${longDate(o.onlineUntil)}.`
      : "Tout est débloqué pour cet événement. Publiez quand vous êtes prêts."
    : owned === "standard"
      ? "Standard est acquis pour cet événement. Premium ne coûte que la différence."
      : "Paiement unique, pour cet événement. La mise en ligne est incluse.";

  const showPremiumLoss =
    choice === "standard" && o.premiumItems.length > 0 && (wantsPublish || o.isPublished);
  const paymentClosed = price != null && price > 0 && !o.paymentsEnabled;

  let cta: string | null;
  if (ownsChoice) cta = wantsPublish ? "Publier ma page" : null;
  else if (price === 0) cta = wantsPublish ? "Activer et publier" : "Activer avec le code";
  else {
    const p = formatPrice(price);
    cta = wantsPublish ? `Payer ${p} et publier` : `Payer ${p}`;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="px-5 pt-2 pb-6">
        <Header onBack={() => router.history.push(back)} title="Offre" />

        <h2 className="mt-2 text-[28px] leading-[1.1] font-bold tracking-tight">{title}</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-v3-muted">{lead}</p>

        {/* Les deux offres */}
        <div role="radiogroup" aria-label="Offre" className="mt-5 flex flex-col gap-3">
          <OfferCard
            tier="standard"
            selected={choice === "standard"}
            owned={owned === "standard"}
            disabled={premiumActive}
            onSelect={() => setPicked("standard")}
            price={owned ? null : formatPrice(codeQuote ? codeQuote.standard : o.prices.standard)}
            was={
              codeQuote && codeQuote.standard !== o.prices.standard
                ? formatPrice(o.prices.standard)
                : null
            }
            promo={o.promoLabels.standard}
            points={[
              "Votre page, personnalisée",
              "Invités et confirmations de présence",
              "Partage par lien, WhatsApp et QR code",
              "Statistiques de visite et de réponses",
              `En ligne jusqu'à ${o.durations.standardDaysAfterEvent} jours après l'événement`,
            ]}
          />
          <OfferCard
            tier="premium"
            selected={choice === "premium"}
            owned={premiumActive}
            onSelect={() => setPicked("premium")}
            price={
              premiumActive
                ? null
                : owned === "standard"
                  ? formatPrice(o.upgradePrice)
                  : formatPrice(codeQuote ? codeQuote.premium : o.prices.premium)
            }
            priceNote={owned === "standard" ? "la différence avec Standard" : null}
            was={
              codeQuote && codeQuote.premium !== o.prices.premium
                ? formatPrice(o.prices.premium)
                : null
            }
            promo={owned ? null : o.promoLabels.premium}
            points={[
              "Tout ce que Standard comprend",
              "Thèmes, sections et effets Premium",
              "Plan de table et accueil des invités",
              "Budget, planning et livre d'or",
              `En ligne ${o.durations.premiumMonthsOnline} mois après la publication`,
            ]}
          />
        </div>

        {showPremiumLoss && (
          <Note>
            Votre page utilise des éléments Premium : {o.premiumItems.join(", ")}. En Standard, la
            page en ligne ne les affichera pas. Vous pourrez passer en Premium plus tard.
          </Note>
        )}

        {/* Lien public, à la publication */}
        {wantsPublish && (
          <div className="mt-5">
            <label htmlFor="slug" className="text-[14px] font-bold">
              Le lien de votre page
            </label>
            <div className="mt-2 flex h-[54px] items-center rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 focus-within:border-v3-ink">
              <span className="shrink-0 text-[15px] text-v3-muted">moninvit.com/e/</span>
              <input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(cleanSlug(e.target.value));
                }}
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold outline-none"
              />
            </div>
            <p className="mt-1.5 text-[12.5px] text-v3-muted">
              Si ce lien est déjà pris, un numéro y sera ajouté.
            </p>
          </div>
        )}

        {/* Code d'accès, au premier achat seulement */}
        {!owned && (
          <div className="mt-5">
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
                    className="h-[50px] min-w-0 flex-1 rounded-[16px] border-[1.5px] border-v3-border-soft bg-white px-4 text-[15px] font-semibold tracking-wide outline-none focus:border-v3-ink"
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
        )}

        {o.hasPendingPayment && !ownsChoice && o.paymentsEnabled && (
          <Note>
            Un paiement a déjà été commencé pour cet événement. S'il a abouti, l'offre s'activera
            d'elle-même dans quelques minutes.
          </Note>
        )}

        {paymentClosed && (
          <Note>
            Le paiement en ligne ouvre bientôt. Votre page reste enregistrée : vous pourrez la
            publier dès son ouverture. Si vous avez un code, il fonctionne déjà.
          </Note>
        )}

        {error && (
          <p role="alert" className="mt-4 text-[14px] font-semibold text-framboise-500">
            {error}
          </p>
        )}
      </div>

      {/* Action principale */}
      <div className="sticky bottom-0 mt-auto border-t border-v3-border bg-white/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur">
        {cta ? (
          <button
            type="button"
            onClick={act}
            disabled={busy !== null || paymentClosed}
            aria-disabled={busy !== null || paymentClosed}
            className="flex h-[56px] w-full items-center justify-center gap-2 rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {busy === "action" && <Loader2 size={18} className="animate-spin" />}
            {paymentClosed ? "Paiement bientôt disponible" : cta}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.history.push(back)}
            className="flex h-[56px] w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
          >
            Retour
          </button>
        )}
      </div>
    </div>
  );
}

function Header({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <div className="flex h-16 items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Retour"
        className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95"
      >
        <ChevronLeft size={20} strokeWidth={1.8} />
      </button>
      <h1 className="flex-1 text-[17px] font-bold">{title}</h1>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex gap-2.5 rounded-[18px] bg-v3-bg px-4 py-3 text-[13.5px] leading-relaxed text-v3-ink">
      <Info size={17} strokeWidth={2} className="mt-0.5 shrink-0 text-v3-muted" />
      <span>{children}</span>
    </p>
  );
}

function OfferCard({
  tier,
  selected,
  owned,
  disabled,
  onSelect,
  price,
  priceNote,
  was,
  promo,
  points,
}: {
  tier: OfferTier;
  selected: boolean;
  owned: boolean;
  disabled?: boolean;
  onSelect: () => void;
  price: string | null;
  priceNote?: string | null;
  was?: string | null;
  promo?: string | null;
  points: string[];
}) {
  const premium = tier === "premium";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={`w-full rounded-feuille bg-white px-4.5 py-4 text-left transition disabled:opacity-55 ${
        selected ? "border-2 border-v3-ink" : "border-2 border-v3-border"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`grid size-[22px] shrink-0 place-items-center rounded-pilule ${
            selected ? "bg-v3-ink text-white" : "border-2 border-v3-border-soft"
          }`}
        >
          {selected && <Check size={13} strokeWidth={3} />}
        </span>
        <b className="text-[18px] tracking-tight">{premium ? "Premium" : "Standard"}</b>
        {premium && <GoldDot size={20} />}
        <span className="ml-auto text-right">
          {owned ? (
            <span className="inline-flex h-[26px] items-center rounded-pilule bg-[#E6F6EC] px-2.5 text-[12px] font-bold text-[#1F8A55]">
              Acquise
            </span>
          ) : price ? (
            <>
              {was && <s className="mr-1.5 text-[13px] text-v3-muted">{was}</s>}
              <b className="text-[18px] tracking-tight">{price}</b>
            </>
          ) : null}
        </span>
      </div>
      {(priceNote || promo) && !owned && (
        <p className="mt-1 pl-[32px] text-[12.5px] font-semibold text-v3-muted">
          {priceNote ?? promo}
        </p>
      )}
      <ul className="mt-3 space-y-1.5 pl-[32px]">
        {points.map((p) => (
          <li key={p} className="text-[13.5px] leading-snug text-v3-muted">
            {p}
          </li>
        ))}
      </ul>
    </button>
  );
}

function OffreSkeleton() {
  return (
    <SkeletonRegion className="px-5 pt-2">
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

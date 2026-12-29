import { trackEvent } from "@/lib/analytics";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, X } from "lucide-react";
import { getPaymentStatus } from "@/lib/paystack.functions";
import { fbq } from "@/lib/facebook-pixel";
import { whatsappSupportUrl } from "@/lib/support-contact";

/**
 * Retour de paiement (maquette E5, puis E4 quand la page est publiée).
 *
 * Le prestataire renvoie ici avec une référence. On interroge le serveur
 * jusqu'à la confirmation : rien n'est affiché comme réussi avant. Une fois
 * confirmé, l'utilisateur repart là où il allait (l'écran « Votre page est en
 * ligne » s'il publiait).
 */
export const Route = createFileRoute("/payment/callback")({
  head: () => ({
    meta: [
      { title: "Confirmation du paiement — MonInvit" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PaymentCallbackPage,
});

/** Encaissé sans rien activer : pourquoi, dans les mots de l'organisateur. */
const REFUND: Record<string, { title: string; lead: string }> = {
  family_changed: {
    title: "Votre offre n'est pas activée",
    lead: "Le type de votre événement a changé pendant le paiement, et le prix n'est plus le même.",
  },
  already_owned: {
    title: "Cette offre était déjà active",
    lead: "Elle avait déjà été acquise pour cet événement, qui ne change pas.",
  },
  event_deleted: {
    title: "Cet événement n'existe plus",
    lead: "Il a été supprimé avant la confirmation du paiement.",
  },
};
const REFUND_DEFAULT = {
  title: "Votre offre n'est pas activée",
  lead: "Votre événement a changé pendant le paiement.",
};

type Phase = "loading" | "success" | "failed" | "pending";

interface OfferInfo {
  target: "standard" | "premium";
  returnTo: string;
  published: boolean;
}

function withParam(path: string, key: string, value: string | number) {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(String(value))}`;
}

function PaymentCallbackPage() {
  const statusFn = useServerFn(getPaymentStatus);
  const [phase, setPhase] = useState<Phase>("loading");
  const [reference, setReference] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [offer, setOffer] = useState<OfferInfo | null>(null);
  const [eventId, setEventId] = useState<string | null>(null);
  const [refund, setRefund] = useState(false);
  const [refundReason, setRefundReason] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const started = useRef(false);

  // Conversion : achat confirmé.
  useEffect(() => {
    if (phase === "success" && amount && !refund) {
      fbq("track", "Purchase", {
        value: amount / 655.957, // valeur approximative en EUR pour le pixel
        currency: "XOF",
        content_type: offer?.target ?? "publication",
      });
    }
  }, [phase, amount, offer, refund]);

  // Pour Google Analytics : une seule fois par paiement, même page rechargée.
  useEffect(() => {
    if (phase !== "success" || !reference || !amount || refund) return;
    const item = offer?.target ?? "publication";
    trackEvent(
      "purchase",
      {
        transaction_id: reference,
        value: amount,
        currency: "XOF",
        offer: offer?.target,
        published: offer?.published ?? false,
        items: [{ item_id: item, item_name: `Offre ${item}`, price: amount, quantity: 1 }],
      },
      reference,
    );
  }, [phase, amount, offer, reference, refund]);

  useEffect(() => {
    if (round === 0 && started.current) return;
    started.current = true;

    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference") || params.get("trxref");
    setReference(ref);
    if (!ref) {
      setPhase("failed");
      return;
    }

    let attempts = 0;
    const maxAttempts = 12;
    const delayFor = (n: number) => (n <= 3 ? 600 : n <= 6 ? 1200 : 2500);
    let timer: ReturnType<typeof setTimeout>;

    const poll = async () => {
      attempts++;
      try {
        const res = await statusFn({ data: { reference: ref } });
        if (res.found) {
          if (res.amountFcfa) setAmount(res.amountFcfa);
          if (res.offer) setOffer(res.offer);
          if (res.eventId) setEventId(res.eventId);
          setRefund(res.needsRefund);
          setRefundReason(res.refundReason);
          if (res.status === "success") {
            setPhase("success");
            return;
          }
          if (res.status === "failed" || res.status === "abandoned") {
            setPhase("failed");
            return;
          }
        }
      } catch {
        /* on réessaie */
      }
      if (attempts < maxAttempts) timer = setTimeout(poll, delayFor(attempts));
      // Pas de succès supposé : tant que le prestataire n'a pas confirmé, on le dit.
      else setPhase("pending");
    };

    poll();
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const back = offer?.returnTo ?? (eventId ? `/app/e/${eventId}/accueil` : "/app");
  const retry = eventId ? `/app/e/${eventId}/offre` : "/app";
  const goesOnline = phase === "success" && !!offer?.published && back.includes("/en-ligne");
  const next = goesOnline && amount ? withParam(back, "montant", amount) : back;

  // Confirmé : la page publiée s'ouvre tout de suite ; sinon un court message, puis retour.
  useEffect(() => {
    // À rembourser : le message doit être lu, rien ne s'enchaîne tout seul.
    if (phase !== "success" || refund) return;
    const t = setTimeout(() => window.location.replace(next), goesOnline ? 400 : 2500);
    return () => clearTimeout(t);
  }, [phase, next, goesOnline, refund]);

  const checkAgain = () => {
    setPhase("loading");
    setRound((r) => r + 1);
  };

  const offerName = offer?.target === "premium" ? "Premium" : "Standard";

  if (phase === "success" && refund) {
    const home = eventId ? `/app/e/${eventId}/accueil` : "/app";
    const paid = amount
      ? `Votre paiement de ${amount.toLocaleString("fr-FR")} F`
      : "Votre paiement";
    const text = REFUND[refundReason ?? ""] ?? REFUND_DEFAULT;
    return (
      <Screen
        closeTo={home}
        icon={<X size={32} strokeWidth={2.4} />}
        iconTone="error"
        title={text.title}
        lead={`${text.lead} ${paid} est à vous rembourser : écrivez-nous avec la référence ci-dessous.`}
        actions={
          <>
            <a
              href={whatsappSupportUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className={primary}
            >
              Demander le remboursement
            </a>
            <a href={home} className={secondary}>
              Revenir à mon événement
            </a>
          </>
        }
      >
        {reference && <ReferenceCard reference={reference} />}
      </Screen>
    );
  }

  if (phase === "success") {
    return (
      <Screen
        closeTo={next}
        icon={<Check size={34} strokeWidth={2.6} />}
        iconTone="done"
        title={offer?.published ? "Paiement confirmé" : `${offerName} est actif`}
        lead={
          offer?.published
            ? "Votre page est en ligne. Ouverture…"
            : "Le paiement est confirmé. Retour à votre événement…"
        }
        actions={
          <a href={next} className={primary}>
            Continuer
          </a>
        }
      />
    );
  }

  if (phase === "failed") {
    return (
      <Screen
        closeTo={back}
        icon={<X size={32} strokeWidth={2.4} />}
        iconTone="error"
        title="Le paiement n'a pas abouti"
        lead="Aucune offre n'a été activée et votre page est enregistrée telle quelle. Vous pouvez réessayer."
        actions={
          <>
            <a href={retry} className={primary}>
              Réessayer
            </a>
            <a href={back} className={secondary}>
              Revenir à mon événement
            </a>
            <HelpLine reference={reference} />
          </>
        }
      >
        {reference && <ReferenceCard reference={reference} />}
      </Screen>
    );
  }

  const waitingLong = phase === "pending";
  return (
    <Screen
      closeTo={back}
      icon={
        <span className="size-8 rounded-pilule border-[3px] border-framboise-500/25 border-t-framboise-500 motion-safe:animate-spin" />
      }
      iconTone="wait"
      eyebrow="Paiement"
      title={waitingLong ? "Confirmation en cours" : "Nous vérifions votre paiement"}
      lead={
        waitingLong
          ? "La confirmation prend plus de temps que d'habitude. Elle arrive souvent en quelques minutes : inutile de payer à nouveau."
          : "Gardez cette page ouverte, elle se met à jour d'elle-même."
      }
      actions={
        waitingLong ? (
          <>
            <button type="button" onClick={checkAgain} className={primary}>
              Vérifier le paiement
            </button>
            <a href={back} className={secondary}>
              Revenir à mon événement
            </a>
            <HelpLine reference={reference} />
          </>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-3.5 rounded-[24px] border border-v3-border bg-white p-[18px]">
        <Step n={1} done>
          Votre paiement a été transmis.
        </Step>
        <Step n={2} done={false}>
          Nous attendons la confirmation de votre opérateur.
        </Step>
        <Step n={3} done={false}>
          Dès qu'elle arrive, l'offre s'active
          {offer?.published ? " et votre page passe en ligne" : ""}.
        </Step>
        <div
          role="status"
          className="mt-1 flex items-center gap-2 rounded-pilule bg-v3-bg px-3.5 py-2 text-[13px] font-semibold text-v3-muted"
        >
          <span className="size-2 rounded-full bg-framboise-500 motion-safe:animate-pulse" />
          En attente · vérification automatique
        </div>
      </div>
      <p className="mt-4 text-center text-[13.5px] leading-[1.45] text-v3-muted">
        Votre page est enregistrée telle quelle. Si le paiement n'aboutit pas, vous pourrez
        réessayer.
      </p>
      {waitingLong && reference && (
        <div className="mt-4">
          <ReferenceCard reference={reference} />
        </div>
      )}
    </Screen>
  );
}

/* ---------------- Gabarit ---------------- */

const primary =
  "flex h-14 w-full items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]";
const secondary =
  "flex h-14 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold";

function Screen({
  closeTo,
  icon,
  iconTone,
  eyebrow,
  title,
  lead,
  children,
  actions,
}: {
  closeTo: string;
  icon: React.ReactNode;
  iconTone: "done" | "error" | "wait";
  eyebrow?: string;
  title: string;
  lead: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const tone =
    iconTone === "done"
      ? "bg-framboise-500 text-white shadow-[0_14px_34px_-12px_rgba(232,32,80,.6)]"
      : iconTone === "error"
        ? "bg-[#FBEAEA] text-[#B3261E]"
        : "bg-[#FCE6EC] text-framboise-500";
  return (
    <div className="v3-app mx-auto flex min-h-dvh max-w-[480px] flex-col bg-v3-bg px-5 pb-[max(24px,env(safe-area-inset-bottom))] font-site text-v3-ink">
      <div className="flex h-16 items-center justify-between">
        <span className="text-[12px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
          {eyebrow ?? ""}
        </span>
        <a
          href={closeTo}
          aria-label="Fermer"
          className="grid size-11 place-items-center rounded-pilule border border-v3-border bg-white"
        >
          <X size={20} strokeWidth={1.9} />
        </a>
      </div>
      <div className="flex flex-col items-center pt-4 text-center">
        <span
          aria-hidden="true"
          className={`grid size-[76px] place-items-center rounded-full ${tone}`}
        >
          {icon}
        </span>
        <h1
          aria-live="polite"
          className="mt-5 text-[28px] leading-[1.1] font-bold tracking-[-0.025em]"
        >
          {title}
        </h1>
        <p className="mt-2.5 text-[15.5px] leading-[1.45] text-v3-muted">{lead}</p>
      </div>
      {children && <div className="mt-7">{children}</div>}
      {actions && <div className="mt-auto flex flex-col gap-2.5 pt-8">{actions}</div>}
    </div>
  );
}

function Step({ n, done, children }: { n: number; done: boolean; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 text-[14.5px] leading-[1.45]">
      <span
        aria-hidden="true"
        className={`grid size-[26px] flex-none place-items-center rounded-full text-[13px] font-extrabold ${
          done ? "bg-framboise-500 text-white" : "bg-[#FCE6EC] text-framboise-500"
        }`}
      >
        {done ? <Check size={13} strokeWidth={3} /> : n}
      </span>
      <span className={done ? "text-v3-ink" : "text-[#4A423E]"}>{children}</span>
    </div>
  );
}

function ReferenceCard({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2.5 rounded-feuille border border-v3-border bg-white py-2 pr-2 pl-[18px]">
      <div className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-semibold text-v3-muted">
          Référence du paiement
        </span>
        <b className="block truncate font-mono text-[14px]">{reference}</b>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(reference);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* copie refusée */
          }
        }}
        aria-label={copied ? "Référence copiée" : "Copier la référence"}
        className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white"
      >
        {copied ? <Check size={19} strokeWidth={2} /> : <Copy size={19} strokeWidth={1.8} />}
      </button>
    </div>
  );
}

function HelpLine({ reference }: { reference: string | null }) {
  return (
    <p className="mt-1 text-center text-[13.5px] text-v3-muted">
      Un montant a été débité ?{" "}
      <a
        href={whatsappSupportUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="py-3 font-bold text-v3-ink underline underline-offset-[3px]"
      >
        Écrivez-nous
      </a>
      {reference ? " avec la référence." : "."}
    </p>
  );
}

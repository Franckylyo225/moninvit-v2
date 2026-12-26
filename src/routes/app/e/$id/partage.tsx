import { eventName, shareMessage, shareTitle } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Copy, Check, Download, QrCode } from "lucide-react";
import { toast } from "sonner";
import { useEditorEvent } from "@/lib/event-editor-context";
import { sharingQuery } from "@/lib/event-queries";
import { SharingSkeleton } from "@/components/app/skeletons";
import { BackLink } from "@/components/app/back-link";
import { AsideCard, Columns, pageClass } from "@/components/app/desktop-columns";
import { useIsDesktop } from "@/hooks/use-desktop";

export const Route = createFileRoute("/app/e/$id/partage")({
  head: () => ({ meta: [{ title: "Partage — MonInvit" }] }),
  loader: ({ context, params }) => {
    void context.queryClient.prefetchQuery(sharingQuery(params.id));
  },
  component: PartagePage,
});

function PartagePage() {
  const desktop = useIsDesktop();
  const { event } = useEditorEvent();
  const { id } = Route.useParams();

  const { data: sharing, isPending: loading } = useQuery(sharingQuery(id));
  const [copied, setCopied] = useState(false);

  const title = eventName(event.kind, event.partner1Name, event.partner2Name) || "Événement";

  const live = !!sharing?.isPublished && !!sharing?.slug;
  const slug = sharing?.slug || "votre-evenement";
  const publicUrl = `moninvit.com/e/${slug}`;
  const fullUrl = `https://${publicUrl}`;
  const names = [event.kind, event.partner1Name, event.partner2Name] as const;
  const shareText = shareMessage(...names, fullUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copie impossible. Sélectionnez le lien à la main.");
    }
  };

  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`;
  // `?&body=` est compris à la fois par iOS et Android.
  const smsLink = `sms:?&body=${encodeURIComponent(shareText)}`;
  const shareMore = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: shareText });
      } catch {
        /* partage annulé */
      }
    } else {
      await handleCopy();
      toast.success("Lien copié");
    }
  };

  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    if (!live) return;
    let alive = true;
    void import("qrcode").then(({ default: QRCode }) =>
      QRCode.toDataURL(fullUrl, {
        width: 1024,
        margin: 2,
        color: { dark: "#16110F", light: "#FFFFFF" },
      }).then((d) => {
        if (alive) setQr(d);
      }),
    );
    return () => {
      alive = false;
    };
  }, [live, fullUrl]);
  const downloadQr = () => {
    if (!qr) return;
    const a = document.createElement("a");
    a.href = qr;
    a.download = `qr-${slug}.png`;
    a.click();
  };

  if (loading) {
    return <SharingSkeleton />;
  }

  // À droite sur ordinateur, en bas de page sur mobile.
  const qrCard = (
    <div className="mt-3.5 flex items-center gap-4 rounded-feuille border border-v3-border bg-white p-4 lg:mt-0 lg:flex-col lg:items-stretch lg:rounded-[26px] lg:p-5">
      <div className="grid size-[126px] shrink-0 lg:aspect-square lg:h-auto lg:w-full place-items-center overflow-hidden rounded-[14px] border border-v3-border bg-white">
        {qr ? (
          <img src={qr} alt={`QR code de ${publicUrl}`} className="size-full" />
        ) : (
          <QrCode className="size-16 text-v3-border-soft" strokeWidth={1.4} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <b className="text-[16px]">QR code</b>
        <p className="mt-1 text-[13px] text-v3-muted">
          {live
            ? "Pour les faire-part papier ou l'accueil le jour J."
            : "Disponible dès la publication de votre page."}
        </p>
        <button
          type="button"
          onClick={downloadQr}
          disabled={!qr}
          className="mt-3 inline-flex h-11 items-center justify-center gap-1.5 lg:w-full rounded-pilule border border-v3-border-soft bg-white px-4 text-[14px] font-semibold transition active:scale-[0.97] disabled:opacity-40"
        >
          <Download size={16} strokeWidth={1.9} />
          Télécharger
        </button>
      </div>
    </div>
  );

  return (
    <div className={`${pageClass} pb-12`}>
      {/* Header */}
      <div className="flex h-16 items-center gap-3">
        <BackLink id={id} to="organisation" />
        <h1 className="flex-1 text-[26px] font-bold tracking-tight lg:flex-none lg:text-[30px]">
          Partager
        </h1>
        <span
          className={`inline-flex h-[26px] items-center gap-1.5 rounded-pilule px-2.5 text-[12px] font-bold ${
            sharing?.isPublished ? "bg-[#E6F6EC] text-[#1F8A55]" : "bg-v3-border text-v3-muted"
          }`}
        >
          {sharing?.isPublished && (
            <i className="inline-block size-[7px] rounded-pilule bg-[#1F8A55]" />
          )}
          {sharing?.isPublished ? "En ligne" : "Brouillon"}
        </span>
      </div>

      {/* Pas encore en ligne : le lien ne mène nulle part tant que la page n'est pas publiée. */}
      {sharing && !sharing.isPublished && (
        <div className="mt-1.5 mb-3 rounded-feuille border border-v3-border bg-white p-[18px]">
          <b className="block text-[17px] tracking-tight">Votre page n'est pas encore en ligne</b>
          <p className="mt-1 text-[13.5px] leading-relaxed text-v3-muted">
            Publiez-la pour que vos invités puissent l'ouvrir et répondre.
          </p>
          <Link
            to="/app/e/$id/offre"
            params={{ id }}
            search={{ intent: "publish", from: `/app/e/${id}/partage` }}
            className="mt-3.5 flex h-[52px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[15px] font-bold text-white transition active:scale-[0.98]"
          >
            Publier ma page
          </Link>
        </div>
      )}

      <Columns
        desktop={desktop}
        label="QR code"
        className="mt-1.5"
        aside={
          <>
            {qrCard}
            {event.tier === "premium" && (
              <AsideCard title="Pour le jour J">
                <p className="text-[13.5px] leading-snug text-v3-muted">
                  L'affiche « Trouver ma table », avec son propre QR code, se prépare dans le plan
                  de table.
                </p>
                <Link
                  to={"/app/e/$id/plan-de-table" as const}
                  params={{ id }}
                  className="mt-3 inline-flex h-11 items-center rounded-pilule border border-v3-border-soft px-4 text-[13.5px] font-bold transition hover:bg-v3-bg"
                >
                  Ouvrir le plan de table
                </Link>
              </AsideCard>
            )}
          </>
        }
      >
        {/* Link card */}
        <div className="mt-1.5 rounded-feuille border border-v3-border bg-white p-[18px] lg:mt-0 lg:rounded-[26px] lg:p-6">
          <span className="text-[12.5px] font-semibold text-v3-muted">Votre lien</span>
          <div className="mt-1.5 flex items-center gap-2.5">
            <b className="min-w-0 flex-1 truncate text-[18px] tracking-tight">{publicUrl}</b>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!live}
              className="grid size-11 shrink-0 place-items-center rounded-pilule border border-v3-border bg-white transition active:scale-95 disabled:opacity-40"
              aria-label="Copier le lien"
            >
              {copied ? (
                <Check size={19} strokeWidth={1.8} />
              ) : (
                <Copy size={19} strokeWidth={1.8} />
              )}
            </button>
          </div>

          {live ? (
            <>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule text-[16px] font-bold text-white transition active:scale-[0.98]"
                style={{ background: "#1FAF5A" }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" />
                  <path
                    d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.4-2-1.4-2.4-2.4l1-1-1-2z"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
                Envoyer sur WhatsApp
              </a>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <a
                  href={facebookLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 items-center justify-center rounded-pilule border border-v3-border-soft bg-white text-[14px] font-semibold transition active:scale-[0.97]"
                >
                  Facebook
                </a>
                <a
                  href={smsLink}
                  className="flex h-11 items-center justify-center rounded-pilule border border-v3-border-soft bg-white text-[14px] font-semibold transition active:scale-[0.97]"
                >
                  SMS
                </a>
                <button
                  type="button"
                  onClick={() => void shareMore()}
                  className="flex h-11 items-center justify-center rounded-pilule border border-v3-border-soft bg-white text-[14px] font-semibold transition active:scale-[0.97]"
                >
                  Plus
                </button>
              </div>
            </>
          ) : (
            <p className="mt-3 text-[13px] font-semibold text-v3-muted">
              Le lien fonctionnera dès la publication de votre page.
            </p>
          )}
        </div>

        {/* WhatsApp preview */}
        <h2 className="mt-5 text-[18px] font-bold tracking-tight">Ce que vos invités verront</h2>
        <div
          className="mt-2.5 overflow-hidden rounded-[22px] p-3.5 lg:p-7"
          style={{ background: "#E9E2D7" }}
        >
          <div className="ml-auto max-w-[88%] overflow-hidden lg:max-w-[380px] rounded-[16px_4px_16px_16px] bg-white shadow-sm">
            {event.heroImageUrl ? (
              <img src={event.heroImageUrl} alt="" className="h-[150px] w-full object-cover" />
            ) : (
              <div className="grid h-[130px] place-items-center bg-v3-border text-[12px] font-semibold text-v3-muted">
                Votre photo principale apparaîtra ici
              </div>
            )}
            <div className="px-3 py-2.5" style={{ background: "#F1F8EE" }}>
              <b className="block text-[13.5px]">{shareTitle(...names)}</b>
              <span className="text-[12px]" style={{ color: "#5A6B57" }}>
                {event.eventDate
                  ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })
                  : ""}
              </span>
              <span className="mt-0.5 block text-[11.5px]" style={{ color: "#7A8A77" }}>
                moninvit.com
              </span>
            </div>
            <div className="px-3 py-2 text-[13.5px]">
              <span className="break-words">{shareText}</span>
              <span className="mt-0.5 block text-right text-[10.5px]" style={{ color: "#7A8A77" }}>
                19:42 ✓✓
              </span>
            </div>
          </div>
        </div>

        {!desktop && qrCard}
      </Columns>
    </div>
  );
}

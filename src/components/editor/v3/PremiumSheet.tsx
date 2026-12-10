import { Drawer } from "vaul";
import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarClock, Globe, LayoutGrid, Palette, Rows3, Users, X } from "lucide-react";
import { formatPrice } from "@/lib/offer.functions";
import { PremiumPill } from "@/components/organisation/ui";

const BENEFITS = [
  { icon: Palette, title: "Tous les thèmes Premium", text: "Et les couleurs, polices et effets" },
  { icon: Rows3, title: "Sections Premium", text: "Histoire, galerie, livre d'or, dress code…" },
  { icon: LayoutGrid, title: "Plan de table", text: "Placez vos invités table par table" },
  {
    icon: CalendarClock,
    title: "Budget et planning",
    text: "Toute l'organisation au même endroit",
  },
  { icon: Users, title: "Invités illimités", text: "Et relances WhatsApp" },
  { icon: Globe, title: "En ligne plus longtemps", text: "Votre page reste accessible après le jour J" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  photoUrl?: string;
  prices: { standard: number | null; premium: number | null };
  /** L'événement ouvert dans l'éditeur ; sans lui, pas de lien vers l'offre. */
  eventId: string | null;
}

/** Écran Premium V3-23, ouvert depuis l'éditeur. */
export function PremiumSheet({ open, onOpenChange, photoUrl, prices, eventId }: Props) {
  const from = useRouterState({ select: (s) => s.location.href });
  const premium = formatPrice(prices.premium);
  const standard = formatPrice(prices.standard);

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-v3-ink/45" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[30px] bg-white font-site text-v3-ink outline-none">
          <Drawer.Title className="sr-only">Premium</Drawer.Title>
          <Drawer.Description className="sr-only">
            Ce que Premium ajoute à votre page, et son prix.
          </Drawer.Description>

          <div className="overflow-y-auto pb-[calc(20px+env(safe-area-inset-bottom))]">
            <div className="relative h-[180px] bg-v3-ink">
              {photoUrl && (
                <img src={photoUrl} alt="" className="size-full object-cover opacity-80" />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg,rgba(22,17,15,.15) 0%,rgba(22,17,15,.0) 40%,#fff 100%)",
                }}
              />
              <div className="absolute inset-x-0 top-2.5 flex justify-center">
                <span className="h-[5px] w-10 rounded-[5px] bg-white/70" />
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Fermer"
                className="absolute top-3 right-3 grid size-11 place-items-center rounded-pilule bg-white/90 text-v3-ink backdrop-blur"
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>

            <div className="-mt-6 px-5">
              <PremiumPill />
              <h2 className="mt-3 text-[26px] leading-[1.1] font-bold tracking-tight">
                Tout ce qu'il faut pour un événement inoubliable
              </h2>

              <ul className="mt-5 space-y-3.5">
                {BENEFITS.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-v3-bg">
                      <Icon size={18} strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0">
                      <b className="block text-[15px] leading-tight">{title}</b>
                      <span className="block text-[13px] font-semibold text-v3-muted">{text}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-[20px] bg-v3-bg px-4 py-3.5">
                {premium ? (
                  <p className="text-[15px] font-semibold text-v3-muted">
                    <b className="text-[24px] font-bold tracking-tight text-v3-ink">{premium}</b>{" "}
                    paiement unique, pour cet événement
                  </p>
                ) : (
                  <p className="text-[15px] font-semibold text-v3-muted">
                    Paiement unique, pour cet événement
                  </p>
                )}
              </div>

              {eventId && (
                <Link
                  to="/app/e/$id/offre"
                  params={{ id: eventId }}
                  search={{ target: "premium", from }}
                  className="mt-4 flex h-[56px] w-full items-center justify-center rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]"
                >
                  Passer en Premium
                </Link>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="mt-1 flex h-12 w-full items-center justify-center text-[14px] font-bold text-v3-muted"
              >
                Rester en Standard{standard ? ` · ${standard}` : ""}
              </button>
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

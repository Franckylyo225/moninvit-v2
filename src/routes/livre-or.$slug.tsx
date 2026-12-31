import { familyCopy } from "@/lib/family-copy";
import { eventName, pageFamily } from "@/lib/event-family";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, PenLine } from "lucide-react";
import { getPublicEvent } from "@/lib/event.functions";
import type { PublicEvent } from "@/lib/event.functions";
import {
  GuestbookReadScreen,
  GuestbookWriteScreen,
} from "@/components/invitation-v3/GuestbookScreens";
import { familyOfTheme, hostsWord, type GuestFamily } from "@/components/invitation-v3/family";
import { isV2Theme } from "@/lib/themes-v2";
import { NotFoundPage } from "@/components/public/NotFoundPage";

/**
 * Livre d'or par lien direct (`/livre-or/<slug>`), pour les liens déjà
 * partagés. Mêmes écrans que dans la page de l'événement (V3.33 et V3.34).
 */
export const Route = createFileRoute("/livre-or/$slug")({
  head: () => ({
    meta: [{ title: "Livre d'or — MonInvit" }, { name: "robots", content: "noindex" }],
  }),
  loader: async ({ params }) => getPublicEvent({ data: { slug: params.slug } }),
  component: LivreOrPublic,
});

const FAMILIES: GuestFamily[] = ["mariage", "entreprise", "anniversaire", "bapteme", "hommage"];

function familyOf(ev: PublicEvent): GuestFamily {
  if (isV2Theme(ev.theme)) return familyOfTheme(ev.theme);
  const family = pageFamily(ev);
  return FAMILIES.includes(family as GuestFamily) ? (family as GuestFamily) : "entreprise";
}

function LivreOrPublic() {
  const data = Route.useLoaderData() as { event: PublicEvent } | null;
  const [screen, setScreen] = useState<null | "write" | "read">(null);

  if (!data?.event) return <NotFoundPage variant="invitation" />;

  const ev = data.event;
  const family = familyOf(ev);
  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const owners = eventName(family, p1, p2);
  const hosts = family === "hommage" ? hostsWord(family) : owners || hostsWord(family);
  const open = ev.hasGuestbook && ev.tier === "premium";
  const isPublic = ev.guestbookPublic !== false;
  const day = ev.eventDate ? new Date(`${ev.eventDate.slice(0, 10)}T12:00:00`) : null;
  const line = [
    day ? day.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "",
    ev.city,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="v3-app mx-auto flex min-h-dvh max-w-[480px] flex-col bg-v3-bg px-5 pb-[max(24px,env(safe-area-inset-bottom))] font-site text-v3-ink">
      <div className="flex h-16 items-center">
        <Link to="/" aria-label="MonInvit, accueil" className="flex h-11 items-center">
          <img src="/media/a53d13c7-logo-moninvit.png" alt="MonInvit" className="h-7 w-auto" />
        </Link>
      </div>

      <div className="flex items-center gap-3.5 rounded-feuille border border-v3-border bg-white p-3 pr-5">
        {ev.heroImageUrl ? (
          <img
            src={ev.heroImageUrl}
            alt=""
            className="size-16 shrink-0 rounded-[14px] object-cover"
          />
        ) : null}
        <div className={`min-w-0 ${ev.heroImageUrl ? "" : "px-2 py-1"}`}>
          <p className="text-[17px] leading-tight font-extrabold">{owners || "Livre d'or"}</p>
          {line && <p className="mt-1 text-[14px] text-v3-muted">{line}</p>}
        </div>
      </div>

      <div className="mt-9">
        <p className="text-[12px] font-bold tracking-[0.12em] text-framboise-500 uppercase">
          {familyCopy(family).guestbookTitle}
        </p>
        <h1 className="mt-2 text-[30px] leading-[1.08] font-extrabold tracking-tight">
          {open
            ? `Un mot pour ${hosts}`
            : family === "hommage"
              ? "Le registre est fermé"
              : "Le livre d'or est fermé"}
        </h1>
        <p className="mt-2.5 text-[15.5px] leading-[1.45] text-v3-muted">
          {open
            ? isPublic
              ? "Laissez un mot, et lisez ceux des autres invités. Ils le garderont longtemps après le jour J."
              : `Laissez un mot : seuls ${hosts} le liront.`
            : "Il n'accepte plus de nouveaux messages. Vous pouvez toujours ouvrir l'invitation."}
        </p>
      </div>

      <div className="mt-auto flex flex-col gap-2.5 pt-10">
        {open ? (
          <>
            <button
              type="button"
              onClick={() => setScreen("write")}
              className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule bg-framboise-500 text-[16px] font-bold text-white transition active:scale-[0.98]"
            >
              <PenLine size={18} aria-hidden="true" /> Écrire un mot
            </button>
            {isPublic && (
              <button
                type="button"
                onClick={() => setScreen("read")}
                className="flex h-14 w-full items-center justify-center gap-2.5 rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold"
              >
                <BookOpen size={18} aria-hidden="true" /> Lire les messages
              </button>
            )}
          </>
        ) : null}
        {ev.slug && (
          <a
            href={`/e/${ev.slug}`}
            className={
              open
                ? "flex min-h-11 items-center justify-center text-[14.5px] font-bold underline underline-offset-[3px]"
                : "flex h-14 w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
            }
          >
            Voir l'invitation
          </a>
        )}
      </div>

      {screen === "write" && (
        <GuestbookWriteScreen
          eventId={ev.id}
          owners={hosts}
          family={family}
          onClose={() => setScreen(null)}
          onRead={isPublic ? () => setScreen("read") : undefined}
        />
      )}
      {screen === "read" && (
        <GuestbookReadScreen
          eventId={ev.id}
          owners={hosts}
          family={family}
          onClose={() => setScreen(null)}
          onWrite={() => setScreen("write")}
        />
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { getPublicEvent } from "@/lib/event.functions";
import type { PublicEvent, PublicCeremony } from "@/lib/event.functions";
import { RsvpForm } from "@/components/guests/RsvpForm";

export const Route = createFileRoute("/invitation_/$slug")({
  head: ({ loaderData }) => {
    const ev = (loaderData as { event?: PublicEvent } | undefined)?.event;
    const p1 = ev?.partner1Name || "";
    const p2 = ev?.partner2Name || "";
    const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Invitation";
    return {
      meta: [
        { title: `${title} — MonInvit` },
        { name: "description", content: `Vous êtes invité·e. Découvrez les détails et confirmez votre présence.` },
      ],
    };
  },
  loader: async ({ params }): Promise<{ event: PublicEvent; ceremonies: PublicCeremony[] } | null> => {
    const data = await getPublicEvent({ data: { slug: params.slug } });
    return data;
  },
  component: PublicInvitation,
});

function PublicInvitation() {
  const data = Route.useLoaderData() as { event: PublicEvent; ceremonies: PublicCeremony[] } | null;
  const [opened, setOpened] = useState(false);

  if (!data || !data.event) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-greige font-ui text-encre-900">
        <div className="text-center">
          <p className="font-titre text-[24px] font-semibold">Cette invitation n'est plus disponible</p>
          <p className="mt-2 text-[14px] text-encre-500">
            Elle a peut-être été retirée ou le lien est incorrect.
          </p>
        </div>
      </div>
    );
  }

  const ev = data.event;
  const ceremonies = data.ceremonies;
  const isEntreprise = ev.family === "entreprise";
  const isMariage = ev.family === "mariage";
  const isPremium = ev.tier === "premium";
  const hasOpening = isPremium && ev.hasOpeningEffect && ev.splashEnabled;

  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "Invitation";

  const eventDate = ev.eventDate
    ? new Date(ev.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const city = ev.city || "";

  // D1 — Opening page (Premium envelope)
  if (hasOpening && !opened) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#3B2A1A] font-ui text-white">
        {/* Theme band top */}
        <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />

        <p className="font-marque text-[10px] font-bold uppercase tracking-[0.15em] text-white/70">
          Invitation
        </p>
        <h1 className="mt-3 font-titre text-[36px] font-semibold leading-[1.1]">{title}</h1>
        <p className="mt-2 font-titre text-[16px] italic text-white/80">
          {isMariage ? "ont le plaisir de vous inviter" : ""}
        </p>

        {/* Envelope placeholder */}
        <div className="mx-auto mt-8 flex h-[180px] w-[260px] items-center justify-center rounded-carte bg-[#F5F0E8] shadow-lg">
          <div className="grid size-14 place-items-center rounded-full bg-[#8B4513] text-[14px] font-bold text-white">
            {p1[0] || "M"}&{p2[0] || "I"}
          </div>
        </div>

        <p className="mt-6 text-[14px] text-white/70">
          {eventDate} · {city}
        </p>

        <button
          type="button"
          onClick={() => setOpened(true)}
          className="mt-auto mb-16 rounded-pilule bg-[#C6A15B] px-8 py-3.5 text-[15px] font-bold text-white transition hover:bg-[#B8933F]"
        >
          Ouvrir l'invitation
        </button>

        {/* Theme band bottom */}
        <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />
      </div>
    );
  }

  // D2/D3 — Main invitation page
  if (isEntreprise) {
    return <EntrepriseInvitation event={ev} ceremonies={ceremonies} />;
  }

  return <MariageInvitation event={ev} ceremonies={ceremonies} />;
}

function MariageInvitation({
  event: ev,
  ceremonies,
}: {
  event: PublicEvent;
  ceremonies: PublicCeremony[];
}) {
  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const title = p1 && p2 ? `${p1} & ${p2}` : p1;
  const eventDate = ev.eventDate
    ? new Date(ev.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const city = ev.city || "";
  const heroUrl = ev.heroImageUrl;
  const daysUntil = ev.eventDate
    ? Math.max(0, Math.ceil((new Date(ev.eventDate).getTime() - Date.now()) / 86_400_000))
    : null;

  return (
    <div className="min-h-dvh bg-[#F6EFE3] font-ui text-[#3B2A1A]">
      {/* Theme band */}
      <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />

      <div className="mx-auto max-w-[480px] px-6 py-10 text-center">
        <p className="font-marque text-[10px] font-bold uppercase tracking-[0.15em] text-[#8B4513]">
          Le mariage de
        </p>
        <h1 className="mt-3 font-titre text-[42px] font-semibold leading-[1.05]">{title}</h1>

        {/* Ornament */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-[#C6A15B]" />
          <span className="size-1.5 rotate-45 bg-[#C6A15B]" />
          <span className="h-px w-8 bg-[#C6A15B]" />
        </div>

        {eventDate && <p className="mt-4 text-[17px] font-bold">{eventDate}</p>}
        {city && <p className="text-[13px] uppercase tracking-wider text-[#6B5B4E]">{city}</p>}

        {/* Hero photo */}
        <div className="mx-auto mt-6 flex h-[200px] w-full max-w-[340px] items-center justify-center overflow-hidden rounded-carte bg-[#D4C5AE]">
          {heroUrl ? (
            <img src={heroUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-[#8B7E6E]">
              Photo du couple
            </span>
          )}
        </div>

        {/* RSVP */}
        {ev.rsvpEnabled && (
          <RsvpForm event={ev} ceremonies={ceremonies} accentColor="#3B2A1A" />
        )}

        {/* Countdown */}
        {daysUntil !== null && ev.countdownEnabled && (
          <div className="mt-8 flex justify-center gap-3">
            {[
              { n: daysUntil, l: "jours" },
              { n: Math.floor((Date.now() / 3_600_000) % 24), l: "heures" },
              { n: Math.floor((Date.now() / 60_000) % 60), l: "min" },
            ].map((u) => (
              <div key={u.l} className="flex flex-col items-center rounded-champ border border-[#D4C5AE] bg-white px-3.5 py-2.5">
                <span className="text-[22px] font-bold tabular-nums">{u.n}</span>
                <span className="text-[10px] uppercase text-[#8B7E6E]">{u.l}</span>
              </div>
            ))}
          </div>
        )}

        {/* Story */}
        {ev.storyEnabled && (
          <div className="mt-10">
            <h2 className="font-titre text-[22px] font-semibold">
              {ev.storyTitle || "Notre histoire"}
            </h2>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-[#C6A15B]" />
              <span className="size-1.5 rotate-45 bg-[#C6A15B]" />
              <span className="h-px w-6 bg-[#C6A15B]" />
            </div>
            {ev.coupleStory && (
              <p className="mt-4 text-[15px] leading-relaxed text-[#6B5B4E]">
                {ev.coupleStory}
              </p>
            )}
          </div>
        )}

        {/* Programme */}
        {ceremonies.length > 0 && (
          <div className="mt-10">
            <h2 className="font-titre text-[22px] font-semibold">Programme</h2>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="h-px w-6 bg-[#C6A15B]" />
              <span className="size-1.5 rotate-45 bg-[#C6A15B]" />
              <span className="h-px w-6 bg-[#C6A15B]" />
            </div>
            <div className="mt-5 flex flex-col gap-3 text-left">
              {ceremonies.map((c) => (
                <div key={c.id} className="flex items-start gap-4 border-b border-[#E8DFD0] pb-3">
                  <span className="w-12 text-[15px] font-bold text-[#8B4513]">
                    {(c.timeStart || "").replace(":", " h ")}
                  </span>
                  <div>
                    <p className="text-[15px] font-bold">{c.name}</p>
                    <p className="text-[13px] text-[#8B7E6E]">{c.venue}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dress code */}
        {ev.dressCodeEnabled && ev.dressCodeNote && (
          <div className="mt-10">
            <h2 className="font-titre text-[22px] font-semibold">Dress code</h2>
            <p className="mt-2 text-[14px] text-[#6B5B4E]">{ev.dressCodeNote}</p>
          </div>
        )}

        {/* Footer */}
        {!ev.tier && (
          <p className="mt-16 flex items-center justify-center gap-1.5 text-[11px] text-[#B8AD9E]">
            Créé avec
            <img src="/media/d10bd409-logo-heart.png" alt="" className="inline-block size-3 opacity-50" />
            <span className="font-bold">MonInvit.com</span>
          </p>
        )}
      </div>

      {/* Theme band bottom */}
      <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />
    </div>
  );
}

function EntrepriseInvitation({
  event: ev,
  ceremonies,
}: {
  event: PublicEvent;
  ceremonies: PublicCeremony[];
}) {
  const orgName = ev.partner1Name || "Organisation";
  const eventName = ev.partner2Name || "Événement";
  const eventDate = ev.eventDate
    ? new Date(ev.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const city = ev.city || "";
  const accent = ev.accentColor || "#1554A3";
  const introMessage = ev.introMessage || "";

  return (
    <div className="min-h-dvh bg-white font-ui text-encre-900">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-encre-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div
            className="grid size-10 place-items-center rounded-champ text-[14px] font-bold text-white"
            style={{ background: accent }}
          >
            {orgName.slice(0, 2).toUpperCase()}
          </div>
          <span className="text-[16px] font-bold">{orgName}</span>
        </div>
        <span className="text-[12px] text-encre-400">[Logo client]</span>
      </div>

      <div className="mx-auto max-w-[480px] px-6 py-8">
        <p className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-500">
          Invitation
        </p>
        <h1 className="mt-2 font-titre text-[32px] font-semibold leading-[1.15]">{eventName}</h1>
        {introMessage && (
          <p className="mt-2 text-[15px] leading-relaxed text-encre-500">{introMessage}</p>
        )}

        {/* Info grid */}
        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-carte bg-encre-100">
          {[
            { label: "Date", value: eventDate },
            { label: "Horaires", value: ceremonies.length > 0 ? `${ceremonies[0]?.timeStart || ""} – ${ceremonies[ceremonies.length - 1]?.timeEnd || ""}` : "" },
            { label: "Lieu", value: city },
            { label: "Tenue", value: ev.dressCodeNote || "Tenue de ville" },
          ].map((item) => (
            <div key={item.label} className="bg-white px-4 py-3">
              <p className="text-[11px] uppercase text-encre-400">{item.label}</p>
              <p className="mt-0.5 text-[14px] font-bold">{item.value || "–"}</p>
            </div>
          ))}
        </div>

        {/* RSVP */}
        {ev.rsvpEnabled && (
          <RsvpForm event={ev} ceremonies={ceremonies} accentColor={accent} />
        )}

        {/* Welcome message */}
        {ev.coupleStory && (
          <div className="mt-8">
            <p className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-400">
              Mot d'accueil
            </p>
            <blockquote className="mt-2 text-[16px] leading-relaxed">
              « {ev.coupleStory} »
            </blockquote>
          </div>
        )}

        {/* Agenda */}
        {ceremonies.length > 0 && (
          <div className="mt-8">
            <h2 className="font-titre text-[20px] font-semibold">Agenda</h2>
            <div className="mt-4 flex flex-col gap-3">
              {ceremonies.map((c) => (
                <div key={c.id} className="flex items-start gap-4 border-b border-encre-100 pb-3">
                  <span className="w-14 text-[14px] font-bold" style={{ color: accent }}>
                    {(c.timeStart || "").replace(":", " h ")}
                  </span>
                  <div>
                    <p className="text-[15px] font-bold">{c.name}</p>
                    <p className="text-[13px] text-encre-500">{c.venue}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        {!ev.tier && (
          <p className="mt-16 flex items-center justify-center gap-1.5 text-[11px] text-encre-300">
            Créé avec
            <img src="/media/d10bd409-logo-heart.png" alt="" className="inline-block size-3 opacity-40" />
            <span className="font-bold">MonInvit.com</span>
          </p>
        )}
      </div>
    </div>
  );
}

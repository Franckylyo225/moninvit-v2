import type { EditorEvent, EditorCeremony } from "@/lib/event.functions";

interface Props {
  event: EditorEvent;
  ceremonies: EditorCeremony[];
  compact?: boolean;
}

export function InvitationPreview({ event, ceremonies, compact }: Props) {
  const title = event.partner1Name && event.partner2Name
    ? `${event.partner1Name} & ${event.partner2Name}`
    : event.partner1Name || "Mon événement";

  const isMariage = event.family === "mariage";

  const eventDate = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  if (compact) {
    return (
      <div className="flex flex-col items-center px-4 py-5 text-center">
        <p className="font-marque text-[9px] font-bold uppercase tracking-[0.08em] text-encre-500">
          {isMariage ? "Le mariage de" : "Invitation"}
        </p>
        <p className="mt-1 font-titre text-[22px] font-semibold leading-[1.15]">{title}</p>
        {eventDate && <p className="mt-1 text-[12px] text-encre-500">{eventDate}</p>}
        {event.city && <p className="text-[11px] uppercase tracking-wider text-encre-500">{event.city}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {/* Theme band */}
      <div className="mb-4 h-2 w-full bg-champagne-500/30" />

      <p className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-500">
        {isMariage ? "Le mariage de" : event.family === "entreprise" ? "Événement" : "Invitation"}
      </p>
      <h2 className="mt-3 font-titre text-[36px] font-semibold leading-[1.1]">{title}</h2>

      {/* Ornament */}
      <div className="mt-3 flex items-center gap-2">
        <span className="h-px w-8 bg-encre-300" />
        <span className="size-1.5 rotate-45 bg-champagne-500" />
        <span className="h-px w-8 bg-encre-300" />
      </div>

      {eventDate && <p className="mt-4 text-[16px] font-bold">{eventDate}</p>}
      {event.city && (
        <p className="text-[13px] uppercase tracking-wider text-encre-500">{event.city}</p>
      )}

      {/* Hero photo */}
      <div className="mt-6 flex h-[180px] w-full max-w-[320px] items-center justify-center rounded-carte bg-champagne-500/15">
        {event.heroImageUrl ? (
          <img src={event.heroImageUrl} alt="" className="size-full rounded-carte object-cover" />
        ) : (
          <span className="font-marque text-[10px] font-bold uppercase tracking-[0.08em] text-encre-400">
            Photo du couple
          </span>
        )}
      </div>

      {/* RSVP button */}
      <button
        type="button"
        disabled
        className="mt-6 flex h-11 items-center justify-center rounded-pilule bg-encre-900 px-6 text-[14px] font-bold text-white"
      >
        Je confirme ma présence
      </button>

      {/* Programme */}
      {ceremonies.length > 0 && (
        <div className="mt-8 w-full text-left">
          <p className="text-center font-titre text-[20px] font-semibold">Programme</p>
          <div className="mt-4 flex flex-col gap-3">
            {ceremonies.map((c) => (
              <div key={c.id} className="flex items-center justify-between border-b border-encre-100 pb-2.5">
                <div>
                  <p className="text-[15px] font-bold">{c.name}</p>
                  <p className="text-[13px] text-encre-500">{c.venue || "Lieu"}</p>
                </div>
                <span className="text-[15px] font-bold">{c.timeStart || ""}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dress code */}
      {event.dressCodeEnabled && event.dressCodeNote && (
        <div className="mt-8 w-full text-center">
          <p className="font-titre text-[20px] font-semibold">Dress code</p>
          <p className="mt-2 text-[14px] text-encre-500">{event.dressCodeNote}</p>
          {event.dressCodeColors.length > 0 && (
            <div className="mt-3 flex justify-center gap-2">
              {event.dressCodeColors.map((c, i) => (
                <span key={i} className="size-8 rounded-full border border-encre-200" style={{ background: c }} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

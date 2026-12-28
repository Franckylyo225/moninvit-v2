import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { linkCardQuery } from "@/lib/event-queries";
import type { CardKind } from "@/lib/link-card/model";

const KINDS: { id: CardKind; label: string; note: string }[] = [
  {
    id: "carte",
    label: "Lien général",
    note: "La carte de votre thème, pour le lien que vous envoyez à tous.",
  },
  {
    id: "enveloppe",
    label: "Lien personnel",
    note: "Une enveloppe au nom de l'invité, pour les liens envoyés depuis votre liste d'invités.",
  },
  {
    id: "merci",
    label: "Après la fête",
    note: "Le lendemain de l'événement, le lien partagé dit merci.",
  },
];

/** L'aperçu du lien dans WhatsApp, avec la vraie carte que les invités reçoivent. */
export function LinkCardPreview({
  eventId,
  title,
  thanksTitle,
  date,
  message,
  choices = true,
}: {
  eventId: string;
  title: string;
  thanksTitle: string;
  date: string;
  message?: string;
  /** Les trois aperçus au choix ; sinon, le lien général seul. */
  choices?: boolean;
}) {
  const [kind, setKind] = useState<CardKind>("carte");
  const { data, isPending, isFetching, isError, refetch } = useQuery({
    ...linkCardQuery(eventId, kind),
    placeholderData: keepPreviousData,
  });
  const current = KINDS.find((k) => k.id === kind) ?? KINDS[0];

  return (
    <div>
      {choices && (
        <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Aperçu à afficher">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={k.id === kind}
              onClick={() => setKind(k.id)}
              className={`h-11 flex-1 rounded-pilule border px-2 text-[13px] font-semibold transition active:scale-[0.97] lg:flex-none lg:px-4 ${
                k.id === kind
                  ? "border-v3-ink bg-v3-ink text-white"
                  : "border-v3-border-soft bg-white text-v3-ink"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
      )}
      <div
        className="mt-2.5 overflow-hidden rounded-[22px] p-3.5 lg:p-7"
        style={{ background: "#E9E2D7" }}
      >
        <div className="ml-auto max-w-[92%] overflow-hidden rounded-[16px_4px_16px_16px] bg-white shadow-sm lg:max-w-[420px]">
          <div className="grid aspect-[1200/630] place-items-center bg-v3-border">
            {data?.image ? (
              <img
                src={data.image}
                alt={`Aperçu du lien : ${current.label.toLowerCase()}`}
                width={1200}
                height={630}
                className={`size-full object-cover transition-opacity ${isFetching ? "opacity-60" : ""}`}
              />
            ) : isPending ? (
              <span className="size-full animate-pulse bg-v3-border" aria-label="Chargement" />
            ) : (
              <span className="px-4 text-center text-[13px] text-v3-muted">
                L'aperçu n'a pas pu être dessiné.{" "}
                {isError && (
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="h-11 font-semibold underline"
                  >
                    Réessayer
                  </button>
                )}
              </span>
            )}
          </div>
          <div className="px-3 py-2.5" style={{ background: "#F1F8EE" }}>
            <b className="block text-[13.5px]">{kind === "merci" ? thanksTitle : title}</b>
            {kind !== "merci" && date && (
              <span className="text-[12px]" style={{ color: "#5A6B57" }}>
                {date}
              </span>
            )}
            <span className="mt-0.5 block text-[11.5px]" style={{ color: "#5A6B57" }}>
              moninvit.com
            </span>
          </div>
          {message && (
            <div className="px-3 py-2 text-[13.5px]">
              <span className="break-words">{message}</span>
              <span className="mt-0.5 block text-right text-[10.5px]" style={{ color: "#5A6B57" }}>
                19:42 ✓✓
              </span>
            </div>
          )}
        </div>
      </div>
      {choices && <p className="mt-2 text-[13px] leading-snug text-v3-muted">{current.note}</p>}
    </div>
  );
}

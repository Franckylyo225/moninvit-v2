import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { KeyRound, Palette } from "lucide-react";
import { returningStatusQuery } from "@/lib/legacy-queries";
import { markAccessSettled } from "@/lib/returning-access";

const card =
  "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[22px] border border-v3-border bg-white p-4 lg:px-5";
const tile = "grid size-10 shrink-0 place-items-center rounded-[13px] bg-v3-bg text-v3-ink";
const action =
  "inline-flex h-11 items-center justify-center rounded-pilule bg-v3-ink px-5 text-[14px] font-bold text-white transition active:scale-[0.98]";

/** Déjà ouvert de lui-même : jamais deux fois, même si « vu » n'a pas pu être noté. */
const shownOnce = new Set<string>();

/**
 * Ce qu'il reste à régler après l'arrivée de la V2, en tête de l'espace :
 *   - un mot de passe, tant qu'il n'y en a pas et que Google n'est pas lié ;
 *   - le design d'une page déjà en ligne, tant que le choix n'est pas fait.
 * À la première connexion, le choix du design s'ouvre de lui-même, une fois.
 */
export function ReturningNotices({ eventId }: { eventId?: string }) {
  const navigate = useNavigate();
  const { data } = useQuery(returningStatusQuery());
  const needsPassword = data?.needsPassword ?? false;
  // Dans un événement, seulement le sien.
  const pending = (data?.pending ?? []).filter((p) => !eventId || p.eventId === eventId);
  const first = pending.find((p) => !p.seen);

  useEffect(() => {
    if (data && !data.needsPassword) markAccessSettled();
  }, [data]);

  useEffect(() => {
    if (!first || shownOnce.has(first.eventId)) return;
    shownOnce.add(first.eventId);
    void navigate({ to: "/app/e/$id/design", params: { id: first.eventId } });
  }, [first, navigate]);

  if (!needsPassword && pending.length === 0) return null;
  return (
    <div className="mb-3.5 flex flex-col gap-3">
      {needsPassword && (
        <div className={card} role="status">
          <span className={tile}>
            <KeyRound size={20} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1 basis-[200px]">
            <b className="block text-[15px]">Choisissez votre mot de passe</b>
            <p className="mt-0.5 text-[13.5px] leading-snug text-v3-muted">
              Votre compte n'en a pas encore sur cette version. Vous pouvez aussi vous connecter
              avec Google.
            </p>
          </div>
          <Link to="/reset-password" className={action}>
            Choisir
          </Link>
        </div>
      )}
      {pending.map((p) => (
        <div key={p.eventId} className={card} role="status">
          <span className={tile}>
            <Palette size={20} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1 basis-[200px]">
            <b className="block text-[15px]">
              {eventId ? "Un nouveau design pour votre page" : `Un nouveau design pour ${p.name}`}
            </b>
            <p className="mt-0.5 text-[13.5px] leading-snug text-v3-muted">
              Vos invités voient toujours la page que vous leur avez envoyée. Gardez-la, ou passez
              au nouveau design.
            </p>
          </div>
          <Link to="/app/e/$id/design" params={{ id: p.eventId }} className={action}>
            Comparer
          </Link>
        </div>
      ))}
    </div>
  );
}

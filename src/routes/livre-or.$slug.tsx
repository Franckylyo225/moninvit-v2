import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, ImagePlus, Lock } from "lucide-react";
import { getPublicEvent } from "@/lib/event.functions";
import { submitGuestbookMessage } from "@/lib/guestbook.functions";
import type { PublicEvent } from "@/lib/event.functions";

export const Route = createFileRoute("/livre-or/$slug")({
  head: () => ({
    meta: [{ title: "Livre d'or — MonInvit" }],
  }),
  loader: async ({ params }) => {
    const data = await getPublicEvent({ data: { slug: params.slug } });
    return data;
  },
  component: LivreOrPublic,
});

function LivreOrPublic() {
  const data = Route.useLoaderData() as { event: PublicEvent } | null;

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!data?.event) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#FDF8F0] font-ui">
        <p className="text-[16px] text-[#5C3D2E]">Page introuvable</p>
      </div>
    );
  }

  const ev = data.event;
  const p1 = ev.partner1Name || "";
  const p2 = ev.partner2Name || "";
  const title = p1 && p2 ? `${p1} & ${p2}` : p1 || "les organisateurs";

  const handleSubmit = async () => {
    if (!name.trim() || !message.trim()) return;
    setSending(true);
    setError(null);
    try {
      await submitGuestbookMessage({
        data: {
          eventId: ev.id,
          authorName: name.trim(),
          message: message.trim(),
        },
      });
      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Votre message n'a pas pu être envoyé. Réessayez dans un instant.",
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FDF8F0] px-6 font-ui text-center">
        <div className="size-12 rounded-full border-2 border-[#C6A15B] grid place-items-center">
          <svg className="size-6 text-[#C6A15B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="mt-4 font-[Fraunces] text-[24px] font-semibold text-[#3A2520]">Merci pour votre mot</h1>
        <p className="mt-2 text-[14px] text-[#5C3D2E]">
          Seuls {title} liront votre message.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#FDF8F0] font-ui">
      {/* Theme band */}
      <div className="h-2 bg-gradient-to-r from-[#8B4513] via-[#C6A15B] to-[#8B4513]" />

      <div className="mx-auto max-w-md px-6 pb-10 pt-6 text-center">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="absolute left-4 top-6 text-[#5C3D2E]"
        >
          <ChevronLeft className="size-6" />
        </button>

        <h1 className="font-[Fraunces] text-[28px] font-semibold text-[#3A2520]">Livre d'or</h1>
        <div className="mx-auto mt-1 flex items-center justify-center gap-2">
          <span className="h-px w-6 bg-[#C6A15B]" />
          <span className="size-1.5 rotate-45 bg-[#C6A15B]" />
          <span className="h-px w-6 bg-[#C6A15B]" />
        </div>
        <p className="mt-2 font-[Fraunces] text-[15px] italic text-[#5C3D2E]">
          Un mot pour {title}, qu'ils garderont après le jour J.
        </p>
      </div>

      <div className="mx-auto max-w-md px-6 pb-12">
        <label className="text-[14px] font-bold text-[#3A2520]">Votre nom</label>
        <input
          type="text"
          value={name}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          className="mt-1 h-12 w-full rounded-[10px] border border-[#D9CFC5] bg-white px-4 text-[15px] text-[#3A2520] outline-none focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20"
        />

        <label className="mt-4 block text-[14px] font-bold text-[#3A2520]">Votre message</label>
        <textarea
          value={message}
          maxLength={600}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          className="mt-1 w-full rounded-[10px] border border-[#D9CFC5] bg-white px-4 py-3 text-[15px] text-[#3A2520] outline-none focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20"
        />

        <p className="mt-4 text-[14px] font-bold text-[#3A2520]">
          Une photo <span className="font-normal text-[#5C3D2E]">· facultatif</span>
        </p>
        <button
          type="button"
          className="mt-1 flex h-14 w-full items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#D9CFC5] bg-white text-[14px] text-[#5C3D2E] transition hover:border-[#C6A15B]"
        >
          <ImagePlus className="size-5" />
          Ajouter une photo
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!name.trim() || !message.trim() || sending}
          className="mt-6 flex h-[52px] w-full items-center justify-center rounded-[14px] bg-[#3A2520] text-[16px] font-extrabold text-white transition hover:bg-[#2A1A15] disabled:opacity-50"
        >
          {sending ? "Envoi..." : "Envoyer mon mot"}
        </button>
        {error && (
          <p role="alert" className="mt-3 text-center text-[14px] text-[#B3261E]">
            {error}
          </p>
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-[12px] text-[#8B7D75]">
          <Lock className="size-3" />
          Seuls {title} liront votre message.
        </p>
      </div>
    </div>
  );
}

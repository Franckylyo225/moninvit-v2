import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { submitRsvp } from "@/lib/event.functions";
import { readableError } from "@/lib/rsvp-errors";
import type { PublicEvent, PublicCeremony } from "@/lib/event.functions";

interface Props {
  event: PublicEvent;
  ceremonies: PublicCeremony[];
  accentColor?: string;
}

export function RsvpForm({ event, ceremonies, accentColor }: Props) {
  const accent = accentColor || "#3B2A1A";
  const [step, setStep] = useState<"button" | "form" | "done">("button");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [attending, setAttending] = useState(true);
  const [companions, setCompanions] = useState(0);
  const [message, setMessage] = useState("");
  const [selectedCeremony, setSelectedCeremony] = useState<string | undefined>(
    ceremonies.length === 1 ? ceremonies[0].id : undefined,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitRsvp({
        data: {
          eventId: event.id,
          guestName: name.trim(),
          guestPhone: phone.trim() || undefined,
          attending,
          companions: attending ? companions : 0,
          message: message.trim() || undefined,
          ceremonyId: selectedCeremony,
        },
      });
      setStep("done");
    } catch (e) {
      // Quota atteint, réponses fermées, trop d'envois simultanés : le
      // serveur explique le refus, l'invité doit pouvoir le lire.
      setError(readableError(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "done") {
    return (
      <div className="mt-6 rounded-carte border border-green-200 bg-green-50 px-5 py-5 text-center">
        <CheckCircle2 className="mx-auto size-8 text-green-600" />
        <p className="mt-2 text-[16px] font-bold text-green-800">
          {attending ? "Merci, votre présence est confirmée !" : "Merci pour votre réponse."}
        </p>
        {attending && companions > 0 && (
          <p className="mt-1 text-[13px] text-green-700">
            {companions} accompagnant{companions > 1 ? "s" : ""} noté{companions > 1 ? "s" : ""}
          </p>
        )}
      </div>
    );
  }

  if (step === "button") {
    return (
      <button
        type="button"
        onClick={() => setStep("form")}
        className="mt-6 rounded-pilule px-8 py-3.5 text-[15px] font-bold text-white transition hover:opacity-90"
        style={{ background: accent }}
      >
        Je confirme ma présence
      </button>
    );
  }

  return (
    <div className="mt-6 rounded-carte border border-encre-100 bg-white px-4 py-5 text-left">
      <h3 className="text-center font-titre text-[18px] font-semibold">Confirmez votre présence</h3>

      <div className="mt-4 flex flex-col gap-3">
        {/* Attending toggle */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAttending(true)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-champ border-2 py-2.5 text-[14px] font-bold transition ${
              attending
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-encre-200 text-encre-500"
            }`}
          >
            <CheckCircle2 className="size-4" /> Présent
          </button>
          <button
            type="button"
            onClick={() => setAttending(false)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-champ border-2 py-2.5 text-[14px] font-bold transition ${
              !attending
                ? "border-red-400 bg-red-50 text-red-600"
                : "border-encre-200 text-encre-500"
            }`}
          >
            <XCircle className="size-4" /> Absent
          </button>
        </div>

        {/* Name */}
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Votre nom complet *"
          className="h-[44px] w-full rounded-champ border border-encre-200 px-3 text-[14px] outline-none transition placeholder:text-encre-400 focus:border-encre-500 focus:ring-2 focus:ring-encre-200"
          autoFocus
        />

        {/* Phone */}
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Téléphone (optionnel)"
          className="h-[44px] w-full rounded-champ border border-encre-200 px-3 text-[14px] outline-none transition placeholder:text-encre-400 focus:border-encre-500 focus:ring-2 focus:ring-encre-200"
        />

        {/* Ceremony picker (if multiple) */}
        {ceremonies.length > 1 && (
          <div>
            <p className="mb-1.5 text-[12px] font-bold text-encre-600">Pour quelle cérémonie ?</p>
            <div className="flex flex-wrap gap-2">
              {ceremonies.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCeremony(c.id)}
                  className={`rounded-pilule border px-3 py-1.5 text-[12px] font-bold transition ${
                    selectedCeremony === c.id
                      ? "border-current bg-encre-900/5"
                      : "border-encre-200 text-encre-500"
                  }`}
                  style={selectedCeremony === c.id ? { color: accent } : undefined}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Companions */}
        {attending && (
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-bold text-encre-700">Accompagnants</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompanions(Math.max(0, companions - 1))}
                className="grid size-8 place-items-center rounded-champ border border-encre-200 text-[14px] font-bold"
              >
                −
              </button>
              <span className="w-6 text-center text-[14px] font-bold tabular-nums">
                {companions}
              </span>
              <button
                type="button"
                onClick={() => setCompanions(Math.min(companions + 1, event.rsvpEnabled ? 10 : 4))}
                className="grid size-8 place-items-center rounded-champ border border-encre-200 text-[14px] font-bold"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Message */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Un petit mot (optionnel)"
          rows={2}
          className="w-full rounded-champ border border-encre-200 px-3 py-2.5 text-[14px] outline-none transition placeholder:text-encre-400 focus:border-encre-500 focus:ring-2 focus:ring-encre-200"
        />

        {error && (
          <p role="alert" className="text-[13px] font-semibold text-red-600">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!name.trim() || submitting}
          className="h-[48px] w-full rounded-bouton text-[15px] font-extrabold text-white transition hover:opacity-90 disabled:opacity-50"
          style={{ background: accent }}
        >
          {submitting ? "Envoi..." : attending ? "Confirmer ma présence" : "Envoyer ma réponse"}
        </button>
      </div>
    </div>
  );
}

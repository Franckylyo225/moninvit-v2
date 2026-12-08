import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useWedding } from "@/lib/wedding-store";
import { DEMO_BRIDE, DEMO_GROOM } from "@/lib/couple-photos";
import { eventTypeMeta, normalizeEventType, placeholderNamesFor } from "@/lib/ceremony-meta";
import {
  onboardingNextDestination,
  onboardingStepAfter,
  onboardingStepTitle,
} from "@/lib/onboarding-steps";
import { Field } from "@/components/auth/auth-layout";

const STEP = "/onboarding/prenoms";

export const Route = createFileRoute("/onboarding/prenoms")({
  head: () => ({ meta: [{ title: onboardingStepTitle(STEP, "Vos prénoms") }] }),
  component: StepPrenoms,
});

function StepPrenoms() {
  const { couple, updateCouple, setOnboardingStep } = useWedding();
  const navigate = useNavigate();
  // Empty by default: pre-filling with the demo names used to ship them
  // straight onto published invitations. They are placeholders only.
  const [partner1Name, setBride] = useState(couple.partner1Name ?? "");
  const [partner2Name, setGroom] = useState(couple.partner2Name ?? "");

  // Le type d'événement est désormais choisi avant cette étape : son
  // vocabulaire règle le titre et les prénoms d'exemple. Le formulaire lui-même
  // ne change pas encore — deux prénoms pour tous les types, comme un mariage.
  const eventType = normalizeEventType(couple.eventType);
  const meta = eventTypeMeta[eventType];
  const hints = placeholderNamesFor(eventType);
  const bridePlaceholder = hints.partner1Name || DEMO_BRIDE;
  const groomPlaceholder = hints.partner2Name || DEMO_GROOM;

  const valid = Boolean(partner1Name.trim() && partner2Name.trim());

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid) return;
        await updateCouple({
          partner1Name: partner1Name.trim(),
          partner2Name: partner2Name.trim(),
        });
        await setOnboardingStep(onboardingStepAfter(STEP));
        navigate({ to: onboardingNextDestination(STEP) });
      }}
      className="space-y-5"
    >
      <div>
        <h1 className="page-title">{meta.identityTitle}</h1>
        <p className="mt-2.5 text-sm text-muted-foreground">
          Ils apparaîtront en grand sur votre page d'invitation.
        </p>
      </div>

      <NamesPreview
        bride={partner1Name}
        groom={partner2Name}
        bridePlaceholder={bridePlaceholder}
        groomPlaceholder={groomPlaceholder}
      />

      <div className="space-y-3">
        <Field label="Premier prénom">
          <input
            required
            autoFocus
            maxLength={40}
            value={partner1Name}
            onChange={(e) => setBride(e.target.value)}
            className="wizard-input"
            placeholder={bridePlaceholder}
            autoComplete="off"
          />
        </Field>

        <div aria-hidden className="flex items-center gap-3">
          <span className="h-px flex-1 bg-champagne-light" />
          <span className="font-serif text-xl italic text-champagne">&amp;</span>
          <span className="h-px flex-1 bg-champagne-light" />
        </div>

        <Field label="Second prénom">
          <input
            required
            maxLength={40}
            value={partner2Name}
            onChange={(e) => setGroom(e.target.value)}
            className="wizard-input"
            placeholder={groomPlaceholder}
            autoComplete="off"
          />
        </Field>
      </div>

      <div className="pb-[env(safe-area-inset-bottom)]">
        <button
          type="submit"
          disabled={!valid}
          className="w-full btn-accent-gradient rounded-xl px-4 py-3.5 text-sm font-semibold disabled:opacity-40"
        >
          Continuer
        </button>
      </div>
    </form>
  );
}

/**
 * Live typographic preview: the two names set in the invitation's title face,
 * updated on every keystroke. A blank field shows its placeholder dimmed, so
 * the effect is visible without passing a demo name off as the user's own.
 */
function NamesPreview({
  bride,
  groom,
  bridePlaceholder,
  groomPlaceholder,
}: {
  bride: string;
  groom: string;
  bridePlaceholder: string;
  groomPlaceholder: string;
}) {
  const a = bride.trim();
  const b = groom.trim();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-champagne-light bg-gradient-to-br from-[#FDFBF7] to-[#F5EDDF] px-5 py-8">
      <span
        aria-hidden
        className="absolute inset-x-8 top-4 h-px bg-gradient-to-r from-transparent via-champagne/45 to-transparent"
      />
      <span
        aria-hidden
        className="absolute inset-x-8 bottom-4 h-px bg-gradient-to-r from-transparent via-champagne/45 to-transparent"
      />
      <p
        className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center font-serif text-[26px] leading-tight text-foreground"
        aria-live="polite"
      >
        <span className={a ? "break-words" : "break-words opacity-35"}>
          {a || bridePlaceholder}
        </span>
        <span className="text-champagne italic">&amp;</span>
        <span className={b ? "break-words" : "break-words opacity-35"}>
          {b || groomPlaceholder}
        </span>
      </p>
    </div>
  );
}

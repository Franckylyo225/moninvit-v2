import { trackCreation } from "@/lib/creation-analytics";
import { createFileRoute } from "@tanstack/react-router";
import { editSearch, useStep } from "@/components/creation/use-step";
import { DateStep } from "@/components/onboarding/steps/date-step";
import { updateCreation } from "@/lib/creation-draft";

export const Route = createFileRoute("/creer/dates")({
  validateSearch: editSearch,
  component: DateScreen,
});

function DateScreen() {
  const { retour } = Route.useSearch();
  const s = useStep("/creer/dates", !!retour);
  if (!s || !s.draft.family) return null;
  const { draft } = s;
  return (
    <DateStep
      key={draft.id}
      place={s.place}
      family={draft.family!}
      initial={{ date: draft.date, time: draft.time, venue: draft.venue, city: draft.city }}
      onChange={(f) => updateCreation({ ...f, city: f.city ?? "" })}
      onSubmit={(f) => {
        s.submit({ ...f, city: f.city ?? "", dated: true });
        if (!retour) trackCreation("event_details_completed", { step: "details" });
      }}
    />
  );
}

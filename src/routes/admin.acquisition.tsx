import { createFileRoute } from "@tanstack/react-router";
import { ComingPage } from "@/components/admin3/ComingPage";

export const Route = createFileRoute("/admin/acquisition")({
  head: () => ({ meta: [{ title: "Acquisition et conversion — Admin MonInvit" }] }),
  component: Acquisition,
});

function Acquisition() {
  return (
    <ComingPage eyebrow="PILOTAGE" title="Acquisition et conversion">
      D'où viennent les inscriptions, le parcours de création étape par étape et le délai avant publication.
    </ComingPage>
  );
}

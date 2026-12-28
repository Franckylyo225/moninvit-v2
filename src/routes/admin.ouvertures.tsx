import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getAdminOpenings, saveOpening } from "@/lib/admin-v3.functions";
import { OpeningsCatalogue } from "@/components/admin3/OpeningsCatalogue";
import { Empty, PageHead } from "@/components/admin3/ui";

export const Route = createFileRoute("/admin/ouvertures")({
  head: () => ({ meta: [{ title: "Ouvertures — Admin MonInvit" }] }),
  component: AdminOpenings,
});

function AdminOpenings() {
  const fetchOpenings = useServerFn(getAdminOpenings);
  const save = useServerFn(saveOpening);
  const qc = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey: ["admin", "openings"],
    queryFn: () => fetchOpenings(),
  });

  return (
    <>
      <PageHead eyebrow="Ce que l'éditeur propose, sans redéploiement" title="Ouvertures" />
      {data ? (
        <OpeningsCatalogue
          data={data}
          onSave={async (opening, patch) => {
            try {
              await save({ data: { opening, ...patch } });
              toast.success("Ouverture mise à jour.");
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Mise à jour impossible");
            }
            await qc.invalidateQueries({ queryKey: ["admin", "openings"] });
          }}
        />
      ) : error ? (
        <Empty>
          Impossible de lire les ouvertures.{" "}
          <button type="button" className="bt sm" onClick={() => void refetch()}>
            Réessayer
          </button>
        </Empty>
      ) : (
        <Empty>Chargement des ouvertures…</Empty>
      )}
    </>
  );
}

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, Pill, fmtDate } from "@/components/admin3/ui";
import { getLegacyPages, sendLegacyEmail } from "@/lib/legacy-page.functions";

/**
 * Invitations en ligne depuis la V1 : ce que chacun a choisi, et l'e-mail qui
 * propose le choix, envoyé un par un.
 */
export function LegacyPagesCard() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-legacy-pages"], queryFn: () => getLegacyPages() });
  const [asking, setAsking] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  if (!data?.length) return null;
  const waiting = data.filter((p) => !p.decidedAt).length;

  const send = async (eventId: string, again: boolean) => {
    setSending(eventId);
    try {
      await sendLegacyEmail({ data: { eventId, again } });
      toast.success("E-mail envoyé.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Envoi impossible.");
    }
    setSending(null);
    setAsking(null);
    void queryClient.invalidateQueries({ queryKey: ["admin-legacy-pages"] });
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <Card
        title="Pages de la première version"
        sub={`${waiting} sur ${data.length} en attente d'un choix`}
      >
        <div style={{ overflowX: "auto" }}>
          <table className="tb">
            <thead>
              <tr>
                <th>Page</th>
                <th>Date</th>
                <th>Choix</th>
                <th>E-mail</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.eventId}>
                  <td>
                    <a href={`/e/${p.slug}`} target="_blank" rel="noreferrer">
                      <b>{p.name || p.slug}</b>
                    </a>
                    <br />
                    <small className="mut">{p.email ?? "Sans adresse"}</small>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{fmtDate(p.eventDate)}</td>
                  <td>
                    {!p.decidedAt ? (
                      <Pill tone="gy">Pas encore choisi</Pill>
                    ) : (
                      <Pill tone="gr">
                        {p.design === "v2" ? "Nouveau design" : "Garde sa page"}
                      </Pill>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {p.emailedAt ? `Envoyé le ${fmtDate(p.emailedAt)}` : "Pas envoyé"}
                  </td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    {p.decidedAt || !p.email ? null : asking === p.eventId ? (
                      <>
                        <button
                          type="button"
                          className="bt"
                          disabled={sending !== null}
                          onClick={() => void send(p.eventId, !!p.emailedAt)}
                        >
                          {sending === p.eventId ? "Envoi…" : "Confirmer l'envoi"}
                        </button>{" "}
                        <button
                          type="button"
                          className="bt"
                          disabled={sending !== null}
                          onClick={() => setAsking(null)}
                        >
                          Annuler
                        </button>
                      </>
                    ) : (
                      <button type="button" className="bt" onClick={() => setAsking(p.eventId)}>
                        {p.emailedAt ? "Renvoyer" : "Envoyer l'e-mail"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

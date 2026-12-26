import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Card, Empty, Pill, fmtDate } from "@/components/admin3/ui";
import { getCreationSwitch, setCreationMode } from "@/lib/admin-v3.functions";

type State = Awaited<ReturnType<typeof getCreationSwitch>>;
type Mode = State["mode"];

const MODES: { value: Mode; label: string; tone: "gy" | "am" | "gr"; sub: string }[] = [
  {
    value: "off",
    label: "Arrêté",
    tone: "gy",
    sub: "Tous les visiteurs suivent l'ancien parcours : compte d'abord, invitation ensuite.",
  },
  {
    value: "test",
    label: "En test",
    tone: "am",
    sub: "Seuls les navigateurs qui ont ouvert le lien de test voient le nouveau parcours.",
  },
  {
    value: "on",
    label: "Actif",
    tone: "gr",
    sub: "Tous les visiteurs créent leur invitation avant de s'inscrire.",
  },
];

/** Réglages > Général : met en service, ou coupe, la création sans compte. */
export function CreationSwitch() {
  const load = useServerFn(getCreationSwitch);
  const save = useServerFn(setCreationMode);
  const qc = useQueryClient();
  const { data, error } = useQuery({
    queryKey: ["admin", "creation-switch"],
    queryFn: () => load(),
  });
  if (!data)
    return (
      <Card title="Création sans compte">
        <Empty>
          {error ? (error instanceof Error ? error.message : "Lecture impossible.") : "Chargement…"}
        </Empty>
      </Card>
    );
  return (
    <CreationSwitchView
      state={data}
      onApply={async (mode) => {
        await save({ data: { mode } });
        await qc.invalidateQueries({ queryKey: ["admin", "creation-switch"] });
      }}
    />
  );
}

export function CreationSwitchView({
  state,
  onApply,
}: {
  state: State;
  onApply: (mode: Mode) => Promise<void>;
}) {
  const [picked, setPicked] = useState<Mode | null>(null);
  const [busy, setBusy] = useState(false);
  const current = MODES.find((m) => m.value === state.mode) ?? MODES[0];
  const choice = picked ?? state.mode;
  const locked = !state.ready || state.forcedOff;

  async function apply() {
    setBusy(true);
    try {
      await onApply(choice);
      setPicked(null);
      toast.success(`Création sans compte : ${MODES.find((m) => m.value === choice)?.label}.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Modification impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    const link = `${window.location.origin}/creer?essai=1`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Lien de test copié.");
    } catch {
      toast.error(`Copie refusée. Le lien : ${link}`);
    }
  }

  return (
    <Card title="Création sans compte">
      <div className="row" style={{ gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <Pill tone={current.tone} dot>
          {current.label}
        </Pill>
        {state.changedAt ? (
          <span className="mut" style={{ fontSize: 13 }}>
            Dernier réglage : {fmtDate(state.changedAt)}
          </span>
        ) : null}
      </div>
      {locked ? (
        <p role="status" style={{ fontSize: 13.5, marginBottom: 14 }}>
          {state.forcedOff
            ? "Le parcours est coupé par la configuration de l'hébergement (CREATION_SANS_COMPTE). Retirez cette variable pour le régler ici."
            : "La base n'est pas encore prête : la migration 0012 doit être appliquée."}
        </p>
      ) : null}
      <fieldset disabled={locked || busy} style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="sr-only">État du parcours</legend>
        {MODES.map((m) => (
          <label
            key={m.value}
            className="row"
            style={{
              gap: 12,
              padding: "12px 0",
              minHeight: 44,
              borderTop: "1px solid #F1ECE8",
              alignItems: "flex-start",
              cursor: locked ? "default" : "pointer",
              opacity: locked ? 0.6 : 1,
            }}
          >
            <input
              type="radio"
              name="creation-mode"
              value={m.value}
              checked={choice === m.value}
              onChange={() => setPicked(m.value)}
              style={{ width: 20, height: 20, flex: "none", accentColor: "#16110F" }}
            />
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontWeight: 700, fontSize: 14 }}>{m.label}</span>
              <span className="mut" style={{ display: "block", fontSize: 13 }}>
                {m.sub}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {state.ready ? (
        <p className="mut" style={{ fontSize: 13, margin: "12px 0 0" }}>
          Invitations enregistrées dans un compte ces 7 derniers jours : <b>{state.saved}</b>. En
          attente d'une inscription : <b>{state.waiting}</b>.
        </p>
      ) : null}
      <div
        className="row"
        style={{ gap: 10, justifyContent: "flex-end", marginTop: 16, flexWrap: "wrap" }}
      >
        <button type="button" className="bt" disabled={locked} onClick={() => void copyLink()}>
          Copier le lien de test
        </button>
        <button
          type="button"
          className="bt ink"
          disabled={locked || busy || choice === state.mode}
          onClick={() => void apply()}
        >
          {busy ? "Application…" : "Appliquer"}
        </button>
      </div>
    </Card>
  );
}

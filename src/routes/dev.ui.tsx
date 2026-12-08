import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Users, CalendarDays, Trash2, Eye, Share2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/ui/premium-badge";
import { OfferCard } from "@/components/ui/offer-card";
import { GuestGauge } from "@/components/ui/guest-gauge";
import { PriceChangeBanner } from "@/components/ui/price-change-banner";
import { StatTile } from "@/components/ui/stat-tile";
import { Chip } from "@/components/ui/chip";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { Segmented } from "@/components/ui/segmented";
import { Stepper } from "@/components/ui/stepper";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { showToast, ToastProvider } from "@/components/ui/toast-v2";

export const Route = createFileRoute("/dev/ui")({
  component: DevUiPage,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="font-titre text-xl text-encre-900">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="font-marque text-[11px] uppercase tracking-[0.08em] text-encre-500">{label}</p>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

function DevUiPage() {
  const [toggle1, setToggle1] = useState(false);
  const [toggle2, setToggle2] = useState(true);
  const [segment, setSegment] = useState<"tous" | "confirmes" | "attente">("tous");
  const [stepperVal, setStepperVal] = useState(2);
  const [chipActive, setChipActive] = useState("mariage");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLevel, setConfirmLevel] = useState<1 | 2>(1);
  const [selectedOffer, setSelectedOffer] = useState<"standard" | "premium">("standard");

  return (
    <div className="mx-auto max-w-2xl space-y-10 px-4 py-8">
      <div>
        <p className="font-marque text-[11px] uppercase tracking-[0.08em] text-encre-500">
          Galerie de composants
        </p>
        <h1 className="font-titre text-[28px] text-encre-900">Design system V2</h1>
        <p className="mt-1 text-[13.5px] text-encre-700">
          Page de développement. Tous les composants dans tous leurs états.
        </p>
      </div>

      {/* Buttons */}
      <Section title="Button">
        <Row label="Variantes — taille md">
          <Button variant="primary">Principal</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="tinted">Teinté</Button>
          <Button variant="ghost">Fantôme</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="link">Lien</Button>
        </Row>
        <Row label="Taille lg">
          <Button variant="primary" size="lg">Principal lg</Button>
          <Button variant="secondary" size="lg">Secondaire lg</Button>
        </Row>
        <Row label="Pilule (site public)">
          <Button variant="primary" size="pilule">Inscription</Button>
          <Button variant="secondary" size="pilule">Connexion</Button>
        </Row>
        <Row label="Avec icône">
          <Button variant="primary"><Heart className="size-[18px]" /> Publier</Button>
          <Button variant="tinted"><Share2 className="size-[18px]" /> Partager</Button>
        </Row>
        <Row label="Désactivé">
          <Button variant="primary" disabled>Désactivé</Button>
          <Button variant="secondary" disabled>Désactivé</Button>
        </Row>
      </Section>

      {/* PremiumBadge */}
      <Section title="PremiumBadge">
        <Row label="Variantes">
          <PremiumBadge variant="chip" />
          <PremiumBadge variant="chip" label="Inclus dans Premium" />
          <PremiumBadge variant="line" />
          <PremiumBadge variant="card" />
        </Row>
      </Section>

      {/* OfferCard */}
      <Section title="OfferCard">
        <div className="grid gap-4 sm:grid-cols-2">
          <OfferCard
            tier="standard"
            price={9900}
            features={["100 invités", "21 jours en ligne", "Tableau de bord"]}
            selected={selectedOffer === "standard"}
            onSelect={() => setSelectedOffer("standard")}
          />
          <OfferCard
            tier="premium"
            price={14900}
            features={["Invités illimités", "12 mois en ligne", "Livre d'or", "Sections avancées"]}
            selected={selectedOffer === "premium"}
            onSelect={() => setSelectedOffer("premium")}
            recommended
          />
        </div>
        <Row label="Avec promotion">
          <OfferCard
            tier="premium"
            price={11900}
            originalPrice={14900}
            features={["Invités illimités", "12 mois en ligne"]}
            selected={false}
            onSelect={() => {}}
            recommended
          />
        </Row>
      </Section>

      {/* GuestGauge */}
      <Section title="GuestGauge">
        <div className="max-w-xs space-y-4">
          <GuestGauge current={35} max={100} />
          <GuestGauge current={82} max={100} />
          <GuestGauge current={100} max={100} />
        </div>
      </Section>

      {/* PriceChangeBanner */}
      <Section title="PriceChangeBanner">
        <PriceChangeBanner oldPrice={9900} newPrice={11900} />
      </Section>

      {/* StatTile */}
      <Section title="StatTile">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Invités" value="47" icon={Users} />
          <StatTile label="Confirmés" value="32" icon={Heart} trend={{ value: "+8", positive: true }} />
          <StatTile label="En attente" value="15" icon={CalendarDays} />
          <StatTile label="Vues" value="284" icon={Eye} trend={{ value: "-3", positive: false }} />
        </div>
      </Section>

      {/* Chip */}
      <Section title="Chip">
        <Row label="Sélection filtre">
          {["mariage", "entreprise", "anniversaire", "baptême"].map((c) => (
            <Chip key={c} active={chipActive === c} onClick={() => setChipActive(c)}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </Chip>
          ))}
        </Row>
      </Section>

      {/* ToggleSwitch */}
      <Section title="ToggleSwitch">
        <Row label="États">
          <ToggleSwitch checked={toggle1} onChange={setToggle1} label="Notifications" />
          <ToggleSwitch checked={toggle2} onChange={setToggle2} label="Livre d'or" />
          <ToggleSwitch checked={false} onChange={() => {}} label="Désactivé" disabled />
        </Row>
      </Section>

      {/* Segmented */}
      <Section title="Segmented">
        <Segmented
          value={segment}
          onChange={setSegment}
          options={[
            { value: "tous", label: "Tous" },
            { value: "confirmes", label: "Confirmés" },
            { value: "attente", label: "En attente" },
          ]}
        />
      </Section>

      {/* Stepper */}
      <Section title="Stepper">
        <Row label="Nombre d'accompagnants">
          <Stepper value={stepperVal} onChange={setStepperVal} min={0} max={10} />
        </Row>
      </Section>

      {/* ConfirmDialog */}
      <Section title="ConfirmDialog">
        <Row label="Niveaux de suppression">
          <Button
            variant="danger"
            onClick={() => { setConfirmLevel(1); setConfirmOpen(true); }}
          >
            <Trash2 /> Niveau 1 (annulable)
          </Button>
          <Button
            variant="danger"
            onClick={() => { setConfirmLevel(2); setConfirmOpen(true); }}
          >
            <Trash2 /> Niveau 2 (taper SUPPRIMER)
          </Button>
        </Row>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Supprimer cet événement"
          subtitle="Cette action est irréversible. Toutes les données seront perdues."
          level={confirmLevel}
          items={confirmLevel === 2 ? [{ text: "L'événement « Mariage Aya & Konan »" }, { text: "47 invités" }, { text: "32 réponses" }] : undefined}
          onConfirm={() => {
            setConfirmOpen(false);
            showToast(
              confirmLevel === 1 ? "Événement supprimé" : "Événement définitivement supprimé",
              confirmLevel === 1 ? { undoAction: () => showToast("Suppression annulée") } : undefined,
            );
          }}
        />
      </Section>

      {/* Toast */}
      <Section title="Toast">
        <Row label="Actions">
          <Button variant="tinted" onClick={() => showToast("Modifications enregistrées")}>
            Toast simple
          </Button>
          <Button
            variant="tinted"
            onClick={() =>
              showToast("Invité supprimé", { undoAction: () => showToast("Annulation effectuée") })
            }
          >
            Toast avec annuler
          </Button>
        </Row>
      </Section>

      <ToastProvider />
    </div>
  );
}

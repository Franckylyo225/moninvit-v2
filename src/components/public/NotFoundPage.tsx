import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { whatsappSupportUrl } from "@/lib/support-contact";

type Variant = "invitation" | "page";

const COPY: Record<Variant, { title: string; lead: string; checks: string[] }> = {
  invitation: {
    title: "Cette invitation est introuvable",
    lead: "Le lien est peut-être incomplet, ou la page n'est pas encore en ligne.",
    checks: [
      "le lien est complet, du début jusqu'à la fin (moninvit.com/…)",
      "aucun espace ni caractère ne s'est ajouté en le copiant",
      "l'organisateur a bien publié sa page : demandez-lui de vous renvoyer le lien",
    ],
  },
  page: {
    title: "Cette page est introuvable",
    lead: "Le lien est peut-être incomplet, ou la page a été déplacée.",
    checks: [
      "le lien est complet, du début jusqu'à la fin (moninvit.com/…)",
      "aucun espace ni caractère ne s'est ajouté en le copiant",
      "s'il s'agit d'une invitation, demandez à l'organisateur de vous renvoyer le lien",
    ],
  },
};

/** Page d'erreur 404 (maquette V3.30), pour les invitations et le reste du site. */
export function NotFoundPage({ variant = "page" }: { variant?: Variant }) {
  const c = COPY[variant];
  return (
    <div className="min-h-dvh bg-v3-bg font-site text-[15px] leading-[1.45] text-v3-ink">
      <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-5 pb-[26px]">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" aria-label="MonInvit, accueil" className="flex h-11 items-center">
            <img src="/media/a53d13c7-logo-moninvit.png" alt="MonInvit" className="h-7 w-auto" />
          </Link>
          <span className="inline-flex h-[26px] items-center rounded-pilule bg-[#FCE6EC] px-2.5 text-[12px] font-bold text-framboise-500">
            Erreur 404
          </span>
        </div>

        <Illustration />

        <div className="text-center">
          <h1 className="font-site text-[28px] leading-[1.08] font-bold tracking-[-0.025em]">{c.title}</h1>
          <p className="mt-2.5 text-[15px] text-v3-muted">{c.lead}</p>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-[24px] border border-v3-border bg-white p-[18px]">
          <span className="text-[12px] font-bold tracking-[0.08em] text-v3-muted-light uppercase">
            Vérifiez que
          </span>
          {c.checks.map((t) => (
            <div key={t} className="flex items-start gap-2.5 text-[14px] text-[#4A423E]">
              <span
                aria-hidden="true"
                className="mt-px grid size-[22px] flex-none place-items-center rounded-full bg-[#FCE6EC] text-framboise-500"
              >
                <Check size={12} strokeWidth={3} />
              </span>
              <span>{t}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-2.5 pt-6">
          <Link
            to="/"
            className="flex h-14 w-full items-center justify-center rounded-pilule bg-v3-ink text-[16px] font-bold text-white"
          >
            Retour à l'accueil
          </Link>
          <Link
            to="/bienvenue"
            className="flex h-14 w-full items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white text-[16px] font-bold"
          >
            Créer ma propre invitation
          </Link>
          <p className="mt-1 text-center text-[13.5px] text-v3-muted">
            Besoin d'aide ?{" "}
            <a
              href={whatsappSupportUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-bold text-v3-ink underline underline-offset-[3px]"
            >
              Écrivez-nous sur WhatsApp
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}

/** Enveloppe ouverte d'où dépasse la carte « 404 ». */
function Illustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[236px] w-[220px] shrink-0">
      <div className="absolute top-[22px] left-0 size-[220px] rounded-full bg-[radial-gradient(circle,#FBE3E9_0%,rgba(251,227,233,0)_70%)]" />
      <div className="absolute top-[30px] left-0 h-[200px] w-[220px] motion-safe:animate-[fl404_5s_ease-in-out_infinite]">
        <svg width="220" height="200" viewBox="0 0 220 200" className="absolute top-0 left-0">
          <path
            d="M10 70L110 8L210 70Z"
            fill="#E9DDD4"
            stroke="#E2D7CF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="10" y="70" width="200" height="120" rx="12" fill="#E9DDD4" />
        </svg>
        <div className="absolute top-4 left-[30px] flex h-[118px] w-40 flex-col items-center rounded-[12px] border border-v3-border bg-white pt-3 shadow-[0_10px_24px_rgba(22,17,15,.08)] motion-safe:animate-[cd404_5s_ease-in-out_.4s_infinite]">
          <span className="font-brand-serif text-[50px] leading-none font-semibold italic">
            404
          </span>
          <span className="mt-1 font-site text-[10px] font-bold tracking-[0.12em] whitespace-nowrap text-v3-muted-light">
            PAGE INTROUVABLE
          </span>
        </div>
        <svg width="220" height="200" viewBox="0 0 220 200" className="absolute top-0 left-0">
          <path
            d="M10 82Q10 70 22 70L110 132L198 70Q210 70 210 82V178Q210 190 198 190H22Q10 190 10 178Z"
            fill="#F4ECE6"
            stroke="#E2D7CF"
            strokeWidth="1.5"
          />
          <path d="M12 186L92 120M208 186L128 120" stroke="#E2D7CF" strokeWidth="1.5" />
          <g transform="translate(110 134)">
            <circle r="16" fill="#E82050" />
            <path
              d="M-2 -9L3 -2L-2 3L3 10"
              stroke="#FFFFFF"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

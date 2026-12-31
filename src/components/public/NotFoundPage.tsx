import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { whatsappSupportUrl } from "@/lib/support-contact";
import { themeThumbUrl } from "@/lib/theme-thumb-url";

type Variant = "invitation" | "page";

const COPY: Record<Variant, { title: [string, string]; lead: string; checks: string[] }> = {
  invitation: {
    title: ["Cette invitation", "est introuvable."],
    lead: "Le lien est peut-être incomplet, ou la page n'est pas encore en ligne.",
    checks: [
      "le lien est complet, du début jusqu'à la fin (moninvit.com/…)",
      "aucun espace ni caractère ne s'est ajouté en le copiant",
      "l'organisateur a bien publié sa page : demandez-lui de vous renvoyer le lien",
    ],
  },
  page: {
    title: ["Cette page", "est introuvable."],
    lead: "Le lien est peut-être incomplet, ou la page a été déplacée.",
    checks: [
      "le lien est complet, du début jusqu'à la fin (moninvit.com/…)",
      "aucun espace ni caractère ne s'est ajouté en le copiant",
      "s'il s'agit d'une invitation, demandez à l'organisateur de vous renvoyer le lien",
    ],
  },
};

const NAV = [
  ["/mariages", "Mariages"],
  ["/evenements", "Événements"],
  ["/modeles", "Modèles"],
  ["/tarifs", "Tarifs"],
  ["/comment-ca-marche", "Comment ça marche"],
] as const;

/**
 * Page d'erreur 404, dans l'esprit du hero de l'accueil : le téléphone tient
 * lieu de zéro. Une invitation introuvable reste sobre (ce peut être un
 * hommage) : une enveloppe fermée, ni confettis ni menu du site.
 *
 * Elle est chargée avec toutes les pages, invitations comprises : elle se passe
 * donc de la feuille de style et des composants du site vitrine.
 */
export function NotFoundPage({ variant = "page" }: { variant?: Variant }) {
  const c = COPY[variant];
  const onSite = variant === "page";

  React.useEffect(() => {
    const before = document.title;
    const mine = `${onSite ? "Page" : "Invitation"} introuvable — MonInvit`;
    document.title = mine;
    return () => {
      // La page suivante a peut-être déjà posé le sien.
      if (document.title === mine) document.title = before;
    };
  }, [onSite]);

  return (
    <div className="nf relative isolate flex min-h-dvh flex-col overflow-hidden bg-v3-bg font-site text-[16px] leading-[1.5] text-v3-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div aria-hidden="true" className="nf-tint" />
      {onSite && <Confetti />}

      <header className="mx-auto flex h-[72px] w-full max-w-[1240px] flex-none items-center gap-7 px-5 lg:h-[84px] lg:px-10">
        <Link to="/" aria-label="MonInvit, accueil" className="flex h-11 flex-none items-center">
          <img src="/media/a53d13c7-logo-moninvit.png" alt="MonInvit" className="h-[30px] w-auto" />
        </Link>
        {onSite && (
          <>
            <nav
              aria-label="Site"
              className="hidden items-center gap-7 text-[15px] font-semibold text-[#3A322E] lg:flex"
            >
              {NAV.map(([to, label]) => (
                <Link
                  key={to}
                  to={to}
                  className="flex h-11 items-center underline-offset-[5px] hover:underline"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <Link
              to="/login"
              className="ml-auto flex h-11 items-center px-2.5 text-[15px] font-bold"
            >
              Connexion
            </Link>
          </>
        )}
      </header>

      <main className="mx-auto grid w-full max-w-[1240px] flex-1 content-center items-center gap-y-7 px-5 pt-1 pb-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:gap-x-14 lg:px-10 lg:pt-2 lg:pb-16">
        <div className="lg:order-2">
          <FourOhFour onSite={onSite} />
        </div>

        <div className="mx-auto w-full max-w-[560px] text-center lg:mx-0 lg:text-left">
          <span className="inline-flex h-9 items-center gap-2 rounded-pilule bg-white pr-4 pl-1.5 text-[14px] font-bold shadow-[0_6px_18px_-8px_rgba(22,17,15,.22)]">
            <span
              aria-hidden="true"
              className="grid size-6 place-items-center rounded-full bg-[#FCD5DF]"
            >
              <span className="size-2 rounded-full bg-[#E82050]" />
            </span>
            Erreur 404
          </span>
          <h1 className="mt-4 font-site text-[clamp(34px,10.4vw,46px)] leading-[1.03] font-extrabold tracking-[-0.035em] lg:mt-6 lg:text-[clamp(50px,4.7vw,66px)]">
            {c.title[0]} <span className="block text-[#E82050]">{c.title[1]}</span>
          </h1>
          <p className="mx-auto mt-4 max-w-[460px] text-balance text-[16.5px] leading-[1.55] text-[#4A423E] lg:mx-0 lg:mt-5 lg:text-[19px]">
            {c.lead}
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center lg:mt-8 lg:justify-start">
            <Link
              to="/"
              className="flex h-14 items-center justify-center rounded-pilule bg-framboise-500 px-7 text-[16px] font-bold whitespace-nowrap text-white transition-colors hover:bg-framboise-600"
            >
              Retour à l'accueil
            </Link>
            <Link
              to="/creer"
              className="flex h-14 items-center justify-center rounded-pilule border-[1.5px] border-v3-border-soft bg-white px-7 text-[16px] font-bold whitespace-nowrap transition-colors hover:border-v3-hover"
            >
              Créer mon invitation
            </Link>
          </div>

          <div className="mt-8 border-t border-[#E3DAD3] pt-6 text-left lg:mt-9">
            <h2 className="font-site text-[14px] font-bold">Vérifiez que</h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              {c.checks.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[14.5px] text-[#4A423E]">
                  <span
                    aria-hidden="true"
                    className="mt-px grid size-[22px] flex-none place-items-center rounded-full bg-[#FCE6EC] text-framboise-500"
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span className="text-pretty">{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[14.5px] text-v3-muted">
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
        </div>
      </main>
    </div>
  );
}

/** « 4 0 4 », où le zéro est le téléphone du site. */
function FourOhFour({ onSite }: { onSite: boolean }) {
  return (
    <div aria-hidden="true" className="nf-404">
      <span>4</span>
      <span className="nf-phone">
        <span className="nf-screen">
          <span className="nf-island" />
          {onSite ? (
            SCREENS.map((id) => (
              <img key={id} src={themeThumbUrl(id)} alt="" width={585} height={1266} />
            ))
          ) : (
            <Envelope />
          )}
        </span>
      </span>
      <span>4</span>
    </div>
  );
}

const SCREENS = ["wax-soleils", "hibiscus", "gala-heure-bleue"];

function Envelope() {
  return (
    <span className="nf-letter">
      <svg viewBox="0 0 220 150" fill="none" stroke="#DCCEC3" strokeWidth="1.6">
        <rect x="5" y="5" width="210" height="140" rx="10" fill="#FFFFFF" />
        <path d="M8 142L88 72M212 142L132 72" />
        <path d="M7 9L102 86Q110 92 118 86L213 9" fill="#FBF7F3" strokeLinejoin="round" />
        <circle cx="110" cy="86" r="15" fill="#E82050" stroke="none" />
      </svg>
      <i />
      <i />
    </span>
  );
}

/** Gauche en %, haut en %, forme, couleur, angle ; `true` : grand écran seulement. */
const PIECES: [number, number, string, string, number, boolean?][] = [
  [4, 11, "rect", "#E82050", 62],
  [94, 13, "rond", "#F4A6B8", 0],
  [97, 47, "rect", "#E9B949", 110],
  [2, 58, "ruban", "#C9A27A", 150],
  [46, 14, "ruban", "#C9A27A", 32, true],
  [31, 12, "rect", "#E9B949", 75, true],
  [49, 88, "rond", "#E82050", 0, true],
  [90, 90, "rect", "#E82050", 80, true],
  [64, 93, "ruban", "#F4A6B8", 130, true],
];

function Confetti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      {PIECES.map(([left, top, shape, color, angle, wide], n) => (
        <i
          key={n}
          className={`nf-conf ${shape}${wide ? " wide" : ""}`}
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              background: color,
              "--r": `${angle}deg`,
              animationDelay: `${-1.3 * n}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* Tout se règle sur --u : un centième de la largeur du « 404 ». */
const CSS = `
.nf-tint{position:absolute;inset:0;z-index:-20;pointer-events:none;background:radial-gradient(ellipse 60% 75% at 76% 48%,#FBDFE6 0%,rgba(246,243,239,0) 72%)}
.nf-404{--u:min(3.5px,.86vw);display:flex;align-items:center;justify-content:center;font-size:calc(var(--u)*62);line-height:1;font-weight:800;letter-spacing:-.05em;color:#16110F;user-select:none}
.nf-phone{position:relative;z-index:1;flex:none;width:calc(var(--u)*31);aspect-ratio:236/490;margin:0 calc(var(--u)*-2.2) 0 calc(var(--u)*.2);padding:calc(var(--u)*.9);border-radius:calc(var(--u)*5.6);background:linear-gradient(150deg,#4A4643 0%,#1F1C1B 42%,#2E2A28 70%,#45413E 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),0 2px 4px rgba(22,17,15,.14),0 30px 54px -22px rgba(22,17,15,.5);transform:rotate(4deg);animation:nf-float 6s ease-in-out infinite alternate}
.nf-screen{position:relative;display:block;width:100%;height:100%;overflow:hidden;border-radius:calc(var(--u)*4.7);background:#F1E7DF}
.nf-screen img{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:top;opacity:0;animation:nf-show 12s linear infinite}
.nf-screen img:nth-of-type(1){opacity:1;animation:none}
.nf-screen img:nth-of-type(2){animation-delay:0s}
.nf-screen img:nth-of-type(3){animation-delay:4s}
.nf-island{position:absolute;z-index:2;top:calc(var(--u)*1.2);left:50%;width:30%;height:calc(var(--u)*2.4);transform:translateX(-50%);border-radius:99px;background:#0E0B0A}
.nf-letter{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*1.6)}
.nf-letter svg{width:80%;height:auto;margin-bottom:calc(var(--u)*1.6);filter:drop-shadow(0 8px 12px rgba(22,17,15,.1))}
.nf-letter i{display:block;width:46%;height:calc(var(--u)*1.1);border-radius:99px;background:#DFD1C6}
.nf-letter i:last-child{width:28%}
.nf-conf{position:absolute;display:block;opacity:.85;transform:rotate(var(--r));animation:nf-drift 7s ease-in-out infinite alternate}
@media (max-width:1023px){.nf-conf.wide{display:none}}
.nf-conf.rect{width:8px;height:14px;border-radius:2px}
.nf-conf.rond{width:9px;height:9px;border-radius:50%}
.nf-conf.ruban{width:4px;height:18px;border-radius:4px}
@keyframes nf-float{from{transform:translateY(4px) rotate(4deg)}to{transform:translateY(-6px) rotate(2.5deg)}}
@keyframes nf-show{0%,30%{opacity:0}34%,63%{opacity:1}67%,100%{opacity:0}}
@keyframes nf-drift{to{transform:translate(6px,-14px) rotate(calc(var(--r) + 40deg))}}
@media (max-width:1023px){.nf-404{--u:min(3px,.62vw)}.nf-tint{background:radial-gradient(ellipse 110% 46% at 50% 20%,#FBDFE6 0%,rgba(246,243,239,0) 74%)}}
@media (min-width:1024px){.nf-404{--u:min(5.4px,.4vw,.62vh)}}
@media (prefers-reduced-motion:reduce){.nf-phone,.nf-conf,.nf-screen img{animation:none}}
`;

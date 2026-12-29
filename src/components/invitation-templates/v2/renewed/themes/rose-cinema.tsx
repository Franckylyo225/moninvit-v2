import * as React from "react";
import { familyCopy } from "@/lib/family-copy";
import { eventName } from "@/lib/event-family";
import { isDark, legible, mix } from "@/lib/link-card/color";
import type { StoryItem } from "../../../blocks";
import type { V2Data } from "../../runtime";
import {
  Caption,
  Countdown,
  Cta,
  defineTheme,
  icon,
  Names,
  Photo,
  phrases,
  Scene,
  u,
} from "../kit";
import type { Hero, Pal } from "../kit";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Rose Cinéma : l'accueil d'une plateforme de films, dont le mariage est à
 * l'affiche. Une photo plein cadre qui se fond dans la nuit, le titre, deux
 * actions ; puis des rangées à parcourir. Tout ce qui s'affiche vient de
 * l'organisateur : ni note, ni durée, ni bouton de lecture sans film.
 */
const ROSE = "#EC6F98";
const NIGHT = "#100C10";
const IVORY = "#FFF8F5";
/** Le rose des détails : lisible même posé sur une photo, quelle que soit la couleur choisie. */
const detail = (p: Pal) => legible(p.acc, NIGHT, 6.5);

const CSS = `
§ .r-page{font-variation-settings:"opsz" 20}
§ .c-shot{position:absolute;left:0;top:0;width:100%;height:calc(var(--u)*590);overflow:hidden;z-index:-1}
§ .c-shot .r-ph{height:92%;transform-origin:50% 0;animation:mi-rose-cinema-settle 5s cubic-bezier(.16,.7,.2,1) both}
@keyframes mi-rose-cinema-settle{from{transform:scale(1.07)}to{transform:none}}
§ .c-shot .r-pat{height:74%}
§ .c-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgb(16 12 16/.84) 0,rgb(16 12 16/.72) 9%,rgb(16 12 16/.26) 18%,rgb(16 12 16/0) 29%),linear-gradient(180deg,rgb(16 12 16/0) 38%,rgb(16 12 16/.5) 56%,rgb(16 12 16/.88) 70%,var(--bg) 90%)}
§ .c-nav{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;padding:6px 14px 6px 24px}
§ .c-logo{font-family:var(--disp);font-weight:var(--dw);font-size:23px;line-height:1;white-space:nowrap;color:var(--rose)}
§ .c-nav div{display:flex}
§ .c-nav a{display:flex;align-items:center;min-height:44px;padding:0 10px;font-weight:600;font-size:14.5px;color:${IVORY};text-decoration:none}
§ .c-nav a:hover{color:${IVORY};opacity:.8}
§ .c-nav a:focus-visible,§ .c-more:focus-visible,§ .c-ch:focus-visible,§ .c-tale:focus-visible{outline:2px solid ${IVORY};outline-offset:2px;border-radius:6px}
§ .c-cap{display:flex;align-items:center;gap:12px}
§ .c-cap::before{content:"";flex:none;width:26px;height:2px;background:var(--rose)}
§ .r-cap{letter-spacing:.02em;text-transform:none;font-size:15px;text-align:left}
§ .c-when{margin:0;font-weight:600;font-size:16.5px;line-height:1.5;text-wrap:balance}
§ .c-when span{display:block}
§ .c-when span::first-letter{text-transform:uppercase}
§ .c-when span+span{font-weight:500;color:var(--tx)}
§ .c-acts{display:flex;flex-wrap:wrap;gap:10px;width:100%;margin-top:24px}
§ .r-cta{flex:1 1 auto;min-height:54px;padding:0 14px;font-weight:700}
§ .c-more{flex:0 1 auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:54px;padding:0 14px;border-radius:var(--Rb);background:rgb(255 248 245/.14);color:${IVORY};font-weight:600;font-size:15.5px;text-decoration:none;white-space:nowrap}
§ .c-more:hover{color:${IVORY};background:rgb(255 248 245/.22)}

§ .k-sec{padding:60px 24px 0;align-items:stretch;text-align:left}
§ .k-body>.k-sec:first-child{padding-top:16px}
§ .r-page .k-h2{font-family:var(--body)!important}
§ .k-h2{margin:0;max-width:none;font-weight:700;font-size:23px;line-height:1.25;letter-spacing:-.015em}
§ .k-h3{font-size:29px;line-height:1.12}
§ .k-p{max-width:none;margin-top:12px}
§ .k-card{margin-top:18px}
§ .k-h3,§ .k-p,§ .c-lead,§ .k-ev div,§ .c-place p,§ .c-end dd,§ .c-when{min-width:0;overflow-wrap:anywhere}
§ .c-lead{margin:14px 0 0;font-size:18px;line-height:1.6;color:var(--ink);text-wrap:pretty;white-space:pre-line}
§ .k-sig{margin-top:16px}

§ .c-soon{position:relative;isolation:isolate;display:flex;flex-direction:column;justify-content:flex-end;margin-top:60px;padding:32px 24px 34px;overflow:hidden;background:linear-gradient(200deg,var(--glow),var(--card) 72%);color:${IVORY}}
§ .c-soon.is-ph{min-height:520px;background:var(--bg)}
§ .c-soon>img{position:absolute;left:0;top:2px;z-index:-2;width:100%;height:calc(100% - 4px);object-fit:cover;object-position:50% 30%}
§ .c-soon.is-ph::after{content:"";position:absolute;inset:-1px;z-index:-1;background:linear-gradient(0deg,var(--bg) 8px,rgb(16 12 16/.9) 110px,rgb(16 12 16/.78) 262px,rgb(16 12 16/.1) 392px,rgb(16 12 16/0) 440px,var(--bg) calc(100% - 5px))}
§ .c-soon .k-eb{color:${IVORY};font-family:var(--body);font-weight:700;font-size:23px;line-height:1.25;letter-spacing:-.015em;text-transform:none}
§ .k-cdbox{display:flex;flex-wrap:wrap;align-items:flex-end;row-gap:18px;max-width:none;margin-top:12px}
§ .k-cdd{flex:0 0 auto;padding-right:18px}
§ .k-cdd b{font-size:92px;line-height:.86;letter-spacing:-.04em;color:var(--rose)}
§ .k-cdd .k-jj{font-size:62px;line-height:1}
§ .k-cdd span,§ .k-cdr span{margin-top:8px;font-size:14px;font-weight:600;color:var(--tx)}
§ .k-cdr{flex:1 1 212px;margin:0;padding:0;border:0}
§ .k-cdr>div{align-items:flex-start;gap:0;padding-left:12px}
§ .k-cdr>div:first-child{padding-left:0}
§ .k-cdr>div+div{border-left:1px solid rgb(255 248 245/.26)}
§ .k-cdr b{font-size:32px;color:${IVORY}}
§ .k-cddate{margin-top:20px;font-family:var(--body);font-weight:600;font-size:16.5px;color:${IVORY}}

§ .c-row{display:flex;gap:4px;margin:10px -24px 0;padding:8px 24px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scroll-padding:0 24px;scrollbar-width:none}
§ .c-row::-webkit-scrollbar{display:none}
§ .c-ch{position:relative;flex:none;display:flex;align-items:flex-end;padding:0;border:0;background:none;cursor:pointer;scroll-snap-align:start;-webkit-tap-highlight-color:transparent}
§ .c-ch>svg{flex:none;display:block;height:150px;width:auto;margin-right:-17px;overflow:visible}
§ .c-ch text{font-family:var(--disp);font-weight:var(--dw);font-size:172px;letter-spacing:-.06em;fill:var(--bg);stroke:var(--mu);stroke-width:3;paint-order:stroke;transition:stroke .2s,fill .2s}
§ .c-ch[aria-selected=true] text{stroke:var(--rose);fill:var(--glow)}
§ .c-ps{position:relative;display:flex;align-items:flex-end;width:128px;height:184px;border-radius:8px;overflow:hidden;background:linear-gradient(165deg,var(--glow),var(--card));box-shadow:0 0 0 1px rgb(255 248 245/.1);transition:box-shadow .2s,transform .2s}
§ .c-ch:active .c-ps{transform:scale(.97)}
§ .c-ch[aria-selected=true] .c-ps{box-shadow:0 0 0 2.5px var(--rose)}
§ .c-ps img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
§ .c-ps i{position:relative;width:100%;padding:34px 12px 0;border-bottom:11px solid transparent;font-style:normal;font-weight:700;font-size:15px;line-height:1.25;text-align:left;color:${IVORY};overflow-wrap:break-word;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden}
§ .c-ps img+i{background:linear-gradient(180deg,rgb(16 12 16/0),rgb(16 12 16/.86) 62%)}
§ .c-ps.is-bare i{padding:12px 12px 0;font-family:var(--disp);font-weight:var(--dw);font-size:30px;line-height:1.05}
§ .c-ps.is-bare.is-long i{font-size:17.5px;line-height:1.2}
§ .c-tale{margin-top:18px}
§ .c-tale .c-yr{display:block;margin-bottom:6px;font-weight:600;font-size:15px;color:var(--eb)}
§ .c-solo{position:relative;height:220px;margin-top:18px;border-radius:var(--R);overflow:hidden}
§ .c-solo img{width:100%;height:100%;object-fit:cover;display:block}

§ .k-chips{flex-wrap:nowrap;justify-content:flex-start;gap:26px;margin:10px -24px 0;padding:0 24px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--line)}
§ .k-chips::-webkit-scrollbar{display:none}
§.mi-v2 .k-chip{flex:none;min-width:44px;min-height:50px;padding:0;border:0;border-bottom:3px solid transparent;border-radius:0;background:none;color:var(--mu);font-size:16px}
§.mi-v2 .k-chip[aria-selected=true]{background:none;color:var(--ink);border-color:var(--rose)}
§ .k-tl{margin-top:6px;padding:0;background:none;border:0;border-radius:0}
§ .k-ev{grid-template-columns:78px minmax(0,1fr);gap:0 12px;padding:20px 0}
§ .k-ev time{min-width:0;font-size:25px;line-height:1.05}
§ .k-dot{display:none}
§ .k-ev b{font-size:17.5px}
§ .k-day{padding:18px 0 4px;font-weight:600;color:var(--mu)}
§ .k-btn2{margin-top:14px}

§ .c-place{padding:26px 22px 22px;background:linear-gradient(200deg,var(--glow),var(--card) 70%)}
§ .c-place p{margin:8px 0 0;font-size:16.5px;line-height:1.5;color:var(--tx)}
§ .k-btns{margin-top:22px}
§ .k-btns .k-btn{background:${IVORY};color:${NIGHT}}
§ .k-btns .k-btn:hover{color:${NIGHT}}

§.mi-v2 .mi-gal{--gr:8px}
§.mi-v2 .mi-gal-bento,§.mi-v2 .mi-bt{gap:6px}
§.mi-v2 .mi-gal-pt{gap:8px}
§.mi-v2 .mi-gal-pt>.mi-gph{width:44%}
§.mi-v2 .mi-gal[data-n="1"] .mi-gal-pt>.mi-gph{width:100%}
§.mi-v2 .mi-drs{margin-top:0}
§.mi-v2 .mi-drs-sws{display:grid;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:6px;margin-top:20px}
§.mi-v2 .mi-drs-sw{width:auto;height:112px;border-radius:8px;box-shadow:inset 0 0 0 1px rgb(255 248 245/.22)}
§.mi-v2 .mi-drb-eb{font-size:15px;letter-spacing:0;text-transform:none;opacity:1}
§ .k-gift{align-items:stretch;text-align:left;padding:22px}
§ .k-gift .k-p{margin:0}
§.mi-v2 .mi-reg-nom{text-align:left}

§ .k-rsvp{align-items:stretch;padding:34px 22px 26px;border-radius:var(--R);text-align:left;background:linear-gradient(200deg,var(--glow),var(--rsb) 68%);box-shadow:inset 0 0 0 1px rgb(255 248 245/.1)}
§ .r-page .k-rsvp .k-h2{font-family:var(--disp)!important}
§ .k-rsvp .k-h2{margin:0;font-weight:var(--dw);font-size:37px;line-height:1.08;letter-spacing:-.01em}
§ .k-rsvp .k-eb{margin-top:12px;letter-spacing:0;text-transform:none;font-size:16px;font-weight:500}
§ .k-rsvp .k-btn{background:var(--accv);color:var(--onv)}
§ .k-rsvp .k-btn2{border-color:rgb(255 248 245/.42)}
§ .k-rsvp .k-ok{background:var(--accv);color:var(--onv)}
§ .k-rsvp .k-lnk{align-self:flex-start}
§ .k-book .k-btn{background:transparent;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line2)}
§.mi-v2 .mi-gb-err{color:#FFB4AB}

§ .c-end{display:flex;flex-direction:column;align-items:center;margin-top:84px;padding:56px 24px 76px;border-top:1px solid var(--line);text-align:center}
§ .c-end b{font-family:var(--disp);font-weight:var(--dw);font-size:40px;line-height:1.1;color:var(--ink);overflow-wrap:anywhere;text-wrap:balance}
§ .c-end dl{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:12px 18px;width:100%;margin:28px 0 0;font-size:15.5px;line-height:1.4}
§ .c-end dt{text-align:right;color:var(--mu)}
§ .c-end dd{margin:0;text-align:left;font-weight:600;color:var(--ink);text-wrap:balance}
§ .c-end dd::first-letter{text-transform:uppercase}
@supports not (width:1cqw){§ .r-hero{--u:calc(min(100vw,480px)/390)}}
@media (max-width:349px){§ .c-logo{display:none}§ .c-nav{padding-left:14px}}
@container (max-width:349px){§ .c-logo{display:none}§ .c-nav{padding-left:14px}}
@media (prefers-reduced-motion:reduce){§ .c-shot .r-ph{animation:none}§ .c-ps,§ .c-ch text{transition:none}}
:root.light-device § .c-shot .r-ph{animation:none}
`;

/** Un lien vers une rangée de la page. */
const jump = (id: string) => (e: React.MouseEvent<HTMLElement>) => {
  e.preventDefault();
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  e.currentTarget
    .closest(".r-page")
    ?.querySelector(`#${id}`)
    ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
};

const plus = <path d="M12 5v14M5 12h14" />;

function Affiche({ h }: { h: Hero }) {
  const has = h.show ?? {};
  const nav = [
    { id: "c-histoire", t: "Histoire", on: has.story },
    { id: "c-programme", t: "Programme", on: has.prog },
    { id: "c-lieu", t: "Lieu", on: has.lieu },
  ].filter((x) => x.on);
  const rose = { "--rose": detail(h.p) } as React.CSSProperties;
  const place = [h.time, h.place].filter(Boolean).join(" · ");
  return (
    <Scene top={386} bottom={34} min={690} align="left" bg="var(--bg)" color={IVORY}>
      <div className="c-shot">
        <Photo
          h={h}
          focus="50% 22%"
          tone={mix(NIGHT, h.p.acc, 0.24)}
          ink={mix(NIGHT, h.p.acc, 0.62)}
          size={44}
        />
        <div className="c-shade" />
      </div>
      <nav className="c-nav" aria-label="Rubriques" style={rose}>
        <span className="c-logo" aria-hidden="true">
          {h.initials}
        </span>
        <div>
          {nav.map((x) => (
            <a key={x.id} href={`#${x.id}`} onClick={jump(x.id)}>
              {x.t}
            </a>
          ))}
        </div>
      </nav>
      {h.caption ? (
        <div className="c-cap" style={rose}>
          <Caption h={h} color={IVORY} />
        </div>
      ) : null}
      <Names
        h={h}
        fit={{ w: 336, max: 86, r: 0.54 }}
        tie
        ampColor={detail(h.p)}
        style={{ margin: "12px 0 16px" }}
      />
      {h.sub ? (
        <p className="r-sub" style={{ margin: "0 0 8px" }}>
          {h.sub}
        </p>
      ) : null}
      {h.date || place ? (
        <p className="c-when">
          {h.date ? <span>{h.date}</span> : null}
          {place ? <span>{place}</span> : null}
        </p>
      ) : null}
      <div className="c-acts">
        <Cta h={h} />
        {h.agenda ? (
          <a
            className="c-more"
            href={h.agenda}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ajouter à mon agenda"
          >
            {icon(plus)}
            Agenda
          </a>
        ) : null}
      </div>
    </Scene>
  );
}

/** Les étapes de l'histoire : une rangée d'affiches numérotées, et le récit de celle qu'on choisit. */
function Chapitres({ steps }: { steps: StoryItem[] }) {
  const [cur, setCur] = React.useState(0);
  const id = React.useId();
  const row = React.useRef<HTMLDivElement>(null);
  const i = Math.min(cur, steps.length - 1);
  const s = steps[i];
  if (!s) return null;
  const many = steps.length > 1;
  /** Choisit une étape et l'amène au bord de la rangée. */
  const pick = (j: number, focus = false) => {
    setCur(j);
    const box = row.current;
    const tab = box?.children[j] as HTMLElement | undefined;
    if (!box || !tab) return;
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({
      left: tab.offsetLeft - box.offsetLeft - 24,
      behavior: calm ? "auto" : "smooth",
    });
    if (focus) tab.focus({ preventScroll: true });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const n = steps.length;
    const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to, true);
  };
  const tale = (
    <div
      className="c-tale"
      {...(many
        ? { role: "tabpanel", id: `${id}-recit`, "aria-labelledby": `${id}-${i}`, tabIndex: 0 }
        : null)}
    >
      {s.annee ? <span className="c-yr">{s.annee}</span> : null}
      {s.titre ? <h3 className="k-h3">{s.titre}</h3> : null}
      {s.texte ? <p className="k-p">{s.texte}</p> : null}
    </div>
  );
  if (!many)
    return (
      <>
        {s.photo ? (
          <div className="c-solo">
            <img src={s.photo} alt={s.titre} loading="lazy" decoding="async" />
          </div>
        ) : null}
        {tale}
      </>
    );
  return (
    <>
      <div
        ref={row}
        className="c-row"
        role="tablist"
        aria-label="Étapes de notre histoire"
        onKeyDown={onKey}
      >
        {steps.map((x, j) => {
          const label = x.annee || x.titre || `Étape ${j + 1}`;
          return (
            <button
              key={j}
              type="button"
              role="tab"
              className="c-ch"
              aria-selected={j === i}
              aria-label={[`Étape ${j + 1}`, x.annee, x.titre].filter(Boolean).join(", ")}
              id={`${id}-${j}`}
              aria-controls={`${id}-recit`}
              tabIndex={j === i ? 0 : -1}
              onClick={() => pick(j)}
            >
              <svg viewBox={`0 0 ${j > 8 ? 146 : j ? 92 : 80} 150`} aria-hidden="true">
                <text x="2" y="136">
                  {j + 1}
                </text>
              </svg>
              <span
                className={`c-ps${x.photo ? "" : label.length > 6 ? " is-bare is-long" : " is-bare"}`}
              >
                {x.photo ? <img src={x.photo} alt="" loading="lazy" decoding="async" /> : null}
                <i>{label}</i>
              </span>
            </button>
          );
        })}
      </div>
      {tale}
    </>
  );
}

const Titre = ({ children }: { children: React.ReactNode }) => <h2 className="k-h2">{children}</h2>;

function Rangees({ v, p }: { v: any; p: Pal }) {
  const d = v.d as V2Data;
  const type: string = d.renewed?.type ?? "mariage";
  const words = familyCopy(type);
  const names = eventName(type, d.couple.a, d.couple.b);
  const say = phrases(type, names, names);
  const still = v.show.countdown ? v.img("fig1") : "";
  const credits = [
    { t: "La date", v: d.dateLong },
    { t: "Le lieu", v: d.lieu.nom !== "Infos pratiques" ? d.lieu.nom : "" },
    { t: "La ville", v: d.ville !== d.lieu.nom ? d.ville : "" },
  ].filter((x) => x.v);
  return (
    <div
      className="k-body"
      id="suite"
      style={{ "--glow": mix(p.bg, p.acc, 0.3), "--rose": detail(p) } as React.CSSProperties}
    >
      {v.show.mot ? (
        <section data-editable="message" className="k-sec">
          <Titre>{words.messageTitle.replace("Votre mot", "Le mot")}</Titre>
          <p className="c-lead">{d.mot.texte}</p>
          <span className="k-sig">{d.mot.auteur || say.sign}</span>
        </section>
      ) : null}
      {v.show.countdown ? (
        <section
          data-editable="countdown"
          className={still ? "c-soon is-ph" : "c-soon"}
          aria-label="Compte à rebours"
        >
          {still ? <img src={still} alt="" loading="lazy" decoding="async" /> : null}
          <Countdown
            iso={d.dateISO}
            date={d.dateLong}
            mark={null}
            eyebrow={type === "mariage" ? "Le grand jour approche" : "Le jour approche"}
            units={v.units}
          />
        </section>
      ) : null}
      {v.show.story ? (
        <section data-editable="story" className="k-sec" id="c-histoire">
          <Titre>{v.storyTitle ?? words.storyTitle}</Titre>
          {v.show.storyStories ? v.slots.story : <Chapitres steps={d.histoire} />}
        </section>
      ) : null}
      {v.show.prog ? (
        <section data-editable="program" className="k-sec" id="c-programme">
          <Titre>Le programme</Titre>
          {v.slots.prog}
        </section>
      ) : null}
      {v.show.lieu ? (
        <section data-editable="date" className="k-sec" id="c-lieu">
          <Titre>Le lieu</Titre>
          <div className="k-card c-place">
            <h3 className="k-h3">{d.lieu.nom}</h3>
            {d.lieu.adresse ? <p>{d.lieu.adresse}</p> : null}
            <div className="k-btns">
              {v.links.maps ? (
                <a href={v.links.maps} target="_blank" rel="noopener noreferrer" className="k-btn">
                  {icon(<path d="M3 11 21 3l-8 18-2-8z" />)}
                  Itinéraire
                </a>
              ) : null}
              <button
                type="button"
                onClick={v.copyAddress}
                className="k-btn3"
                aria-label="Copier l'adresse"
              >
                {icon(
                  <>
                    <rect x="8" y="8" width="12" height="12" rx="2.5" />
                    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                  </>,
                )}
              </button>
            </div>
          </div>
        </section>
      ) : null}
      {v.show.gallery ? (
        <section data-editable="gallery" className="k-sec">
          <Titre>{v.gal.title ?? "En images"}</Titre>
          {v.slots.gallery}
        </section>
      ) : null}
      {v.show.themeBlock ? (
        <section data-editable="themeblock" className="k-sec">
          {v.slots.themeBlock}
        </section>
      ) : null}
      {v.show.dress ? (
        <section data-editable="dress" className="k-sec">
          <Titre>{v.dressTitle ?? words.dressTitle}</Titre>
          {v.slots.dress}
        </section>
      ) : null}
      {v.show.infos ? (
        <section data-editable="practical" className="k-sec">
          <Titre>Infos pratiques</Titre>
          {v.slots.infos}
        </section>
      ) : null}
      {v.show.gifts ? (
        <section data-editable="registry" className="k-sec">
          <Titre>{v.registryTitle ?? words.registryTitle}</Titre>
          <div className="k-card k-gift">{v.slots.registry}</div>
        </section>
      ) : null}
      {v.show.rsvp ? (
        <section data-editable="rsvp" className="k-sec">
          <div id="reponse" className="k-rsvp">
            <h2 className="k-h2">{say.rsvp}</h2>
            {d.rsvpAvant ? <span className="k-eb">Réponse avant le {d.rsvpAvant}</span> : null}
            <div className="mi-slot">{v.slots.rsvp}</div>
          </div>
        </section>
      ) : null}
      {v.show.guestbook ? (
        <section data-editable="guestbook" className="k-sec">
          <Titre>{words.guestbookTitle}</Titre>
          <div className="k-card k-pad k-book">{v.slots.guestbook}</div>
        </section>
      ) : null}
      <footer className="c-end">
        <b>{names}</b>
        {credits.length ? (
          <dl>
            {credits.map((x) => (
              <React.Fragment key={x.t}>
                <dt>{x.t}</dt>
                <dd>{x.v}</dd>
              </React.Fragment>
            ))}
          </dl>
        ) : null}
      </footer>
    </div>
  );
}

export default defineTheme({
  slug: "rose-cinema",
  accent: ROSE,
  colors: (acc) => ({
    bg: NIGHT,
    ink: IVORY,
    acc,
    tx: "#E6DDE1",
    mu: "#B9ABB3",
    card: "#1E171D",
    alt: "#191318",
    band: "#1E171D",
    bink: IVORY,
    bmu: legible(isDark(acc) ? mix(acc, "#FFFFFF", 0.4) : acc, "#1E171D", 4.6),
    rsb: "#1E171D",
    rsi: IVORY,
  }),
  disp: "'Bodoni Moda',serif",
  dw: 600,
  body: "'Manrope',sans-serif",
  google: ["Bodoni Moda:opsz,wght@6..96,600", "Manrope:wght@400;500;600;700"],
  R: 12,
  Rb: "8px",
  vars: "--nl:.98;--nt:-.025em;--scrs:24px;",
  css: CSS,
  caption: "Vous êtes invités à notre mariage",
  ornaments: { mark: null },
  hero: (h) => <Affiche h={h} />,
  page: (v, p) => <Rangees v={v} p={p} />,
});

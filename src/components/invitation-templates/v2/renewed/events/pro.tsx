/**
 * La structure des thèmes d'entreprise : ni motif ni forme découpée. Une photo
 * rectangulaire, des filets, une typographie nette ; puis une page construite
 * comme un dossier d'événement, aux sections numérotées et alignées à gauche.
 */
import * as React from "react";
import { familyCopy } from "@/lib/family-copy";
import { eventName, hostName } from "@/lib/event-family";
import type { V2Data } from "../../runtime";
import {
  Caption,
  Countdown,
  Cta,
  Figure,
  Names,
  defineTheme,
  icon,
  phrases,
  u,
  type Hero,
  type NameFit,
  type RenewedSpec,
} from "../kit";

/* eslint-disable @typescript-eslint/no-explicit-any */

const PRO_CSS = `
§ .k-body{counter-reset:p}
§ .k-sec{padding:76px 24px 0;align-items:stretch;text-align:left}
§ .k-fig{padding-top:56px}
§ .k-eb{letter-spacing:.02em;text-transform:none;font-size:15px}
§ .r-cap{letter-spacing:.02em;text-transform:none;font-size:15.5px;text-align:inherit}
§ .k-h2{max-width:none;margin:22px 0 0;letter-spacing:-.015em}
§ .k-p{max-width:none}
§ .k-sig{font-family:var(--body);font-weight:600;font-size:16.5px;color:var(--ink);margin-top:22px}
§ .p-head{counter-increment:p;display:flex;align-items:baseline;gap:14px;padding-top:14px;border-top:1.5px solid var(--ink)}
§ .p-head::before{content:counter(p,decimal-leading-zero);font-family:var(--body);font-weight:600;font-size:15px;color:var(--mu);font-variant-numeric:tabular-nums lining-nums}
§ .p-lead{margin:22px 0 0;font-size:20px;line-height:1.55;color:var(--ink);text-wrap:pretty;white-space:pre-line}

§ .p-top{display:flex;justify-content:space-between;align-items:center;gap:20px;width:100%;min-height:60px;padding:12px 24px;font-family:var(--body);font-weight:600;font-size:15px;line-height:1.3;text-align:left}
§ .p-top span+span{flex:none;font-weight:500;font-variant-numeric:tabular-nums lining-nums}
§ .p-rows{width:100%;margin:0;border-bottom:1px solid var(--pl,var(--line))}
§ .p-rows>div{display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:baseline;padding:11px 0;border-top:1px solid var(--pl,var(--line))}
§ .p-rows dt{font-size:14.5px;line-height:1.4;color:var(--pm,var(--mu))}
§ .p-rows dd,§ .p-cols dd{margin:0;font-family:var(--body);font-weight:600;font-size:16px;line-height:1.35;text-wrap:pretty}
§ .p-cols{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:18px;width:100%;margin:0}
§ .p-cols>div{padding-top:12px;border-top:1px solid var(--pl,var(--line))}
§ .p-cols dt{margin-bottom:4px;font-size:14.5px;line-height:1.4;color:var(--pm,var(--mu))}

§ .k-band{margin-top:76px;padding:36px 24px 34px;align-items:stretch;text-align:left}
§ .k-band .k-cdbox{display:flex;max-width:none;margin-top:18px}
§ .k-cdd{flex:1 1 0}
§ .k-cdd b,§ .k-cdr b,§ .k-cdd .k-jj{font-size:42px;line-height:1;letter-spacing:-.02em}
§ .k-cdd span,§ .k-cdr span{margin-top:8px;font-size:14.5px;font-weight:500}
§ .k-cdr{flex:3 1 0;margin:0;padding:0;border:0}
§ .k-cdr>div{align-items:flex-start;gap:0;padding-left:14px}
§ .k-cdr>div,§ .k-cdr>div+div{border-left:1px solid var(--bline)}
§ .k-cddate{margin-top:24px;padding-top:16px;border-top:1px solid var(--bline);font-family:var(--body);font-weight:600;font-size:16.5px}

§ .k-chips{justify-content:flex-start}
§ .k-tl{margin-top:26px;padding:0;background:none;border:0;border-radius:0;border-bottom:1px solid var(--line)}
§ .k-ev{grid-template-columns:76px 1fr;gap:0 12px;padding:18px 0;border-top:1px solid var(--line)}
§ .k-dot{display:none}
§ .k-ev time{min-width:0;font-family:var(--body);font-weight:600;font-size:17px;line-height:1.3;font-variant-numeric:lining-nums}

§ .r-spk{margin-top:26px;padding:0;background:none;border:0;border-radius:0;border-bottom:1px solid var(--line)}
§ .r-spk li{padding:18px 0;border-top:1px solid var(--line)}
§ .r-av{border-radius:var(--R);background:var(--alt);color:var(--ink)}
§ .p-perks{margin:26px 0 0;border-bottom:1px solid var(--line)}
§ .p-perks>div{display:grid;grid-template-columns:104px 1fr;gap:14px;align-items:baseline;padding:18px 0;border-top:1px solid var(--line)}
§ .p-perks dt{font-variant-numeric:lining-nums;font-family:var(--disp);font-weight:var(--dw);font-size:25px;line-height:1.15;color:var(--ink);overflow-wrap:anywhere}
§ .p-perks dd{margin:0;font-size:16px;line-height:1.45}
§ .p-perks .is-wide{grid-template-columns:1fr}
§ .r-parts{gap:0;margin-top:26px;border-top:1px solid var(--line);border-left:1px solid var(--line)}
§ .r-parts span{min-height:92px;border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);border-radius:0;background:none}
§ .p-adr{margin:10px 0 0;font-size:16.5px;line-height:1.5}
§ .k-btns{margin-top:22px}
§ .k-row svg{color:var(--eb)}
§ .k-gift,§ .k-gift .k-p{align-items:flex-start;text-align:left}

§ .p-ask{margin-top:84px}
§ .k-rsvp{align-items:stretch;padding:44px 24px 40px;border-radius:0;text-align:left}
§ .k-rsvp .k-h2{margin-top:12px}
§ .k-foot{align-items:flex-start;gap:6px;padding:48px 24px 64px;text-align:left}
§ .k-foot b{font-family:var(--disp);font-weight:var(--dw);font-size:24px;line-height:1.2;color:var(--ink);overflow-wrap:anywhere}
§ .k-foot span{font-size:15.5px;line-height:1.5;color:var(--mu)}
`;

// ---------- Haut de page ----------

/** L'organisateur à gauche, la ville à droite, comme l'en-tête d'un papier à lettres. */
export function Entete({
  h,
  right = h.city,
  line,
  style,
}: {
  h: Hero;
  right?: string;
  line?: boolean;
  style?: React.CSSProperties;
}) {
  if (!h.sub && !right) return null;
  return (
    <div
      className="p-top"
      style={{
        position: "relative",
        zIndex: 2,
        borderBottom: line ? "1px solid var(--pl,var(--line))" : undefined,
        ...style,
      }}
    >
      <span>{h.sub}</span>
      {right ? <span>{right}</span> : null}
    </div>
  );
}

export function Titre({
  h,
  fit,
  cap,
  color,
  gap = 10,
  style,
}: {
  h: Hero;
  fit: NameFit;
  cap?: string;
  color?: string;
  gap?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div style={{ position: "relative", zIndex: 2, width: "100%", ...style }}>
      <Caption h={h} color={cap ?? h.p.eb} />
      <Names h={h} fit={fit} color={color} style={{ margin: `${gap}px 0 0` }} />
    </div>
  );
}

/** Date, heure, lieu : en lignes, ou en colonnes. Rien n'est inventé. */
export function Reperes({
  h,
  cols,
  skip = "",
  line,
  muted,
  style,
}: {
  h: Hero;
  cols?: boolean;
  /** Repère déjà montré ailleurs dans le haut de page. */
  skip?: "date" | "heure" | "lieu" | "";
  line?: string;
  muted?: string;
  style?: React.CSSProperties;
}) {
  const all = [
    { k: "date", t: "Date", v: h.date, c: "r-date" },
    { k: "heure", t: "Heure", v: h.time, c: "" },
    { k: "lieu", t: "Lieu", v: h.place, c: "r-place" },
  ].filter((x) => x.v && x.k !== skip);
  if (!all.length) return null;
  return (
    <dl
      className={cols ? "p-cols" : "p-rows"}
      style={{ ...({ "--pl": line, "--pm": muted } as React.CSSProperties), ...style }}
    >
      {all.map((x) => (
        <div key={x.k}>
          <dt>{x.t}</dt>
          <dd className={x.c}>{x.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export const Bouton = ({
  h,
  bg,
  ink,
  style,
}: {
  h: Hero;
  bg?: string;
  ink?: string;
  style?: React.CSSProperties;
}) => <Cta h={h} bg={bg} ink={ink} style={{ marginTop: 22, ...style }} />;

/** Marges de côté du haut de page, dont les photos vont d'un bord à l'autre. */
export const SIDE: React.CSSProperties = { paddingLeft: 24, paddingRight: 24 };
export const LARGE = u(390);

// ---------- Corps de la page ----------

const Head = ({ eb, title }: { eb: string; title?: string }) => (
  <>
    <div className="p-head">
      <span className="k-eb">{eb}</span>
    </div>
    {title && title.toLocaleLowerCase("fr") !== eb.toLocaleLowerCase("fr") ? (
      <h2 className="k-h2">{title}</h2>
    ) : null}
  </>
);

function Dossier({ v }: { v: any }) {
  const d = v.d as V2Data;
  const type: string = d.renewed?.type ?? "entreprise";
  const words = familyCopy(type);
  const name = eventName(type, d.couple.a, d.couple.b);
  const host = hostName(type, d.couple.a, d.couple.b);
  const say = phrases(type, name, host);
  return (
    <div className="k-body" id="suite">
      {v.show.mot ? (
        <section data-editable="message" className="k-sec">
          <Head eb={words.messageTitle.replace("Votre mot", "Le mot")} />
          <p className="p-lead">{d.mot.texte}</p>
          <span className="k-sig">{d.mot.auteur || say.sign}</span>
        </section>
      ) : null}
      <Figure v={v} k="fig1" />
      {v.show.countdown ? (
        <section data-editable="countdown" className="k-band" aria-label="Compte à rebours">
          <Countdown
            iso={d.dateISO}
            date={d.dateLong}
            mark={null}
            eyebrow="Avant l'événement"
            units={v.units}
          />
        </section>
      ) : null}
      {v.show.prog ? (
        <section data-editable="program" className="k-sec">
          <Head eb="Programme" title={say.programme} />
          {v.slots.prog}
          {v.links.agenda ? (
            <a href={v.links.agenda} target="_blank" rel="noopener noreferrer" className="k-btn2">
              {icon(
                <>
                  <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
                  <path d="M3.5 10h17M8 3v4M16 3v4M12 13.5v4M10 15.5h4" />
                </>,
              )}
              Ajouter à mon agenda
            </a>
          ) : null}
        </section>
      ) : null}
      {v.show.spk ? (
        <section data-editable="speakers" className="k-sec">
          <Head eb="Intervenants" title="Ils prendront la parole" />
          <ul className="k-card r-spk">
            {(d.intervenants as Array<{ nom: string; role: string; quand: string }>).map((x, i) => (
              <li key={i}>
                <span className="r-av" aria-hidden="true">
                  {x.nom
                    .split(/[\s-]+/)
                    .map((w) => (w[0] ?? "").toLocaleUpperCase("fr-FR"))
                    .slice(0, 2)
                    .join("")}
                </span>
                <span>
                  <b>{x.nom}</b>
                  {x.role ? <em>{x.role}</em> : null}
                </span>
                {x.quand ? <i>{x.quand}</i> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {v.show.perks ? (
        <section data-editable="perks" className="k-sec">
          <Head eb="Vos avantages" title={"Réservé aux participants"} />
          <dl className="p-perks">
            {(d.avantages as Array<{ v: string; t: string }>).map((x, i) => (
              <div key={i} className={x.v && x.t ? undefined : "is-wide"}>
                {x.v ? <dt>{x.v}</dt> : null}
                {x.t ? <dd>{x.t}</dd> : null}
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      {v.show.story ? (
        <section data-editable="story" className="k-sec">
          <Head eb={words.storyTitle} title={v.storyTitle ?? say.story} />
          {v.slots.story}
        </section>
      ) : null}
      {v.show.themeBlock ? (
        <section data-editable="themeblock" className="k-sec">
          {v.slots.themeBlock}
        </section>
      ) : null}
      <Figure v={v} k="fig2" />
      {v.show.lieu ? (
        <section data-editable="date" className="k-sec">
          <Head eb="Lieu et accès" title={d.lieu.nom} />
          {d.lieu.adresse ? <p className="p-adr">{d.lieu.adresse}</p> : null}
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
        </section>
      ) : null}
      {v.show.infos ? (
        <section data-editable="practical" className="k-sec">
          <Head eb="Infos pratiques" />
          {v.slots.infos}
        </section>
      ) : null}
      {v.show.dress ? (
        <section data-editable="dress" className="k-sec">
          <Head eb={words.dressTitle} title={v.dressTitle ?? words.dressTitle} />
          {v.slots.dress}
        </section>
      ) : null}
      {v.show.gifts ? (
        <section data-editable="registry" className="k-sec">
          <Head eb={words.registryEyebrow} title={v.registryTitle ?? words.registryTitle} />
          <div className="k-card k-gift">{v.slots.registry}</div>
        </section>
      ) : null}
      {v.show.gallery ? (
        <section data-editable="gallery" className="k-sec">
          <Head eb="Galerie" title={v.gal.title ?? "En images"} />
          {v.slots.gallery}
        </section>
      ) : null}
      {v.show.parts ? (
        <section data-editable="partners" className="k-sec">
          <Head eb="Partenaires" title="Ils nous accompagnent" />
          <div className="r-parts">
            {(d.partenairesNoms as string[]).map((nom, i) => (
              <span key={i}>
                {d.partenairesLogos[i] ? (
                  <img src={d.partenairesLogos[i]} alt={nom} loading="lazy" decoding="async" />
                ) : (
                  nom
                )}
              </span>
            ))}
          </div>
        </section>
      ) : null}
      {v.show.guestbook ? (
        <section data-editable="guestbook" className="k-sec">
          <Head eb={words.guestbookTitle} title={say.book} />
          <div className="k-card k-pad k-book">{v.slots.guestbook}</div>
        </section>
      ) : null}
      {v.show.rsvp ? (
        <section data-editable="rsvp" className="p-ask">
          <div id="reponse" className="k-rsvp">
            {d.rsvpAvant ? <span className="k-eb">Réponse avant le {d.rsvpAvant}</span> : null}
            <h2 className="k-h2">Confirmez votre présence</h2>
            <div className="mi-slot">{v.slots.rsvp}</div>
          </div>
        </section>
      ) : null}
      <footer className="k-foot">
        <b>{name}</b>
        {host && host !== name ? <span>{host}</span> : null}
        {d.dateCourte || d.ville ? (
          <span>{[d.dateCourte, d.ville].filter(Boolean).join(" · ")}</span>
        ) : null}
      </footer>
    </div>
  );
}

export const definePro = (t: Omit<RenewedSpec, "ornaments" | "rsvp" | "page">) =>
  defineTheme({
    R: 4,
    Rb: "4px",
    ...t,
    css: PRO_CSS + (t.css ?? ""),
    ornaments: { mark: null },
    rsvp: "net",
    page: (v) => <Dossier v={v} />,
  });

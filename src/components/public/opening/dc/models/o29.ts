// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-29-Typo-Verticale.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o29",
 "css": "[data-op=\"o29\"] *{box-sizing:border-box}\n[data-op=\"o29\"] button{font:inherit}\n[data-op=\"o29\"] .o29-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o29\"] .o29-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o29\"] .o29-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o29\"] .o29-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o29\"] .o29-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o29-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o29\"] .o29-kb{animation:o29-kb 16s ease-in-out infinite alternate}\n@keyframes o29-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o29\"] .o29-up{animation:o29-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o29-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o29\"] .o29-pulse{animation:o29-pulse 2.4s ease-in-out infinite}\n@keyframes o29-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o29\"] .o29-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o29-ring 2.2s ease-out infinite}\n@keyframes o29-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o29\"] .o29-tw{animation:o29-tw 3.6s ease-in-out infinite}\n@keyframes o29-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o29\"] .o29-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o29\"] .o29-vt{color:transparent;background:linear-gradient(180deg,#FFFFFF,#F2CFC6 50%,#FFFFFF);-webkit-background-clip:text;background-clip:text;transition:transform 1s cubic-bezier(.7,0,.2,1),opacity .8s ease;animation:o29-vt 6s ease-in-out infinite alternate}\n@keyframes o29-vt{from{background-position:0 0}to{background-position:0 200px}}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Pinyon+Script&family=Italiana&family=Poiret+One&family=Cinzel:wght@400;500&family=Josefin+Sans:wght@100;200;300;400&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#F2E2DE",
 "openMs": 1800,
 "sty": {
  "closed": {
   "cv": "",
   "v1": "",
   "v2": "",
   "v3": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.6s;pointer-events:none",
   "v1": "transform:rotate(180deg) translateX(-200px);opacity:0",
   "v2": "opacity:0",
   "v3": "transform:rotate(180deg) translateX(200px);opacity:0"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "ent": {
   "html": "<div class=\"o29-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:radial-gradient(90% 60% at 80% 30%,#22386B 0%,#15264D 55%,#0E1B3A 100%)\"></div>\n    <div class=\"o29-vt\" data-s=\"v1\" style=\"position:absolute;left:22px;bottom:40px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:112px;letter-spacing:.06em\">VOUS</div>\n    <div class=\"o29-vt\" data-s=\"v2\" style=\"position:absolute;left:92px;bottom:330px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:64px;font-weight:300;letter-spacing:.02em;color:rgba(242,226,222,.22)\">êtes</div>\n    <div class=\"o29-vt\" data-s=\"v3\" style=\"position:absolute;left:118px;bottom:190px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:104px;letter-spacing:.04em\">INVITÉS</div>\n    <div class=\"o29-up\" style=\"position:absolute;right:24px;top:76px;width:160px;text-align:right;color:#F2E2DE\">\n      <div data-fit style=\"margin-left:auto;width:96px;height:96px;border-radius:50%;border:1px solid #F2E2DE;display:flex;align-items:center;justify-content:center;font-family:'Great Vibes',cursive;font-size:36px\">{{d.ini}}</div>\n      <div style=\"margin-top:28px;font-family:Jost,sans-serif;font-size:11.5px;letter-spacing:.2em\">À LA</div>\n      <div data-fit style=\"margin-top:6px;font-family:Jost,sans-serif;font-weight:300;font-size:20px;line-height:1.35\">{{d.nom}}</div>\n      <div data-fit style=\"margin-top:4px;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.18em;opacity:.7;text-transform:uppercase\">{{d.host}}</div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"></circle><path d=\"M12 7v5l3 2\"></path></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.heure}}</span></div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><path d=\"M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z\"></path><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"></circle></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.lieu}}<br>{{d.ville}}</span></div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><path d=\"M4 12a8 8 0 1 1 3 6.2L4 20l1-3.5A8 8 0 0 1 4 12z\"></path></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.rsvp}}</span></div>\n    </div>\n    <div style=\"position:absolute;right:26px;bottom:96px;width:130px;text-align:center;color:#F2E2DE\">\n      <svg width=\"130\" height=\"44\" viewBox=\"0 0 130 44\" aria-hidden=\"true\"><defs><path id=\"o29-arc29\" d=\"M15 44A60 60 0 0 1 115 44\"></path></defs><text font-family=\"Jost, sans-serif\" font-size=\"11\" letter-spacing=\"3.5\" fill=\"#F2E2DE\"><textPath data-fit href=\"#o29-arc29\" startOffset=\"50%\" text-anchor=\"middle\">{{d.jourSem}}</textPath></text></svg>\n      <div data-fit style=\"font-family:'Josefin Sans',sans-serif;font-weight:200;font-size:58px;line-height:1\">{{d.jour}}</div>\n      <div data-fit style=\"margin-top:4px;font-family:Jost,sans-serif;font-size:12px;letter-spacing:.24em\">{{d.moisFull}}</div>\n      <div style=\"margin:12px auto 0;width:1px;height:46px;background:#F2E2DE\"></div>\n    </div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o29-pulse\" style=\"position:absolute;right:26px;bottom:34px;font-family:Jost,sans-serif;font-size:10px;letter-spacing:.24em;color:#F2E2DE\">TOUCHEZ POUR OUVRIR</div>\n  </div>",
   "sample": {
    "ini": "GL",
    "nom": "Soirée Cap sur 2030",
    "host": "Groupe Lagune",
    "heure": "18 h 30",
    "lieu": "Hôtel Le Lagon",
    "ville": "Abidjan",
    "rsvp": "Réponse avant le 15 janvier",
    "jourSem": "JEUDI",
    "jour": "28",
    "moisFull": "JANVIER"
   },
   "sampleISO": "2027-01-28T18:30",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  },
  "gala": {
   "html": "<div class=\"o29-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:radial-gradient(90% 60% at 80% 30%,#22386B 0%,#15264D 55%,#0E1B3A 100%)\"></div>\n    <div class=\"o29-vt\" data-s=\"v1\" style=\"position:absolute;left:22px;bottom:40px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:112px;letter-spacing:.06em\">VOUS</div>\n    <div class=\"o29-vt\" data-s=\"v2\" style=\"position:absolute;left:92px;bottom:330px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:64px;font-weight:300;letter-spacing:.02em;color:rgba(242,226,222,.22)\">êtes</div>\n    <div class=\"o29-vt\" data-s=\"v3\" style=\"position:absolute;left:118px;bottom:190px;font-family:'Josefin Sans',sans-serif;font-weight:100;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:.8;font-size:104px;letter-spacing:.04em\">INVITÉS</div>\n    <div class=\"o29-up\" style=\"position:absolute;right:24px;top:76px;width:160px;text-align:right;color:#F2E2DE\">\n      <div data-fit style=\"margin-left:auto;width:96px;height:96px;border-radius:50%;border:1px solid #F2E2DE;display:flex;align-items:center;justify-content:center;font-family:'Great Vibes',cursive;font-size:36px\">{{d.ini}}</div>\n      <div style=\"margin-top:28px;font-family:Jost,sans-serif;font-size:11.5px;letter-spacing:.2em\">À LA</div>\n      <div data-fit style=\"margin-top:6px;font-family:Jost,sans-serif;font-weight:300;font-size:20px;line-height:1.35\">{{d.nom}}</div>\n      <div data-fit style=\"margin-top:4px;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.18em;opacity:.7;text-transform:uppercase\">{{d.host}}</div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"></circle><path d=\"M12 7v5l3 2\"></path></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.heure}}</span></div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><path d=\"M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z\"></path><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"></circle></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.lieu}}<br>{{d.ville}}</span></div>\n      <div style=\"margin-top:22px;display:flex;flex-direction:column;align-items:flex-end;gap:6px\"><svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#F2E2DE\" stroke-width=\"1.4\" aria-hidden=\"true\"><path d=\"M4 12a8 8 0 1 1 3 6.2L4 20l1-3.5A8 8 0 0 1 4 12z\"></path></svg><span data-fit style=\"font-family:Jost,sans-serif;font-size:11.5px;line-height:1.5;letter-spacing:.14em;text-transform:uppercase\">{{d.rsvp}}</span></div>\n    </div>\n    <div style=\"position:absolute;right:26px;bottom:96px;width:130px;text-align:center;color:#F2E2DE\">\n      <svg width=\"130\" height=\"44\" viewBox=\"0 0 130 44\" aria-hidden=\"true\"><defs><path id=\"o29-arc29\" d=\"M15 44A60 60 0 0 1 115 44\"></path></defs><text font-family=\"Jost, sans-serif\" font-size=\"11\" letter-spacing=\"3.5\" fill=\"#F2E2DE\"><textPath data-fit href=\"#o29-arc29\" startOffset=\"50%\" text-anchor=\"middle\">{{d.jourSem}}</textPath></text></svg>\n      <div data-fit style=\"font-family:'Josefin Sans',sans-serif;font-weight:200;font-size:58px;line-height:1\">{{d.jour}}</div>\n      <div data-fit style=\"margin-top:4px;font-family:Jost,sans-serif;font-size:12px;letter-spacing:.24em\">{{d.moisFull}}</div>\n      <div style=\"margin:12px auto 0;width:1px;height:46px;background:#F2E2DE\"></div>\n    </div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o29-pulse\" style=\"position:absolute;right:26px;bottom:34px;font-family:Jost,sans-serif;font-size:10px;letter-spacing:.24em;color:#F2E2DE\">TOUCHEZ POUR OUVRIR</div>\n  </div>",
   "sample": {
    "ini": "FA",
    "nom": "Gala de la Nuit des Étoiles",
    "host": "Fondation Akwaba",
    "heure": "20 h",
    "lieu": "Palais des Congrès",
    "ville": "Abidjan",
    "rsvp": "Réponse avant le 1er mars",
    "jourSem": "SAMEDI",
    "jour": "13",
    "moisFull": "MARS"
   },
   "sampleISO": "2027-03-13T20:00",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  }
 }
};

export default model;

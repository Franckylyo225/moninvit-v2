// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-23-Date-Verticale.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o23",
 "css": "[data-op=\"o23\"] *{box-sizing:border-box}\n[data-op=\"o23\"] button{font:inherit}\n[data-op=\"o23\"] .o23-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o23\"] .o23-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o23\"] .o23-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o23\"] .o23-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o23\"] .o23-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o23-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o23\"] .o23-kb{animation:o23-kb 16s ease-in-out infinite alternate}\n@keyframes o23-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o23\"] .o23-up{animation:o23-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o23-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o23\"] .o23-pulse{animation:o23-pulse 2.4s ease-in-out infinite}\n@keyframes o23-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o23\"] .o23-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o23-ring 2.2s ease-out infinite}\n@keyframes o23-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o23\"] .o23-tw{animation:o23-tw 3.6s ease-in-out infinite}\n@keyframes o23-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o23\"] .o23-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Great+Vibes&family=Italiana&family=Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Playfair+Display:ital@0;1&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#3B2E22",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;transform:scale(1.06);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "ann": {
   "html": "<div class=\"o23-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#3B2E22\"></div>\n    <div class=\"o23-kb\" role=\"img\" aria-label=\"Photo\" style=\"position:absolute;inset:-20px;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:sepia(.25) saturate(1.05)\"></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,20,10,.35) 0%,rgba(30,20,10,.05) 30%,rgba(30,20,10,.1) 60%,rgba(30,20,10,.55) 100%)\"></div>\n    <div class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:120px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.42em;color:#FFFFFF\">SAVE THE DATE</div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:146px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.32em;color:#FFFFFF;text-transform:uppercase;animation-delay:.1s\">{{d.prenom}} {{d.sous}}</div>\n    <div style=\"position:absolute;left:50%;top:200px;width:1px;height:90px;background:#FFFFFF\"></div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:300px;text-align:center;font-family:'Cormorant Garamond',serif;font-weight:300;font-size:96px;line-height:.92;letter-spacing:.02em;color:#FFFFFF;text-shadow:0 4px 30px rgba(0,0,0,.25);animation-delay:.2s\">{{d.jour}}<br>{{d.mois}}<br>{{d.an2}}</div>\n    <div style=\"position:absolute;left:50%;top:600px;width:1px;height:90px;background:#FFFFFF\"></div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:712px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.36em;line-height:1.9;color:#FFFFFF;text-transform:uppercase;animation-delay:.3s\">{{d.titre}}<br>{{d.lieu}}</div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o23-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#FFFFFF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:26px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour ouvrir</span></div>\n  </div>",
   "sample": {
    "imgpos": "44% 30%",
    "prenom": "Awa",
    "sous": "fête ses 30 ans",
    "jour": "20",
    "mois": "MARS",
    "an2": "27",
    "titre": "Joyeux anniversaire",
    "lieu": "Rooftop Lagune · Abidjan"
   },
   "sampleISO": "2027-03-20T19:00",
   "photo": "/media/e2b0906629b419dceac4ec5f3938d7d5.jpg"
  },
  "bap": {
   "html": "<div class=\"o23-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#3B2E22\"></div>\n    <div class=\"o23-kb\" role=\"img\" aria-label=\"Photo\" style=\"position:absolute;inset:-20px;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:sepia(.25) saturate(1.05)\"></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,20,10,.35) 0%,rgba(30,20,10,.05) 30%,rgba(30,20,10,.1) 60%,rgba(30,20,10,.55) 100%)\"></div>\n    <div class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:120px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.42em;color:#FFFFFF\">SAVE THE DATE</div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:146px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.32em;color:#FFFFFF;text-transform:uppercase;animation-delay:.1s\">{{d.prenom}} {{d.sous}}</div>\n    <div style=\"position:absolute;left:50%;top:200px;width:1px;height:90px;background:#FFFFFF\"></div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:300px;text-align:center;font-family:'Cormorant Garamond',serif;font-weight:300;font-size:96px;line-height:.92;letter-spacing:.02em;color:#FFFFFF;text-shadow:0 4px 30px rgba(0,0,0,.25);animation-delay:.2s\">{{d.jour}}<br>{{d.mois}}<br>{{d.an2}}</div>\n    <div style=\"position:absolute;left:50%;top:600px;width:1px;height:90px;background:#FFFFFF\"></div>\n    <div data-fit class=\"o23-up\" style=\"position:absolute;left:0;right:0;top:712px;text-align:center;font-family:Jost,sans-serif;font-weight:500;font-size:11px;letter-spacing:.36em;line-height:1.9;color:#FFFFFF;text-transform:uppercase;animation-delay:.3s\">{{d.titre}}<br>{{d.lieu}}</div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o23-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#FFFFFF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:26px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour ouvrir</span></div>\n  </div>",
   "sample": {
    "imgpos": "58% 40%",
    "prenom": "Léa",
    "sous": "sera baptisée",
    "jour": "04",
    "mois": "AVRIL",
    "an2": "27",
    "titre": "Baptême",
    "lieu": "Église Saint-Pierre · Bingerville"
   },
   "sampleISO": "2027-04-04T10:00",
   "photo": "/media/0c40e2aecab5c061e0d0103f72d4a443.jpg"
  }
 }
};

export default model;

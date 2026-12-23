// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-36-Verre-Photo.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o36",
 "css": "[data-op=\"o36\"] *{box-sizing:border-box}\n[data-op=\"o36\"] button{font:inherit}\n[data-op=\"o36\"] .o36-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o36\"] .o36-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o36\"] .o36-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o36\"] .o36-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o36\"] .o36-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o36-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o36\"] .o36-kb{animation:o36-kb 16s ease-in-out infinite alternate}\n@keyframes o36-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o36\"] .o36-up{animation:o36-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o36-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o36\"] .o36-pulse{animation:o36-pulse 2.4s ease-in-out infinite}\n@keyframes o36-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o36\"] .o36-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o36-ring 2.2s ease-out infinite}\n@keyframes o36-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o36\"] .o36-tw{animation:o36-tw 3.6s ease-in-out infinite}\n@keyframes o36-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o36\"] .o36-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o36-sweep{0%,60%{left:-30%}100%{left:130%}}\n[data-op=\"o36\"] .o36-sweep{animation:o36-sweep 6s ease-in-out infinite}\n[data-op=\"o36\"] .o36-gl36{transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity .9s ease}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Pinyon+Script&family=Italiana&family=Poiret+One&family=Cinzel:wght@400;500&family=Josefin+Sans:wght@100;200;300;400&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#15121A",
 "openMs": 1900,
 "sty": {
  "closed": {
   "cv": "",
   "g": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.7s;pointer-events:none",
   "g": "transform:translateY(-300px);opacity:0"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "ent": {
   "html": "<div class=\"o36-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#15121A\"></div>\n    <div class=\"o36-kb\" role=\"img\" aria-label=\"Photo de l'événement\" style=\"position:absolute;inset:-20px;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat\"></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,10,16,.6) 0%,rgba(12,10,16,0) 26%,rgba(12,10,16,0) 50%,rgba(12,10,16,.35) 100%)\"></div>\n    <div class=\"o36-up\" style=\"position:absolute;left:0;right:0;top:66px;display:flex;flex-direction:column;align-items:center;color:#FFFFFF\">\n      <div data-fit style=\"width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.08);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font-family:Cinzel,serif;font-weight:500;font-size:16px;letter-spacing:.06em\">{{d.ini}}</div>\n      <div data-fit style=\"margin-top:12px;font-family:Jost,sans-serif;font-weight:500;font-size:10.5px;letter-spacing:.38em;text-transform:uppercase;text-shadow:0 1px 8px rgba(0,0,0,.4)\">{{d.host}}</div></div>\n    <div class=\"o36-gl36\" data-s=\"g\" style=\"position:absolute;left:22px;right:22px;top:318px;bottom:0\">\n      <div style=\"position:absolute;inset:0;border-radius:180px 180px 0 0;background:linear-gradient(180deg,rgba(18,14,24,.34) 0%,rgba(18,14,24,.5) 45%,rgba(18,14,24,.68) 100%);backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);overflow:hidden\">\n        <div class=\"o36-sweep\" style=\"position:absolute;top:-30%;bottom:-30%;width:80px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.18),rgba(255,255,255,0));transform:rotate(16deg)\"></div></div>\n      <div style=\"position:absolute;inset:0;border-radius:180px 180px 0 0;border:1px solid rgba(255,255,255,.45);border-bottom:0;-webkit-mask:linear-gradient(180deg,#000 0%,#000 55%,transparent 100%);mask:linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)\"></div>\n      <div style=\"position:absolute;inset:9px 9px 0;border-radius:171px 171px 0 0;border:.6px solid rgba(255,255,255,.25);border-bottom:0\"></div>\n      <div style=\"position:absolute;left:0;right:0;top:78px;text-align:center;color:#FFFFFF\">\n        <div style=\"font-family:Jost,sans-serif;font-size:10px;letter-spacing:.36em;opacity:.85\">VOUS CONVIE À</div>\n        <div data-fit style=\"margin-top:12px;font-family:Cinzel,serif;font-size:11.5px;letter-spacing:.32em;color:#E8D3A8;text-transform:uppercase\">{{d.eb}}</div>\n        <div data-fit style=\"margin-top:10px;padding:0 30px;font-family:Italiana,serif;font-size:44px;line-height:1.04;text-transform:uppercase\">{{d.nom}}</div>\n        <div style=\"margin:22px auto 0;width:240px;display:flex;align-items:center;justify-content:center;gap:14px\">\n          <span data-fit style=\"flex:1;text-align:right;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.22em\">{{d.jourSem}}</span><span style=\"width:1px;height:42px;background:rgba(232,211,168,.8)\"></span>\n          <span data-fit style=\"font-family:'Cormorant Garamond',serif;font-size:40px;line-height:1;color:#E8D3A8\">{{d.jour}}</span><span style=\"width:1px;height:42px;background:rgba(232,211,168,.8)\"></span>\n          <span data-fit style=\"flex:1;text-align:left;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.22em\">{{d.moisFull}}</span></div>\n        <div data-fit style=\"margin-top:12px;font-family:Jost,sans-serif;font-size:10.5px;line-height:1.8;letter-spacing:.24em;text-transform:uppercase;opacity:.9\">{{d.heure}} · {{d.lieu}}<br>{{d.ville}}</div>\n        <button type=\"button\" data-act=\"open\" style=\"margin-top:22px;height:50px;padding:0 30px;border-radius:999px;border:0;background:#FFFFFF;color:#16110F;font-family:Jost,sans-serif;font-weight:500;font-size:11.5px;letter-spacing:.24em;cursor:pointer;white-space:nowrap\">OUVRIR L'INVITATION</button>\n      </div>\n    </div>\n  </div>",
   "sample": {
    "imgpos": "50% 50%",
    "ini": "GL",
    "host": "Groupe Lagune",
    "eb": "Dîner VIP",
    "nom": "Cap sur 2030",
    "jourSem": "JEUDI",
    "jour": "28",
    "moisFull": "JANVIER",
    "heure": "18 h 30",
    "lieu": "Hôtel Le Lagon",
    "ville": "Abidjan"
   },
   "sampleISO": "2027-01-28T18:30",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  },
  "gala": {
   "html": "<div class=\"o36-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#15121A\"></div>\n    <div class=\"o36-kb\" role=\"img\" aria-label=\"Photo de l'événement\" style=\"position:absolute;inset:-20px;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat\"></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(12,10,16,.6) 0%,rgba(12,10,16,0) 26%,rgba(12,10,16,0) 50%,rgba(12,10,16,.35) 100%)\"></div>\n    <div class=\"o36-up\" style=\"position:absolute;left:0;right:0;top:66px;display:flex;flex-direction:column;align-items:center;color:#FFFFFF\">\n      <div data-fit style=\"width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:rgba(255,255,255,.08);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font-family:Cinzel,serif;font-weight:500;font-size:16px;letter-spacing:.06em\">{{d.ini}}</div>\n      <div data-fit style=\"margin-top:12px;font-family:Jost,sans-serif;font-weight:500;font-size:10.5px;letter-spacing:.38em;text-transform:uppercase;text-shadow:0 1px 8px rgba(0,0,0,.4)\">{{d.host}}</div></div>\n    <div class=\"o36-gl36\" data-s=\"g\" style=\"position:absolute;left:22px;right:22px;top:318px;bottom:0\">\n      <div style=\"position:absolute;inset:0;border-radius:180px 180px 0 0;background:linear-gradient(180deg,rgba(18,14,24,.34) 0%,rgba(18,14,24,.5) 45%,rgba(18,14,24,.68) 100%);backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);overflow:hidden\">\n        <div class=\"o36-sweep\" style=\"position:absolute;top:-30%;bottom:-30%;width:80px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.18),rgba(255,255,255,0));transform:rotate(16deg)\"></div></div>\n      <div style=\"position:absolute;inset:0;border-radius:180px 180px 0 0;border:1px solid rgba(255,255,255,.45);border-bottom:0;-webkit-mask:linear-gradient(180deg,#000 0%,#000 55%,transparent 100%);mask:linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)\"></div>\n      <div style=\"position:absolute;inset:9px 9px 0;border-radius:171px 171px 0 0;border:.6px solid rgba(255,255,255,.25);border-bottom:0\"></div>\n      <div style=\"position:absolute;left:0;right:0;top:78px;text-align:center;color:#FFFFFF\">\n        <div style=\"font-family:Jost,sans-serif;font-size:10px;letter-spacing:.36em;opacity:.85\">VOUS CONVIE À</div>\n        <div data-fit style=\"margin-top:12px;font-family:Cinzel,serif;font-size:11.5px;letter-spacing:.32em;color:#E8D3A8;text-transform:uppercase\">{{d.eb}}</div>\n        <div data-fit style=\"margin-top:10px;padding:0 30px;font-family:Italiana,serif;font-size:44px;line-height:1.04;text-transform:uppercase\">{{d.nom}}</div>\n        <div style=\"margin:22px auto 0;width:240px;display:flex;align-items:center;justify-content:center;gap:14px\">\n          <span data-fit style=\"flex:1;text-align:right;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.22em\">{{d.jourSem}}</span><span style=\"width:1px;height:42px;background:rgba(232,211,168,.8)\"></span>\n          <span data-fit style=\"font-family:'Cormorant Garamond',serif;font-size:40px;line-height:1;color:#E8D3A8\">{{d.jour}}</span><span style=\"width:1px;height:42px;background:rgba(232,211,168,.8)\"></span>\n          <span data-fit style=\"flex:1;text-align:left;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.22em\">{{d.moisFull}}</span></div>\n        <div data-fit style=\"margin-top:12px;font-family:Jost,sans-serif;font-size:10.5px;line-height:1.8;letter-spacing:.24em;text-transform:uppercase;opacity:.9\">{{d.heure}} · {{d.lieu}}<br>{{d.ville}}</div>\n        <button type=\"button\" data-act=\"open\" style=\"margin-top:22px;height:50px;padding:0 30px;border-radius:999px;border:0;background:#FFFFFF;color:#16110F;font-family:Jost,sans-serif;font-weight:500;font-size:11.5px;letter-spacing:.24em;cursor:pointer;white-space:nowrap\">OUVRIR L'INVITATION</button>\n      </div>\n    </div>\n  </div>",
   "sample": {
    "imgpos": "50% 40%",
    "ini": "FA",
    "host": "Fondation Akwaba",
    "eb": "Soirée de gala",
    "nom": "La Nuit des Étoiles",
    "jourSem": "SAMEDI",
    "jour": "13",
    "moisFull": "MARS",
    "heure": "20 h",
    "lieu": "Palais des Congrès",
    "ville": "Abidjan"
   },
   "sampleISO": "2027-03-13T20:00",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  }
 }
};

export default model;

// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-44-Hommage-Noir-Blanc.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o44",
 "css": "[data-op=\"o44\"] *{box-sizing:border-box}\n[data-op=\"o44\"] button{font:inherit}\n[data-op=\"o44\"] .o44-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o44\"] .o44-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o44\"] .o44-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o44\"] .o44-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o44\"] .o44-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o44-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o44\"] .o44-kb{animation:o44-kb 16s ease-in-out infinite alternate}\n@keyframes o44-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o44\"] .o44-up{animation:o44-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o44-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o44\"] .o44-pulse{animation:o44-pulse 2.4s ease-in-out infinite}\n@keyframes o44-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o44\"] .o44-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o44-ring 2.2s ease-out infinite}\n@keyframes o44-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o44\"] .o44-tw{animation:o44-tw 3.6s ease-in-out infinite}\n@keyframes o44-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o44\"] .o44-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o44\"] .o44-veil44,[data-op=\"o44\"] .o44-tx44{transition:transform 1.2s cubic-bezier(.7,0,.2,1),opacity .9s ease}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Italiana&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
 ],
 "bg": "#111",
 "openMs": 2000,
 "sty": {
  "closed": {
   "cv": "",
   "v": "",
   "t": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.8s;pointer-events:none",
   "v": "transform:translateY(-100%)",
   "t": "opacity:0;transform:translateY(30px)"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o44-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#111\"></div>\n    <div class=\"o44-kb\" role=\"img\" aria-label=\"Portrait\" style=\"position:absolute;inset:-20px;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:grayscale(1) contrast(1.05)\"></div>\n    <div class=\"o44-veil44\" data-s=\"v\" style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,8,8,.55) 0%,rgba(8,8,8,.1) 30%,rgba(8,8,8,.35) 58%,rgba(8,8,8,.92) 100%)\"></div>\n    <div class=\"o44-up\" style=\"position:absolute;left:0;right:0;top:66px;text-align:center;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.46em;color:#F2EEE8\">IN MEMORIAM</div>\n    <div class=\"o44-tx44\" data-s=\"t\" style=\"position:absolute;left:30px;right:30px;bottom:84px;color:#F2EEE8\">\n      <div style=\"display:flex;align-items:flex-end;gap:22px\">\n        <div style=\"display:flex;flex-direction:column;align-items:center;gap:10px;font-family:'Cormorant Garamond',serif;font-weight:300;font-size:40px;line-height:1\">\n          <span data-fit>{{d.an1}}</span><span style=\"width:1px;height:70px;background:#F2EEE8;opacity:.7\"></span><span data-fit>{{d.an2}}</span></div>\n        <div style=\"flex:1;padding-bottom:2px\">\n          <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:300;font-size:54px;line-height:1\">{{d.prenom}}</div>\n          <div data-fit style=\"margin-top:10px;font-family:Jost,sans-serif;font-size:11.5px;letter-spacing:.3em;text-transform:uppercase\">{{d.famille}}</div>\n          <div data-fit style=\"margin-top:14px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:17px;opacity:.8;line-height:1.35\">{{d.phrase}}</div></div></div>\n      <div style=\"margin-top:26px;height:1px;background:#F2EEE8;opacity:.3\"></div>\n      <div class=\"o44-pulse\" style=\"margin-top:14px;font-family:Jost,sans-serif;font-size:10px;letter-spacing:.3em;text-align:center\">TOUCHEZ POUR ENTRER</div></div>\n    <button type=\"button\" aria-label=\"Ouvrir l'hommage\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n  </div>",
   "sample": {
    "imgpos": "50% 20%",
    "an1": "1956",
    "an2": "2026",
    "prenom": "Francis",
    "famille": "Aké Bédi",
    "phrase": "Merci pour tout ce que tu nous as donné"
   },
   "sampleISO": "2027-01-30T08:30",
   "photo": "/media/c3b3e601c24a504d55af04cfaa870cc7.jpg"
  }
 }
};

export default model;

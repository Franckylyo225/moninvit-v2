// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-46-Hommage-Marbre.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o46",
 "css": "[data-op=\"o46\"] *{box-sizing:border-box}\n[data-op=\"o46\"] button{font:inherit}\n[data-op=\"o46\"] .o46-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o46\"] .o46-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o46\"] .o46-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o46\"] .o46-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o46\"] .o46-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o46-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o46\"] .o46-kb{animation:o46-kb 16s ease-in-out infinite alternate}\n@keyframes o46-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o46\"] .o46-up{animation:o46-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o46-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o46\"] .o46-pulse{animation:o46-pulse 2.4s ease-in-out infinite}\n@keyframes o46-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o46\"] .o46-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o46-ring 2.2s ease-out infinite}\n@keyframes o46-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o46\"] .o46-tw{animation:o46-tw 3.6s ease-in-out infinite}\n@keyframes o46-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o46\"] .o46-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o46-sweep{0%,60%{left:-30%}100%{left:130%}}\n[data-op=\"o46\"] .o46-sweep{animation:o46-sweep 7s ease-in-out infinite}\n[data-op=\"o46\"] .o46-pl46{transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity .9s ease}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Italiana&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
 ],
 "bg": "#B8955A",
 "openMs": 1900,
 "sty": {
  "closed": {
   "cv": "",
   "p": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.7s;pointer-events:none",
   "p": "transform:translateY(40px) scale(.94);opacity:0"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o46-cv\" data-s=\"cv\" style=\"\">\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" style=\"position:absolute;inset:0\"><defs>\n      <filter id=\"o46-mb46\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".006 .018\" numOctaves=\"4\" seed=\"9\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .55  0 0 0 0 .54  0 0 0 0 .52  -2.2 0 0 0 1.25\"></feColorMatrix></filter>\n      <filter id=\"o46-gr46\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"2\" seed=\"2\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .4  0 0 0 0 .4  0 0 0 0 .4  0 0 0 .12 0\"></feColorMatrix></filter></defs>\n      <rect width=\"390\" height=\"844\" fill=\"#ECEAE6\"></rect><rect width=\"390\" height=\"844\" filter=\"url(#o46-mb46)\" opacity=\".55\"></rect><rect width=\"390\" height=\"844\" filter=\"url(#o46-gr46)\"></rect></svg>\n    <div class=\"o46-pl46\" data-s=\"p\" style=\"position:absolute;left:34px;right:34px;top:96px;bottom:96px;border-radius:4px;background:linear-gradient(160deg,rgba(255,255,255,.55),rgba(225,221,214,.6));box-shadow:0 30px 50px -30px rgba(40,35,30,.45),inset 0 1px 0 rgba(255,255,255,.8);overflow:hidden\">\n      <div style=\"position:absolute;inset:12px;border:1px solid #B8955A\"></div>\n      <div class=\"o46-sweep\" style=\"position:absolute;top:-30%;bottom:-30%;width:70px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.5),rgba(255,255,255,0));transform:rotate(16deg)\"></div>\n      <div style=\"position:absolute;left:0;right:0;top:56px;display:flex;flex-direction:column;align-items:center;text-align:center\">\n        <div style=\"position:relative;width:124px;height:124px\"><div style=\"position:absolute;inset:-7px;border-radius:50%;border:1.5px solid #B8955A\"></div>\n          <div role=\"img\" aria-label=\"Portrait\" style=\"position:absolute;inset:0;border-radius:50%;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:grayscale(.4)\"></div></div>\n        <div style=\"margin-top:34px;font-family:Jost,sans-serif;font-weight:500;font-size:10.5px;letter-spacing:.44em;color:#6E6862;text-shadow:0 1px 0 rgba(255,255,255,.75),0 -1px 0 rgba(0,0,0,.22)\">À LA MÉMOIRE DE</div>\n        <div data-fit style=\"margin-top:18px;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:34px;line-height:1.1;letter-spacing:.06em;text-transform:uppercase;padding:0 26px;color:#6E6862;text-shadow:0 1px 0 rgba(255,255,255,.75),0 -1px 0 rgba(0,0,0,.22)\">{{d.nom}}</div>\n        <div style=\"margin-top:18px;width:40px;height:1px;background:#B8955A\"></div>\n        <div data-fit style=\"margin-top:16px;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:16px;letter-spacing:.14em;line-height:1.7;color:#6E6862;text-shadow:0 1px 0 rgba(255,255,255,.75),0 -1px 0 rgba(0,0,0,.22)\">{{d.dn}}<br>{{d.dd}}</div>\n        <div data-fit style=\"margin-top:22px;font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:18px;padding:0 40px;line-height:1.35;color:#6E6862;text-shadow:0 1px 0 rgba(255,255,255,.75),0 -1px 0 rgba(0,0,0,.22)\">{{d.phrase}}</div></div>\n    </div>\n    <button type=\"button\" aria-label=\"Ouvrir l'hommage\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o46-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#6E6862;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:38px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour entrer</span></div>\n  </div>",
   "sample": {
    "imgpos": "50% 25%",
    "nom": "Alice Amenan Tanoh",
    "dn": "15 avril 1960",
    "dd": "2 décembre 2026",
    "phrase": "Partie trop tôt, jamais oubliée"
   },
   "sampleISO": "2027-02-13T09:00",
   "photo": "/media/8b0e85c804347892364f5ef06166a1e2.jpg"
  }
 }
};

export default model;

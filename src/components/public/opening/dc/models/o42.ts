// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-42-Hommage-Flamme.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o42",
 "css": "[data-op=\"o42\"] *{box-sizing:border-box}\n[data-op=\"o42\"] button{font:inherit}\n[data-op=\"o42\"] .o42-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o42\"] .o42-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o42\"] .o42-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o42\"] .o42-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o42\"] .o42-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o42-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o42\"] .o42-kb{animation:o42-kb 16s ease-in-out infinite alternate}\n@keyframes o42-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o42\"] .o42-up{animation:o42-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o42-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o42\"] .o42-pulse{animation:o42-pulse 2.4s ease-in-out infinite}\n@keyframes o42-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o42\"] .o42-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o42-ring 2.2s ease-out infinite}\n@keyframes o42-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o42\"] .o42-tw{animation:o42-tw 3.6s ease-in-out infinite}\n@keyframes o42-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o42\"] .o42-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o42-flick{0%,100%{transform:scale(1,1) rotate(-1deg)}25%{transform:scale(.94,1.06) rotate(1.5deg)}50%{transform:scale(1.04,.96) rotate(-.5deg)}75%{transform:scale(.97,1.03) rotate(1deg)}}\n[data-op=\"o42\"] .o42-flame{animation:o42-flick 1.6s ease-in-out infinite;transform-origin:50% 90%}\n@keyframes o42-gl42{0%,100%{opacity:.85}50%{opacity:1}}\n[data-op=\"o42\"] .o42-glow42{animation:o42-gl42 3s ease-in-out infinite;transition:transform 1.4s ease}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Italiana&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
 ],
 "bg": "#C9A86A",
 "openMs": 2200,
 "sty": {
  "closed": {
   "cv": "",
   "g": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:1s;pointer-events:none",
   "g": "transform:scale(5)"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o42-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:radial-gradient(80% 55% at 50% 78%,#2E2620 0%,#151210 60%,#0C0A09 100%)\"></div>\n    <div class=\"o42-glow42\" data-s=\"g\" style=\"position:absolute;left:50%;top:560px;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;background:radial-gradient(circle,rgba(255,196,110,.35) 0%,rgba(255,170,80,.12) 35%,rgba(255,170,80,0) 70%)\"></div>\n    <div class=\"o42-up\" style=\"position:absolute;left:0;right:0;top:118px;text-align:center;color:#F3EAD9\">\n      <div style=\"font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.42em;color:#C9A86A\">EN MÉMOIRE DE</div>\n      <div data-fit style=\"margin-top:22px;font-family:'Cormorant Garamond',serif;font-weight:300;font-size:46px;line-height:1.05;padding:0 30px\">{{d.nom}}</div>\n      <div data-fit style=\"margin:20px auto 0;display:flex;align-items:center;justify-content:center;gap:14px;font-family:'Cormorant Garamond',serif;font-size:20px;letter-spacing:.14em;color:#C9A86A\"><span style=\"width:28px;height:1px;background:#C9A86A\"></span>{{d.an1}} — {{d.an2}}<span style=\"width:28px;height:1px;background:#C9A86A\"></span></div>\n      <div data-fit style=\"margin-top:14px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;opacity:.75\">{{d.phrase}}</div></div>\n    <div style=\"position:absolute;left:50%;top:520px;margin-left:-23px;width:46px\">\n      <div class=\"o42-flame\" style=\"position:absolute;left:11px;top:-6px;width:24px;height:44px;border-radius:50% 50% 50% 50% / 62% 62% 38% 38%;background:radial-gradient(ellipse at 50% 72%,#FFFFFF 0%,#FFE7A8 25%,#FFB04A 55%,rgba(255,120,30,0) 78%);filter:blur(.4px)\"></div>\n      <div style=\"position:absolute;left:22px;top:34px;width:2px;height:10px;background:#2A2016;border-radius:1px\"></div>\n      <div style=\"position:absolute;left:0;top:42px;width:46px;height:170px;border-radius:6px 6px 2px 2px;background:linear-gradient(90deg,#CFC4B0 0%,#F4EDE0 35%,#FFFDF7 50%,#E8DFCF 70%,#B9AE9A 100%)\">\n        <div style=\"position:absolute;left:0;right:0;top:0;height:8px;border-radius:50%;background:#FBF6EC\"></div></div></div>\n    <button type=\"button\" aria-label=\"Ouvrir l'hommage\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o42-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#C9A86A;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:36px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour entrer</span></div>\n  </div>",
   "sample": {
    "nom": "Joseph Kouadio N'Guessan",
    "an1": "1948",
    "an2": "2026",
    "phrase": "Une lumière qui ne s'éteint pas"
   },
   "sampleISO": "2027-01-16T08:00",
   "photo": "/media/4e1c45b6809299d44cce87912f2bb266.jpg"
  }
 }
};

export default model;

// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-10-Bordeaux-Velours.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o10",
 "css": "[data-op=\"o10\"] *{box-sizing:border-box}\n[data-op=\"o10\"] button{font:inherit}\n[data-op=\"o10\"] a{text-decoration:none}\n[data-op=\"o10\"] button,[data-op=\"o10\"] a{white-space:nowrap}\n[data-op=\"o10\"] .o10-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o10\"] .o10-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o10\"] .o10-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o10\"] .o10-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o10\"] .o10-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o10-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o10\"] .o10-kb{animation:o10-kb 16s ease-in-out infinite alternate}\n@keyframes o10-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o10\"] .o10-up{animation:o10-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o10-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o10\"] .o10-pulse{animation:o10-pulse 2.4s ease-in-out infinite}\n@keyframes o10-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o10\"] .o10-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o10-ring 2.2s ease-out infinite}\n@keyframes o10-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o10\"] .o10-tw{animation:o10-tw 3.6s ease-in-out infinite}\n@keyframes o10-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o10\"] .o10-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o10-hl{from{stroke-dashoffset:520}to{stroke-dashoffset:0}}\n[data-op=\"o10\"] .o10-hl{stroke-dasharray:520;animation:o10-hl 3s ease-out .4s both}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&family=Great+Vibes&display=swap"
 ],
 "bg": "#E8E5DF",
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
  "_": {
   "html": "<div class=\"o10-cv\" data-s=\"cv\" style=\"\">\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;padding:0;background:#E8E5DF;cursor:pointer;text-align:center;overflow:hidden\">\n      <div role=\"heading\" aria-level=\"1\" class=\"o10-up\" style=\"position:absolute;left:0;right:0;top:56px;height:180px\">\n        <span aria-hidden=\"true\" style=\"position:absolute;left:0;right:0;top:46px;font-family:'Playfair Display',serif;font-weight:700;font-style:italic;font-size:92px;line-height:1;color:#CFC6BA\">&amp;</span>\n        <span data-fit style=\"position:absolute;left:0;right:0;top:0;font-family:'Great Vibes',cursive;font-size:76px;line-height:1;color:#4A3A2C\">{{d.a}}</span>\n        <span data-fit style=\"position:absolute;left:0;right:0;top:84px;font-family:'Great Vibes',cursive;font-size:76px;line-height:1;color:#4A3A2C\">{{d.b}}</span>\n      </div>\n      <div style=\"position:absolute;left:113px;top:250px;width:164px;height:274px;border-radius:999px;overflow:hidden;box-shadow:0 24px 40px -24px rgba(60,45,30,.45)\">\n        <div class=\"o10-phm o10-kb\" style=\"position:absolute;inset:0;background-position:42% 42%;background-size:auto 115%\"></div>\n      </div>\n      <div class=\"o10-up\" style=\"position:absolute;left:0;right:0;top:548px;display:flex;align-items:center;justify-content:center;gap:18px;animation-delay:.3s\">\n        <span style=\"width:48px;height:1.5px;background:#2E241B\"></span>\n        <span data-fit style=\"font-family:'Great Vibes',cursive;font-size:46px;line-height:1;color:#4A3A2C\">{{d.court}}</span>\n        <span style=\"width:48px;height:1.5px;background:#2E241B\"></span>\n      </div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:624px;font-family:Jost,sans-serif;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#7A6450\">{{d.lieu}}</div>\n      <svg aria-hidden=\"true\" width=\"240\" height=\"60\" viewBox=\"0 0 240 60\" style=\"position:absolute;left:75px;top:690px\" fill=\"none\" stroke=\"#2E241B\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path class=\"o10-hl\" d=\"M2 56C40 30 80 34 118 48C140 30 152 14 140 6C130 0 120 8 120 16C120 8 108 0 98 6C86 14 98 30 122 48C160 34 200 30 238 56\"></path></svg>\n      <div class=\"o10-pulse\" style=\"position:absolute;left:0;right:0;bottom:30px;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.24em;color:#7A6450\">TOUCHEZ POUR OUVRIR</div>\n    </button>\n  </div>",
   "sample": {
    "a": "Aïcha",
    "b": "Loïc",
    "court": "20.01.2027",
    "lieu": "Abidjan · Côte d'Ivoire"
   },
   "sampleISO": "2027-01-20",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

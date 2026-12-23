// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-02-Sceau-de-cire.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o02",
 "css": "[data-op=\"o02\"] *{box-sizing:border-box}\n[data-op=\"o02\"] button{font:inherit}\n[data-op=\"o02\"] a{text-decoration:none}\n[data-op=\"o02\"] button,[data-op=\"o02\"] a{white-space:nowrap}\n[data-op=\"o02\"] .o02-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o02\"] .o02-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o02\"] .o02-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o02\"] .o02-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o02\"] .o02-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o02-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o02\"] .o02-kb{animation:o02-kb 16s ease-in-out infinite alternate}\n@keyframes o02-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o02\"] .o02-up{animation:o02-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o02-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o02\"] .o02-pulse{animation:o02-pulse 2.4s ease-in-out infinite}\n@keyframes o02-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o02\"] .o02-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o02-ring 2.2s ease-out infinite}\n@keyframes o02-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o02\"] .o02-tw{animation:o02-tw 3.6s ease-in-out infinite}\n@keyframes o02-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o02\"] .o02-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o02\"] .o02-rb{background:url(/media/249e1606f6db4081348ae7e667013aed.jpg) top center/100% auto no-repeat}\n[data-op=\"o02\"] .o02-o2g{background:linear-gradient(180deg,#F3D89A 0%,#C9A04E 55%,#A47C2E 100%);-webkit-background-clip:text;background-clip:text;color:transparent}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&display=swap"
 ],
 "bg": "#E9E8E4",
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
   "html": "<div class=\"o02-cv\" data-s=\"cv\" style=\"\">\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;padding:0;background:#E9E8E4;cursor:pointer;text-align:center;overflow:hidden\">\n      <div class=\"o02-rb\" style=\"position:absolute;left:0;top:0;width:390px;height:520px\"></div>\n      <svg aria-hidden=\"true\" width=\"390\" height=\"844\" viewBox=\"0 0 390 844\" style=\"position:absolute;inset:0\">\n        <path d=\"M-10 844V545A205 205 0 0 1 400 545V844Z\" fill=\"#414A20\"></path>\n        <path d=\"M-10 545A205 205 0 0 1 400 545\" fill=\"none\" stroke=\"#414A20\" stroke-width=\"3\"></path>\n        <ellipse cx=\"195\" cy=\"355\" rx=\"70\" ry=\"87\" fill=\"#353D19\"></ellipse>\n      </svg>\n      <div style=\"position:absolute;left:131px;top:276px;width:128px;height:158px;border-radius:50%;box-shadow:0 0 0 2px #FFFFFF,0 0 0 5px #414A20,0 0 0 6.5px #FFFFFF;overflow:hidden;background:#414A20\">\n        <div class=\"o02-phd o02-kb\" style=\"position:absolute;inset:0;background-position:50% 22%;background-size:auto 120%\"></div>\n      </div>\n      <div class=\"o02-up\" style=\"position:absolute;left:0;right:0;top:452px;font-family:'Pinyon Script',cursive;font-size:76px;line-height:1;color:#FFFFFF\">Save</div>\n      <div class=\"o02-up o02-o2g\" style=\"position:absolute;left:0;right:0;top:534px;font-family:'Playfair Display',serif;font-weight:900;font-size:44px;line-height:1;letter-spacing:.02em;animation-delay:.15s\">THE DATE</div>\n      <div data-fit role=\"heading\" aria-level=\"1\" class=\"o02-up\" style=\"position:absolute;left:0;right:0;top:612px;font-family:'Pinyon Script',cursive;font-size:58px;line-height:1.1;color:#FFFFFF;animation-delay:.3s\">{{d.a}} &amp; {{d.b}}</div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:700px;font-family:Jost,sans-serif;font-size:12px;letter-spacing:.3em;color:#E8DDB8\">{{d.court}}</div>\n      <div class=\"o02-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:Jost,sans-serif;font-size:11px;letter-spacing:.16em;color:#FFFFFF\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg>TAPEZ POUR OUVRIR</div>\n    </button>\n  </div>",
   "sample": {
    "a": "Aïcha",
    "b": "Loïc",
    "court": "20 · 01 · 2027"
   },
   "sampleISO": "2027-01-20",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-08-Ruban-de-Satin.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o08",
 "css": "[data-op=\"o08\"] *{box-sizing:border-box}\n[data-op=\"o08\"] button{font:inherit}\n[data-op=\"o08\"] a{text-decoration:none}\n[data-op=\"o08\"] button,[data-op=\"o08\"] a{white-space:nowrap}\n[data-op=\"o08\"] .o08-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o08\"] .o08-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o08\"] .o08-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o08\"] .o08-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o08\"] .o08-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o08-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o08\"] .o08-kb{animation:o08-kb 16s ease-in-out infinite alternate}\n@keyframes o08-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o08\"] .o08-up{animation:o08-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o08-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o08\"] .o08-pulse{animation:o08-pulse 2.4s ease-in-out infinite}\n@keyframes o08-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o08\"] .o08-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o08-ring 2.2s ease-out infinite}\n@keyframes o08-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o08\"] .o08-tw{animation:o08-tw 3.6s ease-in-out infinite}\n@keyframes o08-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o08\"] .o08-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o08\"] .o08-bgl{position:absolute;inset:0;transition:opacity .6s ease}\n[data-op=\"o08\"] .o08-o8t{font-family:Jost,sans-serif;font-weight:500;letter-spacing:.42em;text-transform:uppercase;color:#FFFFFF;text-align:center;text-shadow:0 1px 12px rgba(0,0,0,.3)}\n[data-op=\"o08\"] .o08-o8d{font-family:Italiana,serif;font-size:118px;line-height:.92;color:#FFFFFF;text-align:center;letter-spacing:.01em;text-shadow:0 2px 30px rgba(0,0,0,.25)}\n[data-op=\"o08\"] .o08-o8sw{height:26px;padding:0 11px;border:0;border-radius:999px;background:transparent;color:#FFFFFF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.06em;cursor:pointer}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Italiana&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#3B2F27",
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
   "html": "<div class=\"o08-cv\" data-s=\"cv\" style=\"\">\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;padding:0;background:transparent;cursor:pointer;text-align:center\">\n      <div class=\"o08-bgl\" style=\"opacity:1;overflow:hidden;background:#3B2F27\"><div class=\"o08-phm o08-kb\" style=\"position:absolute;inset:0;background-position:42% 40%;filter:sepia(.18) saturate(.92) brightness(.95)\"></div>\n        <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,28,20,.45) 0%,rgba(40,28,20,.08) 26%,rgba(40,28,20,.1) 60%,rgba(40,28,20,.55) 100%)\"></div></div>\n      <div class=\"o08-bgl\" style=\"opacity:0;background:#3B2F27\"></div>\n      <div class=\"o08-bgl\" style=\"opacity:0;background:linear-gradient(180deg,#D9B48F 0%,#A97C5A 45%,#4A3326 100%)\"></div>\n      <div class=\"o08-up o08-o8t\" style=\"position:absolute;left:0;right:0;top:118px;font-size:11px\">Save the date</div>\n      <div data-fit class=\"o08-up o08-o8t\" style=\"position:absolute;left:0;right:0;top:146px;font-size:12px;animation-delay:.1s\">{{d.a}} et {{d.b}}</div>\n      <span aria-hidden=\"true\" style=\"position:absolute;left:195px;top:194px;width:1px;height:76px;background:rgba(255,255,255,.85)\"></span>\n      <div data-fit role=\"heading\" aria-level=\"1\" aria-label=\"{{d.date}}\" class=\"o08-up o08-o8d\" style=\"position:absolute;left:0;right:0;top:292px;animation-delay:.25s\">{{d.jour}}<br>{{d.mois}}<br>{{d.an}}</div>\n      <span aria-hidden=\"true\" style=\"position:absolute;left:195px;top:640px;width:1px;height:76px;background:rgba(255,255,255,.85)\"></span>\n      <div data-fit class=\"o08-o8t\" style=\"position:absolute;left:0;right:0;top:744px;font-size:11px;line-height:2.1\">{{d.l1}}<br>{{d.l2}}</div>\n      <div class=\"o08-pulse o08-o8t\" style=\"position:absolute;left:0;right:0;bottom:22px;font-size:9.5px;letter-spacing:.3em;opacity:.8\">Touchez pour ouvrir</div>\n    </button>\n  </div>",
   "sample": {
    "a": "Inès",
    "b": "Gabriel",
    "date": "Samedi 6 mars 2027",
    "jour": "06",
    "mois": "MARS",
    "an": "27",
    "l1": "GRAND-BASSAM",
    "l2": "CÔTE D'IVOIRE"
   },
   "sampleISO": "2027-03-06",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

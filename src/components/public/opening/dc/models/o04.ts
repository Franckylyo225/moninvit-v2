// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-04-Noir-et-Blanc.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o04",
 "css": "[data-op=\"o04\"] *{box-sizing:border-box}\n[data-op=\"o04\"] button{font:inherit}\n[data-op=\"o04\"] a{text-decoration:none}\n[data-op=\"o04\"] button,[data-op=\"o04\"] a{white-space:nowrap}\n[data-op=\"o04\"] .o04-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o04\"] .o04-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o04\"] .o04-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o04\"] .o04-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o04\"] .o04-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o04-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o04\"] .o04-kb{animation:o04-kb 16s ease-in-out infinite alternate}\n@keyframes o04-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o04\"] .o04-up{animation:o04-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o04-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o04\"] .o04-pulse{animation:o04-pulse 2.4s ease-in-out infinite}\n@keyframes o04-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o04\"] .o04-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o04-ring 2.2s ease-out infinite}\n@keyframes o04-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o04\"] .o04-tw{animation:o04-tw 3.6s ease-in-out infinite}\n@keyframes o04-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o04\"] .o04-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#0E0E0E",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;filter:blur(8px);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o04-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#0E0E0E;overflow:hidden\"><div class=\"o04-phd o04-kb\" style=\"position:absolute;inset:0;filter:grayscale(1) contrast(1.12) brightness(.92);background-position:50% 20%\"></div></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,.55) 60%,#0E0E0E 88%)\"></div>\n    <div class=\"o04-up\" style=\"position:absolute;left:0;right:0;top:520px;text-align:center;color:#F4F1EC\">\n      <div style=\"font-family:'Cormorant Garamond',serif;font-size:14px;letter-spacing:.28em\">SAVE THE DATE</div>\n      <div data-fit style=\"margin-top:4px;font-family:'Mrs Saint Delafield',cursive;font-size:74px;line-height:1.05\">{{d.a}} <span style=\"font-size:52px\">&amp;</span> {{d.b}}</div>\n      <div data-fit style=\"margin-top:6px;font-family:'Cormorant Garamond',serif;font-size:26px;letter-spacing:.06em\">{{d.date}}</div>\n      <div data-fit style=\"margin-top:8px;font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.24em;text-transform:uppercase\">{{d.lieu}}</div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:0;right:0;bottom:44px;border:0;background:transparent;color:#F4F1EC;font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.26em;cursor:pointer\" class=\"o04-pulse\">L'INVITATION OFFICIELLE SUIT · TOUCHEZ</button>\n  </div>",
   "sample": {
    "a": "Nadia",
    "b": "Serge",
    "date": "13.12.2027",
    "lieu": "Abidjan · Côte d'Ivoire"
   },
   "sampleISO": "2027-12-13",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-07-Coeur-Dore.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o07",
 "css": "[data-op=\"o07\"] *{box-sizing:border-box}\n[data-op=\"o07\"] button{font:inherit}\n[data-op=\"o07\"] a{text-decoration:none}\n[data-op=\"o07\"] button,[data-op=\"o07\"] a{white-space:nowrap}\n[data-op=\"o07\"] .o07-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o07\"] .o07-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o07\"] .o07-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o07\"] .o07-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o07\"] .o07-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o07-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o07\"] .o07-kb{animation:o07-kb 16s ease-in-out infinite alternate}\n@keyframes o07-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o07\"] .o07-up{animation:o07-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o07-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o07\"] .o07-pulse{animation:o07-pulse 2.4s ease-in-out infinite}\n@keyframes o07-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o07\"] .o07-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o07-ring 2.2s ease-out infinite}\n@keyframes o07-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o07\"] .o07-tw{animation:o07-tw 3.6s ease-in-out infinite}\n@keyframes o07-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o07\"] .o07-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o07\"] .o07-gt{background:linear-gradient(100deg,#FFF3DE 0%,#F5D7B4 35%,#F2B9B2 60%,#FFF0DA 100%);-webkit-background-clip:text;background-clip:text;color:transparent}\n@keyframes o07-hdraw{from{stroke-dashoffset:1200}to{stroke-dashoffset:0}}\n[data-op=\"o07\"] .o07-hd{stroke-dasharray:1200;animation:o07-hdraw 3s ease-out both}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&display=swap"
 ],
 "bg": "#2B211C",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;transform:scale(1.5);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o07-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#2B211C;overflow:hidden\"><div class=\"o07-phd o07-kb\" style=\"position:absolute;inset:0;background-position:50% 14%;background-size:auto 104%\"></div></div>\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(43,33,28,.1) 0%,rgba(43,33,28,0) 40%,rgba(43,33,28,.65) 66%,rgba(43,33,28,.92) 100%)\"></div>\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" viewBox=\"0 0 390 844\" style=\"position:absolute;inset:0\"><path class=\"o07-hd\" d=\"M195 250C175 150 30 140 30 300C30 450 195 560 195 640M195 250C215 150 360 140 360 300C360 450 195 560 195 640\" fill=\"none\" stroke=\"#F0D9B8\" stroke-width=\"1.6\"></path></svg>\n    <div class=\"o07-up\" style=\"position:absolute;left:0;right:0;top:520px;display:flex;justify-content:center;gap:30px;color:#F2D8B8\">\n      <div style=\"text-align:right\"><div data-fit style=\"font-family:'Pinyon Script',cursive;font-size:40px;line-height:1\">{{d.a}}</div><div data-fit style=\"font-family:Jost,sans-serif;font-style:italic;font-size:12px;margin-top:-2px\">{{d.s1}}</div></div>\n      <div style=\"font-family:'Pinyon Script',cursive;font-size:28px;line-height:1.6\">&amp;</div>\n      <div><div data-fit style=\"font-family:'Pinyon Script',cursive;font-size:40px;line-height:1\">{{d.b}}</div><div data-fit style=\"font-family:Jost,sans-serif;font-style:italic;font-size:12px;margin-top:-2px\">{{d.s2}}</div></div>\n    </div>\n    <div class=\"o07-up o07-gt\" style=\"position:absolute;left:0;right:0;top:582px;text-align:center;font-family:'Playfair Display',serif;font-weight:900;font-style:italic;font-size:86px;line-height:.9;letter-spacing:-.02em;animation-delay:.2s\">Save<span style=\"font-size:40px;font-style:normal;font-weight:700\"> the date</span></div>\n    <div style=\"position:absolute;left:46px;right:30px;top:686px;display:flex;gap:22px;align-items:center;color:#F7E8D8\">\n      <div data-fit style=\"text-align:center;font-family:Jost,sans-serif;font-style:italic;font-size:13px;letter-spacing:.16em;line-height:1\">{{d.mois}}<div data-fit style=\"font-family:'Playfair Display',serif;font-style:normal;font-weight:700;font-size:44px;line-height:1.05\">{{d.jour}}</div>{{d.an}}</div>\n      <div style=\"width:1px;align-self:stretch;background:rgba(240,217,184,.6)\"></div>\n      <div data-fit style=\"font-family:Jost,sans-serif;font-weight:500;font-size:13px;letter-spacing:.06em;text-transform:uppercase;line-height:1.5\">{{d.lieu1}}<br><span data-fit style=\"font-weight:400;font-style:italic;text-transform:none;opacity:.85\">{{d.lieu2}}</span></div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:30px;transform:translateX(-50%);height:44px;padding:0 24px;border-radius:999px;border:0;background:linear-gradient(100deg,#F5D7B4,#F2B9B2);color:#2B211C;font-family:Jost,sans-serif;font-weight:600;font-size:11px;letter-spacing:.2em;cursor:pointer\">OUVRIR L'INVITATION</button>\n  </div>",
   "sample": {
    "a": "Esther",
    "s1": "Kouassi",
    "b": "Daniel",
    "s2": "Yao",
    "mois": "AVRIL",
    "jour": "22",
    "an": "2027",
    "lieu1": "Église Saint-Jacques",
    "lieu2": "Cocody · Les II Plateaux"
   },
   "sampleISO": "2027-04-22",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

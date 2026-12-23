// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-06-Grand-Format.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o06",
 "css": "[data-op=\"o06\"] *{box-sizing:border-box}\n[data-op=\"o06\"] button{font:inherit}\n[data-op=\"o06\"] a{text-decoration:none}\n[data-op=\"o06\"] button,[data-op=\"o06\"] a{white-space:nowrap}\n[data-op=\"o06\"] .o06-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o06\"] .o06-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o06\"] .o06-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o06\"] .o06-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o06\"] .o06-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o06-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o06\"] .o06-kb{animation:o06-kb 16s ease-in-out infinite alternate}\n@keyframes o06-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o06\"] .o06-up{animation:o06-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o06-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o06\"] .o06-pulse{animation:o06-pulse 2.4s ease-in-out infinite}\n@keyframes o06-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o06\"] .o06-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o06-ring 2.2s ease-out infinite}\n@keyframes o06-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o06\"] .o06-tw{animation:o06-tw 3.6s ease-in-out infinite}\n@keyframes o06-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o06\"] .o06-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Yellowtail&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#C9C3B9",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "transform:translateY(-100%);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o06-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#C9C3B9\"></div>\n    <div style=\"position:absolute;left:0;right:0;top:0;height:560px;overflow:hidden\"><div class=\"o06-phd o06-kb\" style=\"position:absolute;inset:0;background-position:50% 18%\"></div></div>\n    <div style=\"position:absolute;left:0;right:0;top:300px;height:270px;background:linear-gradient(180deg,rgba(201,195,185,0),#C9C3B9 85%)\"></div>\n    <div class=\"o06-up\" style=\"position:absolute;left:0;right:0;top:396px;text-align:center;color:#FFFFFF\">\n      <div style=\"font-family:Jost,sans-serif;font-size:10px;letter-spacing:.42em\">NOTRE MARIAGE</div>\n      <div data-fit style=\"margin-top:6px;font-family:'Yellowtail',cursive;font-size:96px;line-height:.86;text-shadow:0 2px 18px rgba(0,0,0,.12)\">{{d.a}}<br><span style=\"font-size:54px\">et</span><br>{{d.b}}</div>\n    </div>\n    <div style=\"position:absolute;left:0;right:0;top:686px;text-align:center;color:#FFFFFF;font-family:'Cormorant Garamond',serif\">\n      <div style=\"font-size:13px;letter-spacing:.18em\">AVEC LA BÉNÉDICTION DE NOS PARENTS</div>\n      <div data-fit style=\"margin-top:10px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;line-height:1.5\">{{d.p1}}<br>{{d.p2}}</div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:26px;transform:translateX(-50%);height:40px;padding:0 22px;border-radius:999px;border:1px solid rgba(255,255,255,.8);background:rgba(255,255,255,.12);color:#FFFFFF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.24em;cursor:pointer\">OUVRIR ↑</button>\n  </div>",
   "sample": {
    "a": "Awa",
    "b": "Ismaël",
    "p1": "M. et Mme Konan Kouadio",
    "p2": "M. et Mme Diallo Mamadou"
   },
   "sampleISO": "2027-06-12",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

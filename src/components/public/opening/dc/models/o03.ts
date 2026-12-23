// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-03-Fenetre-Olive.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o03",
 "css": "[data-op=\"o03\"] *{box-sizing:border-box}\n[data-op=\"o03\"] button{font:inherit}\n[data-op=\"o03\"] a{text-decoration:none}\n[data-op=\"o03\"] button,[data-op=\"o03\"] a{white-space:nowrap}\n[data-op=\"o03\"] .o03-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o03\"] .o03-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o03\"] .o03-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o03\"] .o03-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o03\"] .o03-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o03-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o03\"] .o03-kb{animation:o03-kb 16s ease-in-out infinite alternate}\n@keyframes o03-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o03\"] .o03-up{animation:o03-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o03-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o03\"] .o03-pulse{animation:o03-pulse 2.4s ease-in-out infinite}\n@keyframes o03-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o03\"] .o03-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o03-ring 2.2s ease-out infinite}\n@keyframes o03-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o03\"] .o03-tw{animation:o03-tw 3.6s ease-in-out infinite}\n@keyframes o03-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o03\"] .o03-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#E6E0CD",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;transform:scale(1.08);pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o03-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#E6E0CD\"></div>\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" viewBox=\"0 0 390 844\" style=\"position:absolute;inset:0\" fill=\"none\" stroke=\"#9AA27E\" stroke-linecap=\"round\">\n      <path d=\"M-20 300C40 220 120 190 150 230S90 380 20 420 -30 560 60 560\" stroke-width=\"7\" opacity=\".55\"></path>\n      <path d=\"M410 520C340 560 300 660 340 700S420 640 380 760\" stroke-width=\"6\" opacity=\".5\"></path>\n      <path d=\"M30 520C60 430 20 380 -10 400\" stroke-width=\"2.2\" opacity=\".55\"></path>\n      <path d=\"M360 260C330 300 350 340 400 330\" stroke-width=\"2.2\" opacity=\".55\"></path>\n    </svg>\n    <div class=\"o03-up\" style=\"position:absolute;left:0;right:0;top:52px;display:flex;flex-direction:column;align-items:center;color:#3E4A2C\">\n      <div style=\"position:relative;width:60px;height:62px\"><span data-fit style=\"position:absolute;left:6px;top:-6px;font-family:'Pinyon Script',cursive;font-size:58px;line-height:1\">{{d.mono1}}</span><span data-fit style=\"position:absolute;left:24px;top:8px;font-family:'Bodoni Moda',serif;font-size:40px;line-height:1\">{{d.mono2}}</span></div>\n      <span data-fit style=\"margin-top:10px;font-family:Jost,sans-serif;font-size:13px;letter-spacing:.16em;text-transform:uppercase\">{{d.a}} &amp; {{d.b}}</span>\n    </div>\n    <div style=\"position:absolute;left:60px;top:170px;width:270px;height:400px\">\n      <div style=\"position:absolute;inset:-9px;clip-path:path('M33 0H255A33 33 0 0 0 288 33V385A33 33 0 0 0 255 418H33A33 33 0 0 0 0 385V33A33 33 0 0 0 33 0Z');background:#9AA27E;opacity:.6\"></div>\n      <div style=\"position:absolute;inset:-8px;clip-path:path('M32 0H254A32 32 0 0 0 286 32V384A32 32 0 0 0 254 416H32A32 32 0 0 0 0 384V32A32 32 0 0 0 32 0Z');background:#E6E0CD\"></div>\n      <div role=\"img\" aria-label=\"Photo du couple\" style=\"position:absolute;inset:0;clip-path:path('M24 0H246A24 24 0 0 0 270 24V376A24 24 0 0 0 246 400H24A24 24 0 0 0 0 376V24A24 24 0 0 0 24 0Z');overflow:hidden\"><div class=\"o03-phm o03-kb\" style=\"position:absolute;inset:0;background-position:55% 40%;background-size:auto 108%\"></div></div>\n    </div>\n    <div class=\"o03-up\" style=\"position:absolute;left:0;right:0;top:612px;text-align:center;color:#3E4A2C;animation-delay:.3s\">\n      <div style=\"font-family:'Bodoni Moda',serif;font-size:31px;letter-spacing:.02em\">SAVE THE <span style=\"font-family:'Pinyon Script',cursive;font-size:46px;line-height:0\">D</span>ATE</div>\n      <div data-fit style=\"margin-top:8px;font-family:Jost,sans-serif;font-size:14px;letter-spacing:.08em\">{{d.date}}</div>\n      <div data-fit style=\"margin-top:8px;font-family:Jost,sans-serif;font-size:10px;letter-spacing:.24em;text-transform:uppercase;opacity:.8\">{{d.lieu}}</div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:50px;transform:translateX(-50%);height:46px;padding:0 26px;border-radius:999px;border:0;background:#3E4A2C;color:#F4F1E6;font-family:Jost,sans-serif;font-size:11px;letter-spacing:.24em;cursor:pointer\">OUVRIR L'INVITATION</button>\n  </div>",
   "sample": {
    "mono1": "G",
    "mono2": "H",
    "a": "Grâce",
    "b": "Hervé",
    "date": "19 novembre 2027",
    "lieu": "Grand-Bassam · Côte d'Ivoire"
   },
   "sampleISO": "2027-11-19",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

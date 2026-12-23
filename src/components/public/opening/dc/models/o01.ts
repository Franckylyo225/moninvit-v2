// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-01-Arche-Aquarelle.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o01",
 "css": "[data-op=\"o01\"] *{box-sizing:border-box}\n[data-op=\"o01\"] button{font:inherit}\n[data-op=\"o01\"] a{text-decoration:none}\n[data-op=\"o01\"] button,[data-op=\"o01\"] a{white-space:nowrap}\n[data-op=\"o01\"] .o01-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o01\"] .o01-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o01\"] .o01-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o01\"] .o01-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o01\"] .o01-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o01-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o01\"] .o01-kb{animation:o01-kb 16s ease-in-out infinite alternate}\n@keyframes o01-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o01\"] .o01-up{animation:o01-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o01-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o01\"] .o01-pulse{animation:o01-pulse 2.4s ease-in-out infinite}\n@keyframes o01-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o01\"] .o01-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o01-ring 2.2s ease-out infinite}\n@keyframes o01-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o01\"] .o01-tw{animation:o01-tw 3.6s ease-in-out infinite}\n@keyframes o01-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o01\"] .o01-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o01\"] .o01-wc{filter:saturate(.82) brightness(1.06) contrast(.94)}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#FFFFFF",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "transform:translateY(-100%);opacity:.2;pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o01-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#FFFFFF\"></div>\n    <div class=\"o01-up\" style=\"position:absolute;left:0;right:0;top:92px;display:flex;align-items:center;justify-content:center;gap:6px;color:#4A4A3C\">\n      <span style=\"font-family:'Cormorant Garamond',serif;font-size:31px;letter-spacing:.06em\">SAVE</span>\n      <span style=\"font-family:'Pinyon Script',cursive;font-size:44px;margin:0 -4px;transform:translateY(6px);color:#5C6B78\">the</span>\n      <span style=\"font-family:'Cormorant Garamond',serif;font-size:31px;letter-spacing:.06em\">DATE</span>\n    </div>\n    <div style=\"position:absolute;left:60px;top:186px;width:270px;height:370px\">\n      <div style=\"position:absolute;inset:0;clip-path:path('M0 135A135 135 0 0 1 270 135V370H0Z');overflow:hidden;background:#CFE0EE\"><div class=\"o01-phm o01-wc o01-kb\" style=\"position:absolute;inset:0;background-position:52% 32%\"></div>\n        <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,rgba(190,218,240,.55),rgba(255,255,255,0) 40%,rgba(255,255,255,0) 80%,rgba(255,255,255,.5))\"></div></div>\n      <svg aria-hidden=\"true\" width=\"270\" height=\"370\" viewBox=\"0 0 270 370\" style=\"position:absolute;inset:0;overflow:visible\"><defs><filter id=\"o01-rough\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"120%\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".045\" numOctaves=\"3\" seed=\"7\"></feTurbulence><feDisplacementMap in=\"SourceGraphic\" scale=\"16\"></feDisplacementMap><feGaussianBlur stdDeviation=\".6\"></feGaussianBlur></filter></defs>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"22\" filter=\"url(#o01-rough)\"></path>\n        <path d=\"M0 135A135 135 0 0 1 270 135V370H0Z\" fill=\"none\" stroke=\"#BCD4E8\" stroke-width=\"2\" opacity=\".55\" filter=\"url(#o01-rough)\" transform=\"translate(135 185) scale(.965) translate(-135 -185)\"></path>\n      </svg>\n    </div>\n    <div class=\"o01-up\" style=\"position:absolute;left:0;right:0;top:586px;text-align:center;color:#3B4A57;animation-delay:.25s\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-size:24px;letter-spacing:.14em\">{{d.a}} <span style=\"font-style:italic\">&amp;</span> {{d.b}}</div>\n      <div data-fit style=\"margin-top:6px;font-family:'Cormorant Garamond',serif;font-size:17px;letter-spacing:.24em\">{{d.date}}</div>\n      <div data-fit style=\"margin-top:14px;font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.24em;text-transform:uppercase\">{{d.lieu}}</div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:60px;transform:translateX(-50%);height:46px;padding:0 26px;border-radius:999px;border:1px solid #9DBBD6;background:#F2F7FB;color:#3B4A57;font-family:Jost,sans-serif;font-size:11px;letter-spacing:.24em;cursor:pointer\">OUVRIR L'INVITATION</button>\n  </div>",
   "sample": {
    "a": "Aïcha",
    "b": "Yann",
    "date": "14 · 02 · 2027",
    "lieu": "Assinie · Côte d'Ivoire"
   },
   "sampleISO": "2027-02-14",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

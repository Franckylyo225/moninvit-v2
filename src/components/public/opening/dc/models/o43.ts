// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-43-Hommage-Ovale-Dore.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o43",
 "css": "[data-op=\"o43\"] *{box-sizing:border-box}\n[data-op=\"o43\"] button{font:inherit}\n[data-op=\"o43\"] .o43-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o43\"] .o43-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o43\"] .o43-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o43\"] .o43-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o43\"] .o43-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o43-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o43\"] .o43-kb{animation:o43-kb 16s ease-in-out infinite alternate}\n@keyframes o43-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o43\"] .o43-up{animation:o43-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o43-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o43\"] .o43-pulse{animation:o43-pulse 2.4s ease-in-out infinite}\n@keyframes o43-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o43\"] .o43-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o43-ring 2.2s ease-out infinite}\n@keyframes o43-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o43\"] .o43-tw{animation:o43-tw 3.6s ease-in-out infinite}\n@keyframes o43-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o43\"] .o43-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o43-drw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}\n[data-op=\"o43\"] .o43-drw{stroke-dasharray:1;animation:o43-drw 2s ease-out both}\n[data-op=\"o43\"] .o43-ov43,[data-op=\"o43\"] .o43-tx43{transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity .8s ease}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Italiana&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap"
 ],
 "bg": "#F4EFE7",
 "openMs": 2000,
 "sty": {
  "closed": {
   "cv": "",
   "o": "",
   "t": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.8s;pointer-events:none",
   "o": "transform:translateY(80px) scale(1.25)",
   "t": "opacity:0;transform:translateY(40px)"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o43-cv\" data-s=\"cv\" style=\"\">\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" style=\"position:absolute;inset:0\"><defs><filter id=\"o43-pp43\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"2\" seed=\"3\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .4  0 0 0 0 .35  0 0 0 0 .3  0 0 0 0.05 0\"></feColorMatrix></filter></defs><rect width=\"390\" height=\"844\" fill=\"#F4EFE7\"></rect><rect width=\"390\" height=\"844\" filter=\"url(#o43-pp43)\"></rect></svg>\n    <div class=\"o43-up\" style=\"position:absolute;left:0;right:0;top:86px;text-align:center;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.42em;color:#B4955E\">EN MÉMOIRE DE</div>\n    <div class=\"o43-ov43\" data-s=\"o\" style=\"position:absolute;left:50%;top:132px;width:220px;height:290px;margin-left:-110px\">\n      <div style=\"position:absolute;inset:-12px;border-radius:50%;border:1px solid #B4955E\"></div><div style=\"position:absolute;inset:-6px;border-radius:50%;border:.6px solid #B4955E;opacity:.6\"></div>\n      <div role=\"img\" aria-label=\"Portrait\" style=\"position:absolute;inset:0;border-radius:50%;background:var(--op-photo1) {{d.imgpos}}/cover no-repeat;filter:grayscale(.3) sepia(.12)\"></div></div>\n    <div class=\"o43-tx43\" data-s=\"t\" style=\"position:absolute;left:0;right:0;top:456px;text-align:center;color:#2B2622\">\n      <div data-fit style=\"font-family:'Cormorant Garamond',serif;font-weight:500;font-size:34px;line-height:1.08;padding:0 30px\">{{d.nom}}</div>\n      <div data-fit style=\"margin-top:10px;font-family:'Cormorant Garamond',serif;font-size:19px;letter-spacing:.16em;color:#B4955E\">{{d.an1}} — {{d.an2}}</div>\n      <svg aria-hidden=\"true\" width=\"260\" height=\"50\" viewBox=\"0 0 260 50\" style=\"margin-top:8px\"><path class=\"o43-drw\" pathLength=\"1\" d=\"M60 30C110 22 160 22 200 30\" stroke=\"#B4955E\" stroke-width=\"1.1\" fill=\"none\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M78 28C84 14 94 12 98 16C92 22 84 24 78 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.0s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M94 28C100 42 110 44 114 40C108 34 100 32 94 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.1s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M110 28C116 14 126 12 130 16C124 22 116 24 110 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.2s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M126 28C132 42 142 44 146 40C140 34 132 32 126 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.3s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M142 26C148 14 158 12 162 16C156 22 148 24 142 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.4s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M158 26C164 42 174 44 178 40C172 34 164 32 158 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.5s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M174 26C180 14 190 12 194 16C188 22 180 24 174 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.6s\"></path><path class=\"o43-drw\" pathLength=\"1\" d=\"M190 26C196 42 206 44 210 40C204 34 196 32 190 28\" stroke=\"#B4955E\" stroke-width=\"1\" fill=\"none\" style=\"animation-delay:0.7s\"></path></svg>\n      <div data-fit style=\"margin-top:2px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;padding:0 50px;line-height:1.35\">{{d.phrase}}</div></div>\n    <button type=\"button\" aria-label=\"Ouvrir l'hommage\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o43-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#2B2622;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:40px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour entrer</span></div>\n  </div>",
   "sample": {
    "imgpos": "50% 25%",
    "nom": "Marguerite Ahou Yao",
    "an1": "1951",
    "an2": "2026",
    "phrase": "Ta douceur reste dans chacun de nous"
   },
   "sampleISO": "2027-01-22T09:00",
   "photo": "/media/31529bfde6c55f33ee63d5365c1c5d2b.jpg"
  }
 }
};

export default model;

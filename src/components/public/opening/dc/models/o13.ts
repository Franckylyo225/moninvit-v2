// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-13-Hommage-Voile.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o13",
 "css": "[data-op=\"o13\"] *{box-sizing:border-box}\n[data-op=\"o13\"] button{font:inherit}\n[data-op=\"o13\"] a{text-decoration:none}\n[data-op=\"o13\"] button,[data-op=\"o13\"] a{white-space:nowrap}\n[data-op=\"o13\"] .o13-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o13\"] .o13-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o13\"] .o13-tr{transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease}\n@keyframes o13-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o13\"] .o13-up{animation:o13-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o13-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o13\"] .o13-pulse{animation:o13-pulse 2.4s ease-in-out infinite}\n@keyframes o13-fall{0%{transform:translateY(-30px) rotate(0)}100%{transform:translateY(900px) rotate(540deg)}}\n[data-op=\"o13\"] .o13-fall{position:absolute;top:-30px;animation:o13-fall 7s linear infinite}\n@keyframes o13-flame{0%,100%{transform:scale(1,1)}50%{transform:scale(.92,1.06)}}\n[data-op=\"o13\"] .o13-flame{transform-origin:50% 100%;animation:o13-flame 3.2s ease-in-out infinite}\n@keyframes o13-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}\n[data-op=\"o13\"] .o13-float{animation:o13-float 4s ease-in-out infinite}\n[data-op=\"o13\"] .o13-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Jost:wght@400;500&display=swap"
 ],
 "bg": "#26282B",
 "openMs": 1200,
 "sty": {
  "closed": {
   "cv": ""
  },
  "open": {
   "cv": "opacity:0;pointer-events:none"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "_": {
   "html": "<div class=\"o13-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:linear-gradient(180deg,#26282B 0%,#33363A 100%)\"></div>\n    <div style=\"position:absolute;left:28px;right:28px;top:28px;bottom:28px;border:1px solid rgba(233,215,168,.28)\"></div>\n    <div class=\"o13-pulse\" style=\"position:absolute;left:115px;top:150px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(233,215,168,.22),rgba(233,215,168,0) 70%)\"></div>\n    <div style=\"position:absolute;left:175px;top:170px\"><svg width=\"40\" height=\"120\" viewBox=\"0 0 40 120\" aria-hidden=\"true\"><g class=\"o13-flame\"><path d=\"M20 4C26 16 30 24 30 32C30 40 25 46 20 46C15 46 10 40 10 32C10 24 14 16 20 4Z\" fill=\"#E9D7A8\" opacity=\".9\"></path><path d=\"M20 18C23 25 25 29 25 34C25 38 23 41 20 41C17 41 15 38 15 34C15 29 17 25 20 18Z\" fill=\"#FFF6DD\"></path></g><rect x=\"14\" y=\"50\" width=\"12\" height=\"68\" rx=\"2\" fill=\"#E8E2D6\"></rect><line x1=\"20\" y1=\"44\" x2=\"20\" y2=\"52\" stroke=\"#5A564E\" stroke-width=\"1.2\"></line></svg></div>\n    <div class=\"o13-up\" style=\"position:absolute;left:0;right:0;top:360px;text-align:center;color:#F2EFEA\">\n      <div style=\"font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.42em;color:#BDB6A8\">LA FAMILLE VOUS INVITE À HONORER</div>\n      <div data-fit style=\"margin-top:18px;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:40px;line-height:1.1\">{{d.nom}}</div>\n      <div style=\"margin:18px auto 0;width:60px;height:1px;background:rgba(233,215,168,.6)\"></div>\n      <div data-fit style=\"margin-top:18px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;color:#D8D2C4\">{{d.phrase}}</div>\n    </div>\n    <button type=\"button\" data-act=\"open\" style=\"position:absolute;left:50%;bottom:70px;transform:translateX(-50%);height:46px;padding:0 26px;border-radius:999px;border:1px solid rgba(233,215,168,.6);background:transparent;color:#F2EFEA;font-family:Jost,sans-serif;font-size:11px;letter-spacing:.26em;cursor:pointer\">ENTRER</button>\n  </div>",
   "sample": {
    "nom": "Mme Adjoua Konan",
    "phrase": "Son sourire reste parmi nous."
   },
   "sampleISO": "2027-01-09",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

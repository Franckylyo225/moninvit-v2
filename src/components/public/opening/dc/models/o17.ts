// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-17-Mariage-Atelier.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o17",
 "css": "[data-op=\"o17\"] *{box-sizing:border-box}\n[data-op=\"o17\"] button{font:inherit}\n[data-op=\"o17\"] a{text-decoration:none}\n[data-op=\"o17\"] button,[data-op=\"o17\"] a{white-space:nowrap}\n[data-op=\"o17\"] .o17-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o17\"] .o17-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o17\"] .o17-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o17\"] .o17-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o17\"] .o17-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o17-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o17\"] .o17-kb{animation:o17-kb 16s ease-in-out infinite alternate}\n@keyframes o17-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o17\"] .o17-up{animation:o17-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o17-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o17\"] .o17-pulse{animation:o17-pulse 2.4s ease-in-out infinite}\n@keyframes o17-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o17\"] .o17-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o17-ring 2.2s ease-out infinite}\n@keyframes o17-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o17\"] .o17-tw{animation:o17-tw 3.6s ease-in-out infinite}\n@keyframes o17-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o17\"] .o17-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n[data-op=\"o17\"] .o17-o17s{font-family:\"Nunito Sans\",sans-serif;font-weight:400;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#3D3226}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Mrs+Saint+Delafield&family=Yellowtail&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Italiana&family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Jost:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700;1,900&display=swap",
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Italiana&family=Nunito+Sans:wght@400;600&family=Mrs+Saint+Delafield&family=Jost:wght@400;500&display=swap"
 ],
 "bg": "#EFEAE2",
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
   "html": "<div class=\"o17-cv\" data-s=\"cv\" style=\"\">\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;padding:0;background:#EFEAE2;cursor:pointer;text-align:center;overflow:hidden\">\n      <svg aria-hidden=\"true\" width=\"390\" height=\"844\" style=\"position:absolute;inset:0\"><filter id=\"o17-pp17\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".8\" numOctaves=\"3\" seed=\"9\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 .09 0\"></feColorMatrix></filter><rect width=\"390\" height=\"844\" filter=\"url(#o17-pp17)\"></rect></svg>\n      <span class=\"o17-o17s\" style=\"position:absolute;left:28px;top:38px;font-size:9px;font-weight:600\">Save the date</span>\n      <span data-fit class=\"o17-o17s\" style=\"position:absolute;right:28px;top:38px;font-size:9px;font-weight:600;letter-spacing:.08em;text-transform:none\">{{d.site}}</span>\n      <div class=\"o17-up\" style=\"position:absolute;left:160px;top:62px\"><svg width=\"70\" height=\"92\" viewBox=\"-35 -92 70 92\" aria-hidden=\"true\" fill=\"none\" stroke=\"#3D3226\" stroke-width=\".9\" stroke-linecap=\"round\">\n  <path d=\"M0 0C1-30-2-55 2-78\"></path><path d=\"M1-30C-10-36-20-34-26-40C-16-44-6-40 1-30ZM1-44C12-50 22-48 28-54C18-58 8-54 1-44ZM0-58C-8-62-14-66-16-72C-8-70-3-66 0-58Z\"></path>\n  <path d=\"M2-78C-6-80-12-86-10-92C-4-92 0-86 2-78ZM2-78C10-80 16-86 14-92C8-92 4-86 2-78ZM2-78C-2-86 0-92 2-92C4-92 6-86 2-78Z\"></path>\n  <circle cx=\"18\" cy=\"-70\" r=\"8\"></circle><path d=\"M18-70m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10-62C6-56 4-50 1-44\"></path><path d=\"M-20-58c-4-4-4-10 0-12c4 2 4 8 0 12zM-18-58C-12-52-6-46 1-44\"></path></svg></div>\n      <div data-fit role=\"heading\" aria-level=\"1\" class=\"o17-up\" style=\"position:absolute;left:0;right:0;top:158px;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:62px;line-height:.98;letter-spacing:.04em;color:#3D3226;animation-delay:.15s\">{{d.A}}<br>&amp; {{d.B}}</div>\n      <span style=\"position:absolute;left:170px;top:294px;width:50px;height:1px;background:#3D3226;opacity:.5\"></span>\n      <div class=\"o17-up\" style=\"position:absolute;left:0;right:0;top:300px;font-family:'Mrs Saint Delafield',cursive;font-size:44px;line-height:1.1;color:#3D3226;animation-delay:.3s\">se disent oui</div>\n      <div style=\"position:absolute;left:110px;right:110px;top:370px;display:flex;justify-content:space-between;align-items:center\" class=\"o17-o17s\"><span data-fit>{{d.jour}}</span><span style=\"width:4px;height:4px;border-radius:50%;background:#3D3226\"></span><span data-fit>{{d.an}}</span></div>\n      <div class=\"o17-o17s\" style=\"position:absolute;left:0;right:0;top:406px;font-size:9.5px;line-height:1.9;letter-spacing:.08em\">Un amour sincère. Une promesse.<br>Une fête inoubliable.</div>\n      <div style=\"position:absolute;left:58px;top:468px;width:274px;height:274px;border-radius:50%;border:1px solid rgba(61,50,38,.35)\"></div>\n      <div role=\"img\" aria-label=\"Photo du couple\" style=\"position:absolute;left:68px;top:478px;width:254px;height:254px;border-radius:50%;overflow:hidden;background:#CFC7BB\"><div class=\"o17-phm o17-kb\" style=\"position:absolute;inset:0;background-position:42% 40%;background-size:auto 125%;filter:grayscale(1) contrast(1.05)\"></div></div>\n      <span class=\"o17-o17s\" style=\"position:absolute;left:12px;top:605px;transform:rotate(-90deg);transform-origin:left top;font-size:8px;letter-spacing:.24em;white-space:nowrap;left:34px;top:680px\">Faits l'un pour l'autre</span>\n      <span class=\"o17-o17s\" style=\"position:absolute;right:34px;top:540px;transform:rotate(90deg);transform-origin:right top;font-size:8px;letter-spacing:.24em;white-space:nowrap;right:34px;top:540px\">Pour toujours</span>\n      <div aria-hidden=\"true\" style=\"position:absolute;left:0;right:0;top:760px;display:flex;align-items:center;justify-content:center;gap:8px;color:#3D3226\"><span style=\"width:28px;height:1px;background:#3D3226\"></span>✦<span style=\"width:28px;height:1px;background:#3D3226\"></span></div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:780px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:17px;line-height:1.3;color:#3D3226\">{{d.date}}<br>{{d.lieu}}</div>\n    </button>\n  </div>",
   "sample": {
    "site": "moninvit.com/aicha-loic",
    "A": "AÏCHA",
    "B": "LOÏC",
    "jour": "SAMEDI",
    "an": "2027",
    "date": "Samedi 20 janvier 2027",
    "lieu": "Abidjan · Côte d'Ivoire"
   },
   "sampleISO": "2027-01-20",
   "photo": "/media/c35b422493f2bf16acc637842f9307b6.jpg"
  }
 }
};

export default model;

// Généré par scripts/convert-dc-opening.mjs depuis T-Ouverture-31-Arche-Terracotta.dc.html. Ne pas modifier à la main.
import type { DcModel } from "../types";

const model: DcModel = {
 "id": "o31",
 "css": "[data-op=\"o31\"] *{box-sizing:border-box}\n[data-op=\"o31\"] button{font:inherit}\n[data-op=\"o31\"] .o31-scr{position:relative;width:390px;height:844px;overflow:hidden}\n[data-op=\"o31\"] .o31-cv{position:absolute;inset:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1),opacity 1s ease,filter 1s ease}\n[data-op=\"o31\"] .o31-tr{transition:transform 1s cubic-bezier(.6,0,.2,1),opacity .8s ease}\n[data-op=\"o31\"] .o31-phm{background:var(--op-photo1) center/cover no-repeat}\n[data-op=\"o31\"] .o31-phd{background:var(--op-photo2) center/cover no-repeat}\n@keyframes o31-kb{0%{transform:scale(1.02)}100%{transform:scale(1.1)}}\n[data-op=\"o31\"] .o31-kb{animation:o31-kb 16s ease-in-out infinite alternate}\n@keyframes o31-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n[data-op=\"o31\"] .o31-up{animation:o31-up 1.2s cubic-bezier(.2,.7,.2,1) both}\n@keyframes o31-pulse{0%,100%{opacity:.55}50%{opacity:1}}\n[data-op=\"o31\"] .o31-pulse{animation:o31-pulse 2.4s ease-in-out infinite}\n@keyframes o31-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.6);opacity:0}}\n[data-op=\"o31\"] .o31-ring{position:absolute;inset:0;border-radius:999px;border:1px solid currentColor;animation:o31-ring 2.2s ease-out infinite}\n@keyframes o31-tw{0%,100%{opacity:1}50%{opacity:.35}}\n[data-op=\"o31\"] .o31-tw{animation:o31-tw 3.6s ease-in-out infinite}\n@keyframes o31-sh{0%{background-position:-200% 0}100%{background-position:200% 0}}\n[data-op=\"o31\"] .o31-lnk{border:0;background:transparent;cursor:pointer;text-decoration:underline;text-underline-offset:3px}\n@keyframes o31-bl{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,-18px)}}\n[data-op=\"o31\"] .o31-bl{animation:o31-bl 12s ease-in-out infinite}\n[data-op=\"o31\"] .o31-pill31{transition:transform 1s cubic-bezier(.7,0,.2,1)}",
 "fonts": [
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Pinyon+Script&family=Italiana&family=Poiret+One&family=Cinzel:wght@400;500&family=Josefin+Sans:wght@100;200;300;400&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
 ],
 "bg": "#7E2B27",
 "openMs": 1800,
 "sty": {
  "closed": {
   "cv": "",
   "p": ""
  },
  "open": {
   "cv": "opacity:0;transition-delay:.6s;pointer-events:none",
   "p": "transform:scale(1.9,1.3)"
  }
 },
 "photos": {
  "2": "/media/97d5ca42925a2653711dd36dd0f7c3cf.jpg",
  "3": "/media/c5618927e5ec771847898ec1347f605d.jpg"
 },
 "variants": {
  "ent": {
   "html": "<div class=\"o31-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#7E2B27;overflow:hidden\"><div class=\"o31-bl\" style=\"position:absolute;left:-120px;top:-80px;width:330px;height:330px;border-radius:50%;background:#C2553A;animation-delay:-0.0s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:230px;top:120px;width:260px;height:260px;border-radius:50%;background:#9B3A33;animation-delay:-2.3s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:-140px;top:520px;width:360px;height:360px;border-radius:50%;background:#C8644A;animation-delay:-4.6s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:250px;top:640px;width:300px;height:300px;border-radius:50%;background:#A9442F;animation-delay:-6.9s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:120px;top:-200px;width:300px;height:300px;border-radius:50%;background:#B04A33;animation-delay:-9.2s\"></div></div>\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" style=\"position:absolute;inset:0;mix-blend-mode:multiply;opacity:.5\"><defs><filter id=\"o31-n31\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".8\" numOctaves=\"2\" seed=\"4\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .5  0 0 0 0 .35  0 0 0 0 .3  0 0 0 .55 0\"></feColorMatrix></filter></defs><rect width=\"390\" height=\"844\" filter=\"url(#o31-n31)\"></rect></svg>\n    <div class=\"o31-pill31\" data-s=\"p\" style=\"position:absolute;left:44px;right:44px;top:118px;bottom:104px;border-radius:999px;background:#6A1F1F;box-shadow:0 30px 60px -30px rgba(0,0,0,.5)\"></div>\n    <div style=\"position:absolute;left:44px;right:44px;top:118px;bottom:104px;color:#F2CDBF;text-align:center\">\n      <div data-fit class=\"o31-up\" style=\"position:absolute;left:60px;right:60px;top:110px;font-family:Jost,sans-serif;font-weight:500;font-size:11px;line-height:2;letter-spacing:.32em;text-transform:uppercase\">{{d.pre}}</div>\n      <div data-fit class=\"o31-up\" style=\"position:absolute;left:-20px;right:-20px;top:186px;font-family:'Great Vibes',cursive;font-size:128px;line-height:1;color:#F7D9CD;transform:rotate(-6deg);animation-delay:.2s\">{{d.scr}}</div>\n      <div style=\"position:absolute;left:0;right:34px;top:340px;text-align:right\">\n        <div style=\"font-family:Jost,sans-serif;font-weight:500;font-size:10.5px;letter-spacing:.3em\">ORGANISÉ PAR</div>\n        <div data-fit style=\"margin-top:6px;font-family:Italiana,serif;font-size:27px;line-height:1.1;letter-spacing:.02em;text-transform:uppercase\">{{d.host}}</div></div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:440px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:19px;padding:0 44px;line-height:1.3\">{{d.nom}}</div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:500px;font-family:Jost,sans-serif;font-weight:500;font-size:11px;line-height:2;letter-spacing:.24em;text-transform:uppercase\">{{d.date}} · {{d.heure}}<br>{{d.lieu}}<br>{{d.ville}}</div>\n    </div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o31-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#F2CDBF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:36px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour ouvrir</span></div>\n  </div>",
   "sample": {
    "pre": "Vous êtes invité·e à une",
    "scr": "Soirée",
    "host": "Groupe Lagune",
    "nom": "Cap sur 2030",
    "date": "Jeudi 28 janvier 2027",
    "heure": "18 h 30",
    "lieu": "Hôtel Le Lagon",
    "ville": "Abidjan"
   },
   "sampleISO": "2027-01-28T18:30",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  },
  "gala": {
   "html": "<div class=\"o31-cv\" data-s=\"cv\" style=\"\">\n    <div style=\"position:absolute;inset:0;background:#7E2B27;overflow:hidden\"><div class=\"o31-bl\" style=\"position:absolute;left:-120px;top:-80px;width:330px;height:330px;border-radius:50%;background:#C2553A;animation-delay:-0.0s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:230px;top:120px;width:260px;height:260px;border-radius:50%;background:#9B3A33;animation-delay:-2.3s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:-140px;top:520px;width:360px;height:360px;border-radius:50%;background:#C8644A;animation-delay:-4.6s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:250px;top:640px;width:300px;height:300px;border-radius:50%;background:#A9442F;animation-delay:-6.9s\"></div><div class=\"o31-bl\" style=\"position:absolute;left:120px;top:-200px;width:300px;height:300px;border-radius:50%;background:#B04A33;animation-delay:-9.2s\"></div></div>\n    <svg aria-hidden=\"true\" width=\"390\" height=\"844\" style=\"position:absolute;inset:0;mix-blend-mode:multiply;opacity:.5\"><defs><filter id=\"o31-n31\"><feTurbulence type=\"fractalNoise\" baseFrequency=\".8\" numOctaves=\"2\" seed=\"4\"></feTurbulence><feColorMatrix values=\"0 0 0 0 .5  0 0 0 0 .35  0 0 0 0 .3  0 0 0 .55 0\"></feColorMatrix></filter></defs><rect width=\"390\" height=\"844\" filter=\"url(#o31-n31)\"></rect></svg>\n    <div class=\"o31-pill31\" data-s=\"p\" style=\"position:absolute;left:44px;right:44px;top:118px;bottom:104px;border-radius:999px;background:#6A1F1F;box-shadow:0 30px 60px -30px rgba(0,0,0,.5)\"></div>\n    <div style=\"position:absolute;left:44px;right:44px;top:118px;bottom:104px;color:#F2CDBF;text-align:center\">\n      <div data-fit class=\"o31-up\" style=\"position:absolute;left:60px;right:60px;top:110px;font-family:Jost,sans-serif;font-weight:500;font-size:11px;line-height:2;letter-spacing:.32em;text-transform:uppercase\">{{d.pre}}</div>\n      <div data-fit class=\"o31-up\" style=\"position:absolute;left:-20px;right:-20px;top:186px;font-family:'Great Vibes',cursive;font-size:128px;line-height:1;color:#F7D9CD;transform:rotate(-6deg);animation-delay:.2s\">{{d.scr}}</div>\n      <div style=\"position:absolute;left:0;right:34px;top:340px;text-align:right\">\n        <div style=\"font-family:Jost,sans-serif;font-weight:500;font-size:10.5px;letter-spacing:.3em\">ORGANISÉ PAR</div>\n        <div data-fit style=\"margin-top:6px;font-family:Italiana,serif;font-size:27px;line-height:1.1;letter-spacing:.02em;text-transform:uppercase\">{{d.host}}</div></div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:440px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:19px;padding:0 44px;line-height:1.3\">{{d.nom}}</div>\n      <div data-fit style=\"position:absolute;left:0;right:0;top:500px;font-family:Jost,sans-serif;font-weight:500;font-size:11px;line-height:2;letter-spacing:.24em;text-transform:uppercase\">{{d.date}} · {{d.heure}}<br>{{d.lieu}}<br>{{d.ville}}</div>\n    </div>\n    <button type=\"button\" aria-label=\"Ouvrir l'invitation\" data-act=\"open\" style=\"position:absolute;inset:0;border:0;background:transparent;cursor:pointer\"></button>\n    <div class=\"o31-pulse\" style=\"position:absolute;left:0;right:0;bottom:44px;display:flex;align-items:center;justify-content:center;gap:10px;color:#F2CDBF;font-family:Jost,sans-serif;font-size:10.5px;letter-spacing:.16em;line-height:1.5;text-transform:uppercase;text-align:left;bottom:36px\"><svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V12m0-1a1.5 1.5 0 0 1 3 0v4.5A5.5 5.5 0 0 1 12.5 21h-1a5.5 5.5 0 0 1-4.4-2.2L4.4 15a1.5 1.5 0 0 1 2.3-1.9L9 15\"></path><path d=\"M6 4 4.5 2.5M10.5 2V.8M15 4l1.5-1.5\"></path></svg><span>Touchez pour ouvrir</span></div>\n  </div>",
   "sample": {
    "pre": "Vous êtes invité·e à un",
    "scr": "Gala",
    "host": "Fondation Akwaba",
    "nom": "La Nuit des Étoiles",
    "date": "Samedi 13 mars 2027",
    "heure": "20 h",
    "lieu": "Palais des Congrès",
    "ville": "Abidjan"
   },
   "sampleISO": "2027-03-13T20:00",
   "photo": "/media/c5618927e5ec771847898ec1347f605d.jpg"
  }
 }
};

export default model;

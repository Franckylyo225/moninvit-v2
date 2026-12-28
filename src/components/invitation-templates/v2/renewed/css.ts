/**
 * Styles communs des thèmes rénovés. « § » est remplacé par la classe du thème.
 * Le corps reprend les blocs k-* des thèmes V2 ; le haut de page (r-*) s'étire
 * de 320 à 480 px sans zoom : --u vaut un pixel de la maquette (390 px de large).
 */
export const RENEWED_CSS = `
§{display:block!important;background:var(--bg)}
§ .r-page{container-type:inline-size;position:relative;width:100%;max-width:480px;margin:0 auto;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--body);-webkit-font-smoothing:antialiased}
§ .r-page *{box-sizing:border-box}
§ .r-hero{--u:1px;position:relative;isolation:isolate;overflow:hidden;min-height:calc(var(--u)*780);display:flex;flex-direction:column;align-items:center;text-align:center}
@supports (width:1cqw){§ .r-hero{--u:calc(100cqw/390)}}
§ .r-art{position:absolute;left:0;top:0;width:100%;height:auto;display:block;pointer-events:none;overflow:hidden}
§ .r-ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
§ .r-cap{position:relative;z-index:1;margin:0;font-family:var(--body);font-weight:600;font-size:14px;line-height:1.4;letter-spacing:.12em;text-transform:uppercase;text-wrap:balance}
§ .r-cap.is-scr{font-family:var(--scr);font-weight:400;font-size:calc(var(--u)*34);line-height:1.1;letter-spacing:0;text-transform:none}
§ .r-names{margin:0;font-family:var(--disp);font-weight:var(--dw);font-size:calc(var(--u)*var(--fs));line-height:var(--nl,1);letter-spacing:var(--nt,-.01em);text-wrap:balance;overflow-wrap:break-word}
§ .r-names>span{display:block}
§ .r-names.is-inline{white-space:nowrap}
§ .r-names.is-inline>span{display:inline}
§ .r-amp{display:block;font-family:var(--ampf,var(--disp));font-weight:400;font-style:var(--amps,normal);font-size:.62em;line-height:1.15;letter-spacing:0;text-transform:none}
§ .r-names.is-inline .r-amp{display:inline;font-size:.8em}
§ .r-date{margin:0;font-family:var(--body);font-weight:600;font-size:17px;line-height:1.35;text-wrap:balance}
§ .r-date::first-letter{text-transform:uppercase}
§ .r-place{margin:4px 0 0;font-family:var(--body);font-weight:400;font-size:15.5px;line-height:1.4;text-wrap:balance}
§ .r-sub{margin:8px 0 0;font-family:var(--body);font-weight:500;font-size:17px;line-height:1.35}
§ .r-cta{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 28px;border-radius:var(--ctar,999px);background:var(--ctab,var(--acc));color:var(--ctai,var(--on));font-family:var(--body);font-weight:600;font-size:15.5px;line-height:1.2;text-decoration:none;white-space:nowrap}
§ .r-cta:hover{color:var(--ctai,var(--on));opacity:.93}
§ .r-cta:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
§ .r-pat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}

§ .k-body{position:relative;color:var(--tx);font-family:var(--body);font-size:16px;padding-bottom:1px}
§ .k-sec{padding:84px 24px 0;display:flex;flex-direction:column;align-items:center;text-align:center}
§ .r-mark{display:block;height:34px;margin-bottom:16px;color:var(--acc)}
§ .r-mark svg{display:block;height:100%;width:auto}
§ .k-eb{display:block;font-family:var(--body);font-weight:600;font-size:13px;line-height:1.35;letter-spacing:.12em;text-transform:uppercase;color:var(--eb)}
§ .k-h2{margin:12px 0 0;font-family:var(--disp);font-weight:var(--dw);font-size:var(--h2,38px);line-height:1.1;letter-spacing:-.005em;color:var(--ink);max-width:342px;text-wrap:balance;overflow-wrap:break-word}
§ .k-h3{margin:0;font-family:var(--disp);font-weight:var(--dw);font-size:26px;line-height:1.15;color:var(--ink)}
§ .k-p{margin:16px 0 0;font-size:16.5px;line-height:1.65;color:var(--tx);max-width:340px;text-wrap:pretty;white-space:pre-line}
§ .k-sig{margin-top:20px;font-family:var(--scr);font-size:var(--scrs,36px);line-height:1.2;color:var(--sig,var(--acc))}
§ .k-card{width:100%;margin-top:28px;background:var(--card);border:var(--cb,1px solid var(--line));border-radius:var(--R);text-align:left;overflow:hidden}
§ .k-pad{padding:24px 22px}
§ .k-btn,§ .k-btn2{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:56px;margin-top:20px;padding:8px 18px;border-radius:var(--Rb,999px);font-family:var(--body);font-weight:600;font-size:16px;text-align:center;text-decoration:none;cursor:pointer}
§ .k-btn{border:0;background:var(--acc);color:var(--on)}
§ .k-btn:hover{color:var(--on);opacity:.92}
§ .k-btn2{border:1.5px solid var(--line2);background:transparent;color:var(--ink)}
§ .k-btn2:hover{color:var(--ink);border-color:var(--ink)}
§ .k-btn3{flex:none;width:56px;height:56px;padding:0;background:transparent;border-radius:var(--Rb,999px);border:1.5px solid var(--line2);display:flex;align-items:center;justify-content:center;color:var(--ink);cursor:pointer}
§ .k-lnk{margin-top:14px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;text-decoration:underline;text-underline-offset:4px;cursor:pointer}
§ .k-fig{padding-top:64px}
§ .k-img{display:block;width:100%;height:300px;object-fit:cover;border-radius:var(--R);background:var(--alt);background-size:cover;background-position:center}

§ .k-band{position:relative;isolation:isolate;overflow:hidden;margin-top:84px;padding:72px 20px 70px;background:var(--band);color:var(--bink);display:flex;flex-direction:column;align-items:center;text-align:center}
§ .k-band .r-mark{color:var(--bmu)}
§ .k-band .k-eb{color:var(--bmu)}
§ .r-bandart{position:absolute;inset:0;z-index:-1;pointer-events:none}
§ .r-bandart svg{width:100%;height:100%;display:block}
§ .k-cdbox{width:100%;max-width:350px;margin-top:24px}
§ .k-cdd b{display:block;font-family:var(--digf,var(--disp));font-weight:var(--dw);font-size:132px;line-height:.95;letter-spacing:-.03em;color:var(--bink);font-variant-numeric:tabular-nums lining-nums}
§ .k-cdd .k-jj{font-size:76px}
§ .k-cdd span{display:block;margin-top:6px;font-size:16px;font-weight:600;color:var(--bmu)}
§ .k-cdr{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin-top:26px;padding-top:24px;border-top:1px solid var(--bline)}
§ .k-cdr>div{display:flex;flex-direction:column;align-items:center;gap:6px}
§ .k-cdr>div+div{border-left:1px solid var(--bline)}
§ .k-cdr b{font-family:var(--digf,var(--disp));font-weight:var(--dw);font-size:58px;line-height:1;color:var(--bink);font-variant-numeric:tabular-nums lining-nums}
§ .k-cdr span{font-size:14px;font-weight:600;color:var(--bmu)}
§ .k-cddate{margin-top:28px;font-family:var(--disp);font-weight:var(--dw);font-size:23px;line-height:1.3;color:var(--bink)}
§ .k-cddate::first-letter{text-transform:uppercase}

§ .k-tl{list-style:none;margin:28px 0 0;padding:8px 22px}
§ .k-ev{display:grid;grid-template-columns:auto 12px 1fr;gap:0 14px;align-items:start;padding:18px 0}
§ .k-ev+.k-ev{border-top:1px solid var(--line)}
§ .k-ev time{min-width:62px;font-family:var(--disp);font-weight:var(--dw);font-size:21px;line-height:1.25;color:var(--eb);white-space:nowrap}
§ .k-dot{width:10px;height:10px;margin-top:8px;background:var(--acc);transform:rotate(var(--dotr,45deg));border-radius:var(--dotb,1px)}
§ .k-ev b{display:block;font-weight:600;font-size:17px;line-height:1.3;color:var(--ink)}
§ .k-ev div span{display:block;margin-top:4px;font-size:15px;line-height:1.45;color:var(--mu)}
§ .k-day{list-style:none;padding:18px 0 2px;font-weight:700;font-size:15px;color:var(--eb)}
§ .k-day::first-letter{text-transform:uppercase}
§ .k-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:26px}
§ .k-chip{min-height:46px;padding:0 20px;border-radius:var(--Rb,999px);border:1.5px solid var(--line2);background:transparent;color:var(--ink);font-family:var(--body);font-weight:600;font-size:15px;cursor:pointer}
§ .k-story .k-img-s{height:220px;border-radius:0}
§ .k-story .k-p{margin-top:10px}
§ .r-vart{position:relative;height:92px;overflow:hidden;background:var(--band)}
§ .r-vart svg{position:absolute;inset:0;width:100%;height:100%;display:block}
§ .k-row{display:flex;gap:12px;align-items:flex-start;padding:4px 0 8px;font-size:16.5px;line-height:1.45;color:var(--tx)}
§ .k-row svg{flex:none;margin-top:2px;color:var(--acc)}
§ .k-btns{display:flex;gap:10px;margin-top:10px}
§ .k-btns .k-btn{margin-top:0}
§ .k-gift{display:flex;flex-direction:column;align-items:center;text-align:center;padding:30px 24px 28px}
§ .k-gift .k-p{margin-top:6px}

§ .r-spk{list-style:none;margin-bottom:0;padding:6px 20px}
§ .r-spk li{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding:16px 0}
§ .r-spk li+li{border-top:1px solid var(--line)}
§ .r-av{display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:var(--acc);color:var(--on);font-weight:600;font-size:15px}
§ .r-spk b{display:block;font-weight:600;font-size:17px;line-height:1.3;color:var(--ink)}
§ .r-spk em{display:block;margin-top:2px;font-style:normal;font-size:14.5px;line-height:1.4;color:var(--mu)}
§ .r-spk i{font-style:normal;font-weight:600;font-size:14.5px;color:var(--eb);white-space:nowrap}
§ .r-avs{display:grid;gap:12px;width:100%;margin-top:28px}
§ .r-avs .k-card{margin:0;display:grid;gap:6px}
§ .r-avs b{font-family:var(--disp);font-weight:var(--dw);font-size:30px;line-height:1.1;color:var(--ink)}
§ .r-avs span{font-size:16px;line-height:1.45;color:var(--tx)}
§ .r-parts{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;margin-top:28px}
§ .r-parts span{display:flex;align-items:center;justify-content:center;min-height:84px;padding:12px;border:1px solid var(--line);border-radius:var(--R);background:var(--card);font-weight:600;font-size:16px;line-height:1.25;color:var(--ink);text-align:center;overflow-wrap:anywhere}
§ .r-parts img{max-width:100%;max-height:56px;object-fit:contain}

§ .k-rsvp{position:relative;width:100%;padding:46px 24px 32px;border-radius:calc(var(--R) + 6px);background:var(--rsb,var(--acc));color:var(--rsi,var(--on));display:flex;flex-direction:column;align-items:center;text-align:center;--acc:var(--rsb,var(--accv));--on:var(--rsi,var(--onv))}
§ .k-rsvp .r-mark,§ .k-rsvp .k-eb,§ .k-rsvp .k-h2,§ .k-rsvp .k-p{color:var(--rsi,var(--onv))}
§ .k-rsvp .k-btn{margin-top:26px;background:var(--rsi,var(--onv));color:var(--rsb,var(--accv))}
§ .k-rsvp .k-btn2{margin-top:12px;border-color:var(--rsi,var(--onv));color:var(--rsi,var(--onv))}
§ .k-ok{width:64px;height:64px;border-radius:50%;background:var(--rsi,var(--onv));color:var(--rsb,var(--accv));display:flex;align-items:center;justify-content:center}
§ .k-rsvp.is-arche{border-radius:999px 999px var(--R) var(--R);padding-top:104px}
§ .k-rsvp.is-billet{border-radius:14px;-webkit-mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat}
§ .k-rsvp.is-net{border-radius:0}
§ .k-book .k-btn{margin-top:16px}
§ .k-foot{padding:96px 24px 72px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
§ .k-foot .r-mark{height:46px;margin:0}
§ .k-fbig{font-family:var(--scr);font-size:var(--fbs,46px);line-height:1.15;color:var(--ink);overflow-wrap:anywhere}

@keyframes r-sway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
@keyframes r-twk{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes r-drift{0%,100%{transform:translateX(-6px)}50%{transform:translateX(6px)}}
§ .r-sway{animation:r-sway 8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
§ .r-hang{animation:r-sway 9s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
§ .r-twk{animation:r-twk 3.6s ease-in-out infinite}
§ .r-drift{animation:r-drift 12s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){§ .r-sway,§ .r-hang,§ .r-twk,§ .r-drift{animation:none}}
:root.light-device § .r-sway,:root.light-device § .r-hang,:root.light-device § .r-twk,:root.light-device § .r-drift{animation:none}
`;

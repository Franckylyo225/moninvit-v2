import { useEffect, useRef, useState } from "react";
import { NAMES_COPY } from "@/components/onboarding/steps/names-step";
import type { CreationDraft } from "@/lib/creation-draft";

const CSS = `
.mi-rv{position:fixed;inset:0;z-index:70;overflow:hidden;cursor:pointer;border:0;padding:0;background:transparent;width:100%;color:#16110F}
.mi-rv-half{position:absolute;left:0;right:0;height:50.2%;background:#F6F3EF;transition:transform 1.05s cubic-bezier(.76,0,.18,1)}
.mi-rv-top{top:0;box-shadow:0 1px 0 rgba(22,17,15,.05)}
.mi-rv-bot{bottom:0}
.mi-rv-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;transition:opacity .4s ease}
.mi-rv-k,.mi-rv-d{overflow:hidden;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#6B625D}
.mi-rv-n{margin:18px 0 20px;font-weight:700;line-height:1.06;letter-spacing:-.01em;max-width:12ch;overflow-wrap:anywhere}
.mi-rv-n>span{display:block;overflow:hidden;padding-bottom:.12em}
.mi-rv-up{display:block;transform:translateY(112%);animation:mi-rv-up .9s cubic-bezier(.2,.8,.2,1) forwards}
.mi-rv-l{height:1px;width:min(220px,50vw);background:#16110F;transform:scaleX(0);animation:mi-rv-l 1.1s .55s cubic-bezier(.65,0,.2,1) forwards;margin-bottom:18px}
.mi-rv.go .mi-rv-in{opacity:0}
.mi-rv.go .mi-rv-top{transform:translateY(-101%)}
.mi-rv.go .mi-rv-bot{transform:translateY(101%)}
.mi-rv.slow .mi-rv-half{transition-duration:1.5s}
@keyframes mi-rv-up{to{transform:none}}
@keyframes mi-rv-l{to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){
.mi-rv-up,.mi-rv-l{animation:none;transform:none}
.mi-rv-half{transition:opacity .3s ease}
.mi-rv.go .mi-rv-top,.mi-rv.go .mi-rv-bot{transform:none;opacity:0}}
`;

/**
 * La révélation : les noms se posent sur un carton fermé, puis le carton
 * s'ouvre sur l'invitation. Une seule fois par invitation, et un toucher la
 * passe. Le carton attend que la page soit prête, jamais plus de 6 secondes.
 */
export function Reveal({
  draft,
  ready,
  onDone,
}: {
  draft: CreationDraft;
  ready: boolean;
  onDone: () => void;
}) {
  const [rested, setRested] = useState(false);
  const [open, setOpen] = useState(false);
  const slow = draft.family === "hommage";
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = window.setTimeout(() => setRested(true), calm ? 700 : slow ? 2500 : 2000);
    const b = window.setTimeout(() => setOpen(true), 6000);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [slow]);
  useEffect(() => {
    if (rested && ready) setOpen(true);
  }, [rested, ready]);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => done.current(), slow ? 1500 : 1050);
    return () => window.clearTimeout(t);
  }, [open, slow]);

  const family = draft.family ?? "mariage";
  const first = draft.first.trim();
  const second = draft.second.trim();
  const date = draft.date
    ? new Date(`${draft.date}T12:00:00`).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;
  const longest = Math.max(...`${first} ${second}`.split(/\s+/).map((w) => w.length));
  const size = longest > 13 ? "clamp(34px,8vw,64px)" : "clamp(46px,12vw,88px)";

  return (
    <button
      type="button"
      className={`mi-rv font-site${open ? " go" : ""}${slow ? " slow" : ""}`}
      onClick={() => setOpen(true)}
      aria-label="Votre invitation se prépare. Toucher pour l'ouvrir."
    >
      <style>{CSS}</style>
      <span className="mi-rv-half mi-rv-top" />
      <span className="mi-rv-half mi-rv-bot" />
      <span className="mi-rv-in" aria-hidden="true">
        <span className="mi-rv-k">
          <span className="mi-rv-up">{NAMES_COPY[family].kicker}</span>
        </span>
        <span className="mi-rv-n font-titre" style={{ fontSize: size }}>
          <span>
            <span className="mi-rv-up" style={{ animationDelay: ".12s" }}>
              {first}
            </span>
          </span>
          {second && family === "mariage" ? (
            <span>
              <span className="mi-rv-up" style={{ animationDelay: ".24s" }}>
                <span style={{ color: "#C6A15B", fontWeight: 400 }}>&amp;</span> {second}
              </span>
            </span>
          ) : null}
        </span>
        <span className="mi-rv-l" />
        {date || (second && family !== "mariage") ? (
          <span className="mi-rv-d">
            <span className="mi-rv-up" style={{ animationDelay: ".75s" }}>
              {date ?? second}
            </span>
          </span>
        ) : null}
      </span>
    </button>
  );
}

import { useMemo } from "react";
import { Check } from "lucide-react";

export type PasswordCheck = {
  length: boolean;
  upper: boolean;
  lower: boolean;
  digit: boolean;
  valid: boolean;
};

export function validatePassword(pw: string): PasswordCheck {
  const length = pw.length >= 8;
  const upper = /[A-Z]/.test(pw);
  const lower = /[a-z]/.test(pw);
  const digit = /\d/.test(pw);
  return { length, upper, lower, digit, valid: length && upper && lower && digit };
}

export function PasswordChecklist({ password }: { password: string }) {
  const c = useMemo(() => validatePassword(password), [password]);
  const items: Array<{ ok: boolean; label: string }> = [
    { ok: c.length, label: "8 caractères" },
    { ok: c.upper, label: "Une majuscule" },
    { ok: c.lower, label: "Une minuscule" },
    { ok: c.digit, label: "Un chiffre" },
  ];
  return (
    <ul aria-label="Critères du mot de passe" className="grid grid-cols-2 gap-2">
      {items.map((it) => (
        <li
          key={it.label}
          className={`flex h-10 items-center gap-2 rounded-pilule px-3 text-[13px] font-semibold transition ${
            it.ok ? "bg-[#E6F6EC] text-[#1F6B43]" : "bg-white text-v3-muted"
          }`}
        >
          <span
            aria-hidden="true"
            className={`grid size-[18px] shrink-0 place-items-center rounded-pilule transition ${
              it.ok ? "bg-[#1F8A55] text-white" : "border-[1.5px] border-v3-border-soft"
            }`}
          >
            {it.ok && <Check size={12} strokeWidth={3} />}
          </span>
          {it.label}
          <span className="sr-only">{it.ok ? " : respecté" : " : à compléter"}</span>
        </li>
      ))}
    </ul>
  );
}

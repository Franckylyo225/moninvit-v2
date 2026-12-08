import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/site/SiteChrome";

export const inputClass =
  "h-[50px] w-full rounded-champ border-[1.5px] border-encre-200 bg-white px-3.5 font-ui text-[16px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-[3px] focus:ring-framboise-500/15";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-bold text-encre-700">{label}</label>
      {children}
    </div>
  );
}

export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-greige font-ui text-encre-900" style={{ maxWidth: 480, margin: "0 auto" }}>
      <header className="flex h-14 items-center px-4">
        <Link to="/">
          <Logo variant="framboise" />
        </Link>
      </header>

      <div className="flex flex-1 flex-col px-4 pb-7">
        <div className="mt-7">
          {eyebrow && (
            <p className="font-marque text-[11px] font-bold uppercase tracking-[0.08em] text-encre-500">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-2 font-titre text-[28px] font-semibold leading-[1.2] [&_em]:not-italic">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-[15px] leading-relaxed text-encre-500">{subtitle}</p>
          )}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

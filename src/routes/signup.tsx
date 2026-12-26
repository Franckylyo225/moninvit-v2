import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthFrame } from "@/components/auth/auth-layout";
import { Logo } from "@/components/site/SiteChrome";
import { SignupForm } from "@/components/auth/signup-form";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Inscription — MonInvit" },
      {
        name: "description",
        content:
          "Créez votre compte MonInvit. Votre page d'invitation prête en 10 minutes, payée à la publication.",
      },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  return (
    <AuthFrame variant="signup">
      <div
        className="v3-app flex min-h-dvh flex-col bg-v3-bg font-site text-v3-ink lg:min-h-0 lg:w-full lg:py-10"
        style={{ maxWidth: 480, margin: "0 auto" }}
      >
        <header className="flex h-14 items-center px-5">
          <Link to="/">
            <Logo variant="framboise" />
          </Link>
        </header>

        <div className="flex flex-1 flex-col px-5 pb-7">
          <div className="mt-7">
            <h1 className="text-[28px] font-bold leading-[1.2] tracking-tight">
              Créez votre compte
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-v3-muted">
              Créez votre page, payez à la publication. À partir de 4 500 F, sans abonnement.
            </p>
          </div>

          <div className="mt-6">
            <SignupForm />
          </div>

          <div className="mt-auto pt-10 text-center text-[14px] text-v3-muted">
            Déjà un compte ?{" "}
            <Link to="/login" className="font-bold text-v3-ink underline underline-offset-[3px]">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </AuthFrame>
  );
}

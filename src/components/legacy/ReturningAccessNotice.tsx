import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Notice } from "@/components/app/account-ui";
import { accessSettled } from "@/lib/returning-access";

/**
 * Écrans de connexion : les comptes de la première version ont été repris sans
 * mot de passe. Affiché jusqu'à ce qu'une connexion par mot de passe ou Google
 * ait abouti sur cet appareil.
 */
export function ReturningAccessNotice({ onForgotPage = false }: { onForgotPage?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(!accessSettled()), []);
  if (!show) return null;
  return (
    <Notice title="Vous aviez déjà un compte MonInvit ?">
      {onForgotPage ? (
        "Votre compte et vos événements sont bien là. Indiquez votre adresse habituelle pour choisir un nouveau mot de passe."
      ) : (
        <>
          MonInvit a changé de version : choisissez un nouveau mot de passe, ou continuez avec
          Google si c'est la même adresse. Vos événements vous attendent.
          <Link
            to="/forgot-password"
            className="mt-1 flex min-h-11 items-center self-start font-bold text-v3-ink underline underline-offset-[3px]"
          >
            Choisir un nouveau mot de passe
          </Link>
        </>
      )}
    </Notice>
  );
}

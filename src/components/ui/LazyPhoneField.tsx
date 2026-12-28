import { Suspense, lazy, type ComponentProps } from "react";

const PhoneField = lazy(() => import("./PhoneField").then((m) => ({ default: m.PhoneField })));

/**
 * Le champ téléphone des pages publiques, téléchargé à part : la liste des
 * formats de tous les pays pèse plus que le reste du formulaire, et l'invité
 * n'en a besoin qu'en bas de page.
 */
export function LazyPhoneField(props: ComponentProps<typeof PhoneField>) {
  return (
    <Suspense
      fallback={
        <div className={props.className}>
          <div className="PhoneInput" aria-hidden="true">
            <input className="PhoneInputInput" placeholder={props.placeholder} disabled />
          </div>
        </div>
      }
    >
      <PhoneField {...props} />
    </Suspense>
  );
}

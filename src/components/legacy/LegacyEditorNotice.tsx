import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Notice } from "@/components/app/account-ui";
import { legacyChoiceQuery } from "@/lib/legacy-queries";

/** Dans « Ma page » : l'aperçu montre le nouveau design, pas encore ce que voient les invités. */
export function LegacyEditorNotice({ eventId }: { eventId: string }) {
  const { data } = useQuery(legacyChoiceQuery(eventId));
  if (data?.design !== "v1") return null;
  return (
    <div className="mb-4 px-2 lg:mx-auto lg:mt-6 lg:max-w-xl lg:px-0">
      <Notice title="Vos invités voient encore votre page d'origine">
        L'aperçu ci-dessous montre le nouveau design. Les textes et les photos changent sur les deux
        versions ; le thème, les couleurs et les effets, seulement sur la nouvelle.
        <Link
          to="/app/e/$id/design"
          params={{ id: eventId }}
          className="mt-1 flex min-h-11 w-fit items-center font-bold text-v3-ink underline underline-offset-[3px]"
        >
          Comparer les deux versions
        </Link>
      </Notice>
    </div>
  );
}

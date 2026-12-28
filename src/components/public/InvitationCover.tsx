import type { ResolvedTheme } from "@/lib/wedding-theme";

/**
 * Ce que l'invité voit dès l'arrivée de la page, avant que le code de
 * l'ouverture soit téléchargé : les noms, sur le fond du thème. Écrit par le
 * serveur, donc visible tout de suite, même sur un téléphone lent.
 */
export function InvitationCover({
  names,
  theme,
  seenKey,
}: {
  names: string[];
  theme: ResolvedTheme;
  /** Clé de session posée après la première ouverture (voir e.$slug). */
  seenKey?: string;
}) {
  return (
    <div
      className="invitation-cover fixed inset-0 z-[9998] flex flex-col items-center justify-center px-8 text-center"
      style={{ background: theme.bg, color: theme.textPrimary }}
      role="status"
      aria-label="L'invitation s'ouvre"
    >
      <p
        className="max-w-full text-[34px] leading-[1.2] break-words"
        style={{ fontFamily: theme.fontHeading }}
      >
        {names.map((name, i) => (
          <span key={i} className="block">
            {i > 0 ? (
              <span className="block text-[24px]" style={{ color: theme.accent }}>
                &amp;
              </span>
            ) : null}
            {name}
          </span>
        ))}
      </p>
      <span
        aria-hidden="true"
        className="invitation-cover-bar mt-7 block h-[2px] w-16 overflow-hidden rounded-full"
        style={{ background: `${theme.accent}33` }}
      >
        <span className="block h-full w-1/2 rounded-full" style={{ background: theme.accent }} />
      </span>
      {seenKey ? (
        // Déjà ouverte dans cet onglet : la page se montre sans attendre le code.
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem(${JSON.stringify(seenKey)})!==null)document.documentElement.classList.add("invitation-seen")}catch(e){}`,
          }}
        />
      ) : null}
    </div>
  );
}

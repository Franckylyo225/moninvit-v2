/**
 * Accueil, « Comment ça marche » : un extrait de vrai écran en haut de chaque
 * carte, sans coque de téléphone (les téléphones sont dans « La solution »).
 * `from` : la ligne de la capture (en pixels, capture de 390 de large) où
 * commence l'extrait.
 */
export function HowShot({ src, alt, from = 0 }: { src: string; alt: string; from?: number }) {
  return (
    <div className="s3hs">
      <div className="s3hs-screen">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={585}
          height={1166}
          style={{ marginTop: `${(-from / 390) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Le message d'invitation tel qu'il part sur WhatsApp (modèle par défaut du mariage). */
export function HowWhatsApp() {
  return (
    <div className="s3hs" aria-label="Le message d'invitation envoyé sur WhatsApp" role="img">
      <div className="s3hs-screen s3hs-wa" aria-hidden="true">
        <div className="s3hs-wa-head">
          <span className="s3hs-wa-av">AK</span>
          <span className="s3hs-wa-name">
            <b>Awa Koné</b>
            <span>en ligne</span>
          </span>
        </div>
        <div className="s3hs-wa-chat">
          <div className="s3hs-wa-out">
            {
              "Bonjour Awa, Aïcha & Loïc ont la joie de vous inviter à leur mariage, le 14 février 2027. Merci de confirmer votre présence ici : "
            }
            <span className="s3hs-wa-link">moninvit.com/e/aicha-et-loic</span>
            <span className="s3hs-wa-time">
              9:41
              <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
                <path
                  d="M1 5.5l2.6 2.6L9.5 1.5M6.5 8.1l.6.6L14.5 1.5"
                  stroke="#34B7F1"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <div className="s3hs-wa-in">
            {"Merci, c'est confirmé pour nous deux."}
            <span className="s3hs-wa-time">9:44</span>
          </div>
        </div>
      </div>
    </div>
  );
}

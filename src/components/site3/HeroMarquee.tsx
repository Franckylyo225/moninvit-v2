const MOMENTS = [
  "La dot",
  "Le mariage civil",
  "La bénédiction",
  "La réception",
  "Les 30 ans de Kady",
  "Le baptême de Noah",
  "Le gala de la Fondation",
  "Le séminaire",
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <div className="s3mq-row" aria-hidden={hidden || undefined}>
      {MOMENTS.map((m) => (
        <span key={m} className="s3mq-item">
          <span>{m}</span>
          <span className="s3mq-star" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Bande sous le hero : les moments défilent en continu, dans la police du
 * titre. La liste est rendue deux fois pour que la boucle soit sans couture.
 */
export function HeroMarquee() {
  return (
    <div className="s3mq">
      <div className="s3mq-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}

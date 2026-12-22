import type { ReactNode } from "react";
import { Card, PageHead, Soon } from "./ui";

/** Page du back-office dont le contenu arrive dans une prochaine étape. */
export function ComingPage({
  eyebrow,
  title,
  children,
  planned,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  planned?: string[];
}) {
  return (
    <>
      <PageHead eyebrow={eyebrow} title={title}>
        <Soon>En préparation</Soon>
      </PageHead>
      <Card>
        <p className="mut" style={{ margin: 0, maxWidth: 680, lineHeight: 1.6 }}>
          {children}
        </p>
        {planned?.length ? (
          <>
            <div className="eb" style={{ margin: "20px 0 10px" }}>
              Ce que contiendra la page
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 8, fontSize: 14 }}>
              {planned.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </>
        ) : null}
      </Card>
    </>
  );
}

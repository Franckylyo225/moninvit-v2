import { useState } from "react";
import { X, Upload, FileSpreadsheet } from "lucide-react";
import { createGuestsBatch } from "@/lib/event.functions";
import type { EditorCeremony } from "@/lib/event.functions";

interface Props {
  eventId: string;
  ceremonies: EditorCeremony[];
  onClose: () => void;
  onImported: () => void;
}

interface ParsedRow {
  name: string;
  phone: string;
  email: string;
}

function parseCSV(text: string): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const rows: ParsedRow[] = [];
  const sep = lines[0].includes(";") ? ";" : ",";
  const hasHeader = /nom|name|prénom/i.test(lines[0]);
  const start = hasHeader ? 1 : 0;

  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));
    const name = cols[0] || "";
    if (!name) continue;
    rows.push({
      name,
      phone: cols[1] || "",
      email: cols[2] || "",
    });
  }
  return rows;
}

export function GuestImportSheet({ eventId, ceremonies, onClose, onImported }: Props) {
  const [mode, setMode] = useState<"paste" | "preview">("paste");
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedRow[]>([]);
  const [selectedCeremonies, setSelectedCeremonies] = useState<string[]>(
    ceremonies.map((c) => c.id),
  );
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const handleParse = () => {
    const rows = parseCSV(text);
    setParsed(rows);
    if (rows.length > 0) setMode("preview");
  };

  const toggleCeremony = (id: string) => {
    setSelectedCeremonies((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleImport = async () => {
    if (parsed.length === 0) return;
    setImporting(true);

    const res = await createGuestsBatch({
      data: {
        eventId,
        rows: parsed.map((r) => ({
          name: r.name,
          phone: r.phone || undefined,
          email: r.email || undefined,
          ceremonyIds: selectedCeremonies,
        })),
      },
    });

    setResult(res.count);
    setImporting(false);
    setTimeout(onImported, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="w-full max-w-xl animate-[slideUp_0.25s_ease-out] rounded-t-feuille bg-white pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-encre-100 px-4 py-3">
          <h2 className="font-titre text-[18px] font-semibold">
            {mode === "paste" ? "Importer des invités" : `${parsed.length} invité${parsed.length > 1 ? "s" : ""} trouvé${parsed.length > 1 ? "s" : ""}`}
          </h2>
          <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full text-encre-500 hover:bg-encre-50">
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-4 py-4">
          {mode === "paste" && (
            <div className="flex flex-col gap-4">
              <div className="rounded-carte bg-encre-50 px-4 py-3">
                <p className="flex items-center gap-2 text-[13px] font-bold text-encre-700">
                  <FileSpreadsheet className="size-4" />
                  Format attendu
                </p>
                <p className="mt-1 text-[12px] text-encre-500">
                  Collez vos données avec une ligne par invité : <strong>Nom, Téléphone, Email</strong> (séparés par virgule ou point-virgule). La première ligne peut être un en-tête.
                </p>
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={"Nom;Téléphone;Email\nJean Kouamé;+225 0712345678;jean@email.com\nMarie Bamba;;marie@email.com"}
                rows={8}
                className="w-full rounded-champ border border-encre-200 bg-white px-3 py-2.5 font-mono text-[13px] text-encre-900 outline-none transition placeholder:text-encre-400 focus:border-encre-900 focus:ring-2 focus:ring-framboise-500/15"
              />
            </div>
          )}

          {mode === "preview" && (
            <div className="flex flex-col gap-4">
              {result !== null && (
                <div className="rounded-carte bg-green-50 px-4 py-3 text-center text-[14px] font-bold text-green-700">
                  ✓ {result} invité{result > 1 ? "s" : ""} importé{result > 1 ? "s" : ""}
                </div>
              )}

              {/* Ceremony assignment */}
              {ceremonies.length > 0 && (
                <div>
                  <p className="text-[13px] font-bold text-encre-700">Inviter à :</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ceremonies.map((c) => {
                      const checked = selectedCeremonies.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCeremony(c.id)}
                          className={`rounded-pilule border px-3 py-1.5 text-[12px] font-bold transition ${
                            checked
                              ? "border-framboise-500 bg-framboise-500/10 text-framboise-600"
                              : "border-encre-200 text-encre-500"
                          }`}
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Preview list */}
              <div className="flex flex-col gap-1 rounded-carte border border-encre-100 bg-white">
                {parsed.slice(0, 20).map((r, i) => (
                  <div key={i} className="flex items-center gap-3 border-b border-encre-50 px-3 py-2 last:border-0">
                    <div className="grid size-7 shrink-0 place-items-center rounded-full bg-encre-100 text-[10px] font-bold text-encre-500">
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold">{r.name}</p>
                      <p className="truncate text-[11px] text-encre-500">
                        {[r.phone, r.email].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                  </div>
                ))}
                {parsed.length > 20 && (
                  <p className="px-3 py-2 text-center text-[12px] text-encre-500">
                    … et {parsed.length - 20} de plus
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-encre-100 px-4 py-3">
          {mode === "preview" && (
            <button
              type="button"
              onClick={() => setMode("paste")}
              className="text-[13px] font-bold text-encre-500"
            >
              ← Modifier
            </button>
          )}
          <div className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            className="rounded-bouton border border-encre-200 px-4 py-2.5 text-[14px] font-bold text-encre-700"
          >
            Annuler
          </button>
          {mode === "paste" ? (
            <button
              type="button"
              onClick={handleParse}
              disabled={!text.trim()}
              className="flex items-center gap-2 rounded-bouton bg-framboise-500 px-5 py-2.5 text-[14px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-50"
            >
              Aperçu
            </button>
          ) : (
            <button
              type="button"
              onClick={handleImport}
              disabled={importing || result !== null}
              className="flex items-center gap-2 rounded-bouton bg-framboise-500 px-5 py-2.5 text-[14px] font-extrabold text-white transition hover:bg-framboise-600 disabled:opacity-50"
            >
              <Upload className="size-4" />
              {importing ? "Import..." : `Importer ${parsed.length}`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

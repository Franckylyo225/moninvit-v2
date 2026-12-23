import { useRef, useState } from "react";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { CheckCard, v3Primary, v3Secondary, v3Textarea } from "@/components/app/v3-form";
import { createGuestsBatch } from "@/lib/event.functions";
import type { EditorCeremony } from "@/lib/event.functions";
import { cn } from "@/lib/utils";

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

const MAX_ROWS = 2000;

/** Une ligne par invité : nom, téléphone, e-mail (virgule, point-virgule ou tabulation). */
function parseList(text: string): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const first = lines[0];
  const sep = first.includes("\t") ? "\t" : first.includes(";") ? ";" : ",";
  const hasHeader = /\b(nom|name|prénom|prenom)\b/i.test(first);

  const rows: ParsedRow[] = [];
  for (const line of lines.slice(hasHeader ? 1 : 0)) {
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));
    const name = (cols[0] || "").slice(0, 160);
    if (!name) continue;
    rows.push({ name, phone: (cols[1] || "").slice(0, 40), email: (cols[2] || "").slice(0, 200) });
  }
  return rows;
}

export function GuestImportSheet({ eventId, ceremonies, onClose, onImported }: Props) {
  const [text, setText] = useState("");
  const [selected, setSelected] = useState<string[]>(ceremonies.map((c) => c.id));
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const rows = parseList(text);
  const tooMany = rows.length > MAX_ROWS;
  const canImport = rows.length > 0 && !tooMany && !importing;

  const readFile = async (file: File) => {
    if (file.size > 2_000_000) {
      toast.error("Fichier trop lourd : 2 Mo au maximum.");
      return;
    }
    setText(await file.text());
  };

  const run = async () => {
    if (!canImport) return;
    setImporting(true);
    try {
      const res = await createGuestsBatch({
        data: {
          eventId,
          rows: rows.map((r) => ({
            name: r.name,
            phone: r.phone || undefined,
            email: r.email || undefined,
            ceremonyIds: selected,
          })),
        },
      });
      toast.success(
        `${res.count} invité${res.count > 1 ? "s" : ""} ajouté${res.count > 1 ? "s" : ""}`,
      );
      onImported();
    } catch (e) {
      console.error("[guests] import", e);
      toast.error("L'import n'a pas abouti. Vérifiez la liste puis réessayez.");
      setImporting(false);
    }
  };

  return (
    <BottomSheet
      open
      onOpenChange={(o) => !o && !importing && onClose()}
      title="Importer une liste"
      hideAction
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className={cn(v3Secondary, "flex-1")}
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => void run()}
            disabled={!canImport}
            className={cn(v3Primary, "flex-[1.4]")}
          >
            {importing
              ? "Import en cours…"
              : rows.length > 0
                ? `Importer ${rows.length} invité${rows.length > 1 ? "s" : ""}`
                : "Importer"}
          </button>
        </>
      }
    >
      <div className="space-y-4 pb-2">
        <p className="text-[13.5px] leading-snug font-medium text-v3-muted">
          Une ligne par invité : <b className="text-v3-ink">nom, téléphone, e-mail</b>. Séparez par
          une virgule ou un point-virgule. Une ligne d'en-tête est reconnue. Depuis Excel ou Google
          Sheets, copiez les trois colonnes et collez-les ici.
        </p>

        <textarea
          aria-label="Liste des invités"
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            "Awa Koné; +225 07 00 00 00 01\nSerge Bamba; +225 05 00 00 00 02; serge@exemple.com"
          }
          className={cn(v3Textarea, "font-mono text-[14px]")}
        />

        <input
          ref={fileRef}
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void readFile(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-pilule border-[1.5px] border-dashed border-v3-hover bg-white text-[14px] font-bold transition active:scale-[0.99]"
        >
          <FileText size={18} strokeWidth={1.8} />
          Choisir un fichier CSV
        </button>

        {rows.length > 0 && (
          <div>
            <p className="mb-2 text-[13px] font-bold">
              {rows.length} invité{rows.length > 1 ? "s" : ""} reconnu{rows.length > 1 ? "s" : ""}
              {tooMany && (
                <span className="text-[#B3261E]"> · {MAX_ROWS} au maximum par import</span>
              )}
            </p>
            <ul className="max-h-[188px] overflow-y-auto rounded-[18px] border border-v3-border bg-white">
              {rows.slice(0, 50).map((r, i) => (
                <li
                  key={i}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2",
                    i > 0 && "border-t border-v3-border",
                  )}
                >
                  <b className="min-w-0 flex-1 truncate text-[14px]">{r.name}</b>
                  <span className="shrink-0 text-[12.5px] font-semibold text-v3-muted">
                    {r.phone || r.email || "sans contact"}
                  </span>
                </li>
              ))}
              {rows.length > 50 && (
                <li className="border-t border-v3-border px-4 py-2 text-[12.5px] font-semibold text-v3-muted">
                  et {rows.length - 50} autre{rows.length - 50 > 1 ? "s" : ""}
                </li>
              )}
            </ul>
          </div>
        )}

        {ceremonies.length > 1 && (
          <div>
            <p className="mb-2 text-[13px] font-bold">Invités à</p>
            <div className="space-y-2">
              {ceremonies.map((c) => (
                <CheckCard
                  key={c.id}
                  checked={selected.includes(c.id)}
                  onChange={() =>
                    setSelected((s) =>
                      s.includes(c.id) ? s.filter((x) => x !== c.id) : [...s, c.id],
                    )
                  }
                  title={c.name}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}

import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";

interface Field {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}

interface ThemeBlockSheetProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  intro?: string;
  enabled: boolean;
  onEnabledChange: (v: boolean) => void;
  titleField: Field;
  bodyField: Field;
  referenceField: Field;
  extraControls?: React.ReactNode;
}

export function ThemeBlockSheet({
  open,
  onOpenChange,
  title,
  intro,
  enabled,
  onEnabledChange,
  titleField,
  bodyField,
  referenceField,
  extraControls,
}: ThemeBlockSheetProps) {
  const [titleDraft, setTitleDraft] = useState(titleField.value);
  const [bodyDraft, setBodyDraft] = useState(bodyField.value);
  const [refDraft, setRefDraft] = useState(referenceField.value);

  useEffect(() => {
    if (open) {
      setTitleDraft(titleField.value);
      setBodyDraft(bodyField.value);
      setRefDraft(referenceField.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={title}>
      <div className="space-y-5">
        {intro && <p className="text-[12px] opacity-70">{intro}</p>}

        <label className="flex items-center justify-between gap-3 rounded-[16px] border border-v3-border-soft bg-white px-4 py-3">
          <div>
            <p className="text-sm font-medium">Afficher ce bloc</p>
            <p className="text-[11px] opacity-60">Vos invités verront ce bloc sur votre page.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onEnabledChange(!enabled)}
            className="-my-[7px] grid h-11 w-[54px] shrink-0 place-items-center disabled:opacity-40"
          >
            <span
              className={
                "relative block h-[30px] w-[50px] rounded-pilule transition-colors duration-200 " +
                (enabled ? "bg-v3-ink" : "bg-[#E0D8D2]")
              }
            >
              <span
                className={
                  "absolute top-[3px] left-[3px] size-6 rounded-pilule bg-white shadow-[0_2px_6px_rgba(22,17,15,.18)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] " +
                  (enabled ? "translate-x-5" : "")
                }
              />
            </span>
          </button>
        </label>

        <div
          className={
            "space-y-4 transition-opacity " + (!enabled ? "pointer-events-none opacity-40" : "")
          }
        >
          <div>
            <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
              {titleField.label}
            </label>
            <input
              type="text"
              value={titleDraft}
              placeholder={titleField.placeholder}
              onChange={(e) => {
                setTitleDraft(e.target.value);
                titleField.onChange(e.target.value);
              }}
              className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
            />
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
              {bodyField.label}
            </label>
            <textarea
              value={bodyDraft}
              rows={5}
              placeholder={bodyField.placeholder}
              onChange={(e) => {
                setBodyDraft(e.target.value);
                bodyField.onChange(e.target.value);
              }}
              className="w-full resize-none rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
            />
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-bold text-[#4A423E]">
              {referenceField.label}
            </label>
            <input
              type="text"
              value={refDraft}
              placeholder={referenceField.placeholder}
              onChange={(e) => {
                setRefDraft(e.target.value);
                referenceField.onChange(e.target.value);
              }}
              className="w-full rounded-[18px] border-[1.5px] border-v3-border-soft bg-white px-4 py-3 text-[16px] outline-none focus:border-v3-ink"
            />
          </div>

          {extraControls}
        </div>
      </div>
    </BottomSheet>
  );
}

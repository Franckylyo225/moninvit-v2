import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { ShowRow } from "@/components/editor/v3/ui";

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
        {intro && <p className="text-[13px] leading-snug font-semibold text-v3-muted">{intro}</p>}

        <ShowRow checked={enabled} onChange={onEnabledChange} />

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

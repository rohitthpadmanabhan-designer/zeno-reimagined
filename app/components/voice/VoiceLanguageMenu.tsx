import { useState } from "react";
import { CaretDownIcon, TranslateIcon } from "@phosphor-icons/react";
import { labelForLang } from "@/app/utils/speechLang";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import ShortlistLanguagePicker from "./ShortlistLanguagePicker";

/**
 * Language override shown in the listening footer. The trigger opens a
 * searchable shortlist picker (Coss Popover) anchored upward, since the
 * prompt box sits low on screen.
 */
export default function VoiceLanguageMenu({
  value,
  onChange,
}: {
  value: string;
  onChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            aria-label="Change dictation language"
            variant="ghost"
            className="h-auto min-w-0 gap-1.5 p-1 font-mono text-[10px] tracking-[0.5px] text-gray-500 uppercase"
          />
        }
      >
        <TranslateIcon size={13} />
        {labelForLang(value)}
        <CaretDownIcon size={11} />
      </PopoverTrigger>
      <PopoverPopup
        side="top"
        align="start"
        className="w-[262px] overflow-hidden rounded-md p-0"
      >
        <ShortlistLanguagePicker
          value={value}
          onChange={(code) => {
            onChange(code);
            setOpen(false);
          }}
        />
      </PopoverPopup>
    </Popover>
  );
}

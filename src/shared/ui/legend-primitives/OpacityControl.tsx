import * as React from "react";
import { useEffect, useState } from "react";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { Slider } from "@/src/shared/ui/coss/slider";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * Control for adjusting layer opacity via a popover slider.
 *
 * @param value - Current opacity value (0-100).
 * @param onValueChange - Callback when opacity is changed.
 */
export function OpacityControl(props: {
  value: number;
  onValueChange: (value: number) => void;
  children: React.ReactNode;
}) {
  const { value, onValueChange, children } = props;
  const { t } = useTranslation();
  const [draftValue, setDraftValue] = useState(value);

  useEffect(() => {
    setDraftValue(value);
  }, [value]);

  const trigger = React.isValidElement(children) ? (
    <PopoverTrigger render={children} />
  ) : (
    <PopoverTrigger>{children}</PopoverTrigger>
  );

  return (
    <Popover>
      {trigger}
      <PopoverPopup side="top" align="center" className="w-60 max-w-60">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("legend.opacity.slider")}</span>
            <span className="font-mono tabular-nums">{draftValue}%</span>
          </div>
          <Slider
            value={draftValue}
            min={0}
            max={100}
            getAriaLabel={() => t("legend.opacity.slider")}
            onValueChange={(next) => {
              const v = Array.isArray(next) ? next[0] : next;
              setDraftValue(v);
            }}
            onValueCommitted={(next) => {
              const v = Array.isArray(next) ? next[0] : next;
              onValueChange(v);
            }}
          />
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  );
}

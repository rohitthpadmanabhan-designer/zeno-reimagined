import { isValidElement, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";

/** Mono label above a control, as on the legend chips. */
export const FIELD_LABEL_CLASS =
  "mb-1.5 font-mono text-[10px] uppercase text-[#737C94]";

/** The pressed look of an option button in the Edit popovers. */
export const PRESSED_OPTION_CLASS =
  "bg-[var(--zeno-primary-50)] text-[var(--zeno-primary-700)] border-[var(--zeno-primary-300)]";

/**
 * The frame of the legend's imagery Edit popovers. "Show imagery" adds a new
 * capture and the current one stays (the note says so); Cancel changes
 * nothing.
 */
export function EditCapturePopover(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The aria-label of the popover's content. */
  label: string;
  /** The Edit button, passed to PopoverTrigger. */
  trigger: ReactNode;
  /** The controls, above the note and the buttons. */
  children: ReactNode;
  onApply: () => void;
  applyDisabled: boolean;
  applyLoading?: boolean;
}) {
  const {
    open,
    onOpenChange,
    label,
    trigger,
    children,
    onApply,
    applyDisabled,
    applyLoading,
  } = props;
  const { t } = useTranslation();
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {isValidElement(trigger) ? (
        <PopoverTrigger render={trigger} />
      ) : (
        <PopoverTrigger>{trigger}</PopoverTrigger>
      )}
      <PopoverPopup side="top" className="w-[290px] p-0" aria-label={label}>
        <div className="flex flex-col gap-3 p-3">
          {children}
          <p className="text-xs text-muted-foreground">
            {t("legend.imagery.edit.note")}
          </p>
          <div className="flex justify-end gap-2">
            <Button
              size="xs"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("legend.imagery.edit.cancel")}
            </Button>
            <Button
              size="xs"
              disabled={applyDisabled || applyLoading}
              onClick={onApply}
            >
              {applyLoading && <Loader2 className="size-3 animate-spin" />}
              {t("legend.imagery.edit.apply")}
            </Button>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  );
}

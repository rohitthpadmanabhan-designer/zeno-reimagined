import type React from "react";
import { InfoIcon } from "@phosphor-icons/react";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { cn } from "@/src/shared/lib/cn";

type LayerInfoButtonProps = {
  info: string;
  label: string;
  size?: React.ComponentProps<typeof Button>["size"] | "2xs";
  color?: string;
} & Omit<React.ComponentProps<typeof Button>, "aria-label" | "size" | "color">;

/**
 * The info button of a map legend, with the "Layer information" popover it
 * opens, titled in the language on show. `label` is the button's accessible name; the rest styles the button.
 */
export function LayerInfoButton({
  info,
  label,
  variant = "ghost",
  size = "icon-xs",
  color,
  className,
  ...buttonProps
}: LayerInfoButtonProps) {
  const { t } = useTranslation();
  const mappedSize = size === "2xs" ? "icon-xs" : size;
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            aria-label={label}
            variant={variant}
            size={mappedSize}
            className={cn(
              color === "fg.muted" && "text-muted-foreground",
              className
            )}
            {...buttonProps}
          />
        }
      >
        <InfoIcon />
      </PopoverTrigger>
      <PopoverPopup className="max-w-xs">
        <PopoverTitle className="text-sm font-medium">
          {t("legend.info.title")}
        </PopoverTitle>
        <p className="my-4 text-sm">{info}</p>
      </PopoverPopup>
    </Popover>
  );
}

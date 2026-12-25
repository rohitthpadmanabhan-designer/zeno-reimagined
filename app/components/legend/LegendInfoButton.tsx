import { InfoIcon } from "@phosphor-icons/react";
import { DatasetInfoModal } from "@/app/components/DatasetInfoModal";
import type { LegendInfo } from "@/app/components/legend/types";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import { useState } from "react";

type LegendInfoButtonProps = {
  entry: { title: string; info?: LegendInfo };
  variant?: "ghost" | "outline" | "default" | "secondary" | "destructive";
  size?: "2xs" | "xs" | "sm" | "icon-xs" | "icon-sm";
  className?: string;
  color?: string;
  h?: string;
  minW?: string;
};

/**
 * The info button of a legend entry: opens `DatasetInfoModal` on click,
 * or renders nothing when the entry has no `info`.
 */
export function LegendInfoButton({
  entry: { title, info },
  variant = "ghost",
  size = "icon-xs",
  className,
  color,
  h,
  minW,
}: LegendInfoButtonProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label = t("infoTooltip.about", { about: title });

  if (!info) return null;
  const { note, ...card } = info;

  const mappedSize =
    size === "2xs" || size === "xs"
      ? "icon-xs"
      : size === "sm"
        ? "icon-sm"
        : size;

  return (
    <>
      <Button
        aria-label={label}
        variant={variant}
        size={mappedSize}
        className={cn(
          color === "fg.muted" && "text-muted-foreground",
          h === "5" && "h-5",
          minW === "5" && "min-w-5",
          className
        )}
        onClick={() => setOpen(true)}
      >
        <InfoIcon />
      </Button>
      <DatasetInfoModal
        isOpen={open}
        onClose={() => setOpen(false)}
        {...card}
        onMap={{ note }}
      />
    </>
  );
}

import type { HTMLAttributes, Ref } from "react";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

/**
 * Tells the user to zoom in: nothing draws below the imagery's minimum zoom,
 * so without it the imagery looks like it never loaded. Shared by the explorer
 * and dashboard maps; the button shows only when `onZoomIn` is given.
 */
export function ImageryZoomPill({
  onZoomIn,
  className,
  pointerEvents,
  pos: _pos,
  position: _position,
  bottom,
  left,
  transform,
  zIndex,
  style,
  ref,
  ...props
}: {
  onZoomIn?: () => void;
  ref?: Ref<HTMLDivElement>;
  pointerEvents?: "none" | "auto" | "all";
  pos?: string;
  position?: string;
  bottom?: number | string;
  left?: number | string;
  transform?: string;
  zIndex?: number;
} & HTMLAttributes<HTMLDivElement>) {
  const { t } = useTranslation();
  return (
    <div
      ref={ref}
      role="status"
      className={cn(
        "flex items-center gap-2 rounded-full bg-background py-1 pl-3 shadow-md",
        onZoomIn ? "pr-1" : "pr-3",
        (_pos === "absolute" || _position === "absolute") && "absolute",
        pointerEvents === "none" && "pointer-events-none",
        pointerEvents === "all" && "pointer-events-auto",
        className
      )}
      style={{
        bottom,
        left,
        transform,
        zIndex,
        ...style,
      }}
      {...props}
    >
      <MagnifyingGlassPlusIcon size={16} />
      <span className="text-sm">{t("imagery.zoomHint.message")}</span>
      {onZoomIn && (
        <Button size="xs" className="rounded-full" onClick={onZoomIn}>
          {t("imagery.zoomHint.zoomIn")}
        </Button>
      )}
    </div>
  );
}

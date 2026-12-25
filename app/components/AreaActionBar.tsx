import { SelectionPlusIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useEffect, useState, type ReactNode } from "react";

import type { DrawAreaSlice } from "@/app/store/drawAreaSlice";
import useMapStore from "@/app/store/mapStore";
import { addCustomAreaToMap } from "@/app/utils/addCustomAreaToMap";
import { formatAreaWithUnits } from "@/src/shared/lib/format-area/format-area";
import { MAX_AREA_KM2 } from "@/src/entities/custom-area";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

/**
 * Draw and Upload for the `AreasPanel`, above the filter chips. While drawing,
 * the bar becomes a one-line status strip: how to draw, then — once the shape
 * is closed — its name with Cancel / Redraw / Save area. A shape that's too
 * large ends the drawing and shows why in the same strip. This
 * replaces the map's old "Drawing AOI" banner and validation toast. Picking an area on the map is done
 * from the Boundaries tab (show a boundary layer, then click a feature).
 *
 * The strip is the only drawing UI, so closing the panel mid-draw cancels it
 * rather than leaving the map in polygon mode with no controls.
 */
export function AreaActionBar({
  hideIdle = false,
}: {
  /** Hides Draw / Upload (e.g. while searching); a drawing still shows. */
  hideIdle?: boolean;
}) {
  const isDrawingMode = useMapStore((s) => s.isDrawingMode);
  const validationError = useMapStore((s) => s.validationError);
  const startDrawing = useMapStore((s) => s.startDrawing);
  const setSelectionMode = useMapStore((s) => s.setSelectionMode);
  const toggleUploadAreaDialog = useMapStore((s) => s.toggleUploadAreaDialog);

  useEffect(
    () => () => {
      const { isDrawingMode, cancelDrawing } = useMapStore.getState();
      if (isDrawingMode) cancelDrawing();
    },
    []
  );

  function handleDraw() {
    startDrawing();
    setSelectionMode({ type: "Drawing", name: undefined });
  }

  function handleUpload() {
    toggleUploadAreaDialog();
    setSelectionMode({ type: "Uploading", name: undefined });
  }

  if (isDrawingMode) return <DrawingStatus onRedraw={handleDraw} />;
  if (validationError) {
    return <DrawError error={validationError} onRetry={handleDraw} />;
  }
  if (hideIdle) return null;

  return (
    <div className="flex shrink-0 gap-[6px]">
      <Button
        size="sm"
        variant="outline"
        className={actionButtonClassName}
        onClick={handleDraw}
      >
        <SelectionPlusIcon size={16} />
        Draw on map
      </Button>
      <Button
        size="sm"
        variant="outline"
        className={actionButtonClassName}
        onClick={handleUpload}
      >
        <UploadSimpleIcon size={16} />
        Upload file
      </Button>
    </div>
  );
}

const actionButtonClassName =
  "flex-1 rounded-[4px] border-[rgba(19,22,25,0.3)] text-[12px] font-semibold text-[#3A4048]";

const STRIP_TONES = {
  info: {
    role: "status",
    className: "bg-[#F2F6FF] border-[#B7C9F0]",
  },
  error: {
    role: "alert",
    className: "bg-[#FFF5F5] border-[#F2B8B5]",
  },
} as const;

/** The one-line bar under the actions: drawing progress or a draw error. */
function Strip({
  tone,
  children,
}: {
  tone: keyof typeof STRIP_TONES;
  children: ReactNode;
}) {
  const { role, className } = STRIP_TONES[tone];
  return (
    <div
      role={role}
      className={cn(
        "flex min-h-10 shrink-0 items-center gap-[6px] rounded-[4px] border py-1 pr-1 pl-[10px]",
        className
      )}
    >
      {children}
    </div>
  );
}

function DrawingStatus({ onRedraw }: { onRedraw: () => void }) {
  const pending = useMapStore((s) => s.pendingDrawnArea);
  const cancelDrawing = useMapStore((s) => s.cancelDrawing);
  const confirmDrawing = useMapStore((s) => s.confirmDrawing);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    try {
      const result = await confirmDrawing();
      if (result) addCustomAreaToMap(result);
    } catch (error) {
      console.error("Failed to confirm drawn area:", error);
    } finally {
      setSaving(false);
    }
  }

  // A null name means the shape is closed and its name is still resolving.
  const naming = pending?.name === null;

  return (
    <Strip tone="info">
      {pending ? (
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-[12px] font-semibold",
            naming ? "text-[#656E7B]" : "text-[#3A4048]"
          )}
          title={pending.name ?? undefined}
        >
          {pending.name ?? "Naming area…"}
        </span>
      ) : (
        <span className="min-w-0 flex-1 text-[11px] text-[#3A4048]">
          Click the map to add points; double-click to finish.
        </span>
      )}
      <Button
        size="xs"
        variant="ghost"
        className="rounded-[4px] text-[11px] text-[#656E7B]"
        disabled={saving}
        onClick={cancelDrawing}
      >
        Cancel
      </Button>
      {pending && (
        <>
          <Button
            size="xs"
            variant="outline"
            className="rounded-[4px] text-[11px]"
            disabled={saving}
            onClick={onRedraw}
          >
            Redraw
          </Button>
          <Button
            size="xs"
            className="rounded-[4px] text-[11px]"
            disabled={naming || saving}
            onClick={handleSave}
          >
            Save area
          </Button>
        </>
      )}
    </Strip>
  );
}

type DrawValidationError = NonNullable<DrawAreaSlice["validationError"]>;

/** "Area too large: 4,322,548 km². Maximum is 10,000 km²." */
export function drawErrorMessage({ area }: DrawValidationError): string {
  return `Area too large: ${formatAreaWithUnits(area)}. Maximum is ${formatAreaWithUnits(MAX_AREA_KM2)}.`;
}

function DrawError({
  error,
  onRetry,
}: {
  error: DrawValidationError;
  onRetry: () => void;
}) {
  const clearValidationError = useMapStore((s) => s.clearValidationError);

  return (
    <Strip tone="error">
      <span className="min-w-0 flex-1 text-[11px] text-[#3A4048]">
        {drawErrorMessage(error)}
      </span>
      <Button
        size="xs"
        variant="ghost"
        className="rounded-[4px] text-[11px] text-[#656E7B]"
        onClick={clearValidationError}
      >
        Dismiss
      </Button>
      <Button
        size="xs"
        variant="outline"
        className="rounded-[4px] text-[11px]"
        onClick={onRetry}
      >
        Try again
      </Button>
    </Strip>
  );
}

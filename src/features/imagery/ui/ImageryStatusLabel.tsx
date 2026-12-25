import type { ComponentProps } from "react";
import { ImageBrokenIcon } from "@phosphor-icons/react";
import type { CaptureStatus } from "../model/scenes";
import { cn } from "@/src/shared/lib/cn";
import { useMessageText } from "@/src/shared/lib/i18n";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { CAPTURE_STATUS_COPY } from "../model/status-copy";

/**
 * Says on the map why a Sentinel-2 capture draws nothing (or that its search
 * still runs), so an empty map does not look like imagery that never loaded.
 * Shared by the explorer's area marker and the dashboard map.
 */
export function ImageryStatusLabel({
  status,
  className,
  ...props
}: { status: Exclude<CaptureStatus, "ok"> } & ComponentProps<"div">) {
  const text = useMessageText();
  return (
    <div
      className={cn(
        "pointer-events-none flex items-center gap-1.5 rounded-md border border-[#DDE2F5] bg-white px-2 py-1 shadow-sm",
        className
      )}
      role="status"
      {...props}
    >
      {status === "searching" ? (
        <Spinner className="size-3 text-[#737C94]" />
      ) : (
        <ImageBrokenIcon size={14} color="#3A4048" />
      )}
      <span className="text-xs text-[#3A4048]">
        {text(CAPTURE_STATUS_COPY[status].map)}
      </span>
    </div>
  );
}

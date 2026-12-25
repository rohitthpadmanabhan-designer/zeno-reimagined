import { ReactNode, useState } from "react";
import { ArrowsOutIcon, InfoIcon } from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";

interface ChartCardProps {
  readonly title: string;
  /** One-line always-visible caption under the title. */
  readonly help?: string;
  /**
   * Richer "how to read this" content behind the ⓘ toggle: what the encodings
   * mean, what patterns to look for, caveats.
   */
  readonly info?: ReactNode;
  readonly children: ReactNode;
}

/** Panel wrapper giving every chart a consistent GNW-styled frame, with a
 * fullscreen dialog so dense charts (sankeys, wide tables, long time series)
 * get room to breathe. */
export function ChartCard({ title, help, info, children }: ChartCardProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [open, setOpen] = useState(false);

  const infoPanel =
    info && infoOpen ? (
      <div className="mb-3 rounded-sm border border-info/30 bg-info/10 px-3 py-2 text-xs text-muted-foreground">
        {info}
      </div>
    ) : null;

  return (
    <div className="min-w-0 rounded-sm border border-border bg-card p-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{title}</h4>
          {help ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{help}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-1">
          {info ? (
            <Button
              aria-label={
                infoOpen ? "Hide chart explanation" : "How to read this chart"
              }
              title="How to read this chart"
              size="icon-xs"
              variant="ghost"
              className={cn(
                infoOpen ? "text-primary" : "text-muted-foreground/70"
              )}
              onClick={() => setInfoOpen((prev) => !prev)}
            >
              <InfoIcon size={16} weight={infoOpen ? "fill" : "regular"} />
            </Button>
          ) : null}
          <Button
            aria-label={`View "${title}" fullscreen`}
            title="View fullscreen"
            size="icon-xs"
            variant="ghost"
            className="text-muted-foreground/70"
            onClick={() => setOpen(true)}
          >
            <ArrowsOutIcon size={16} />
          </Button>
        </div>
      </div>
      {infoPanel}
      {children}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup className="max-h-[90vh] max-w-[95vw] p-4">
          <DialogHeader className="px-0 pt-0 pb-3">
            <DialogTitle className="text-base font-medium">{title}</DialogTitle>
            {help ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{help}</p>
            ) : null}
          </DialogHeader>
          <DialogPanel className="min-h-0 overflow-auto px-0 pb-0">
            {open ? (
              <>
                {infoPanel}
                {children}
              </>
            ) : null}
          </DialogPanel>
        </DialogPopup>
      </Dialog>
    </div>
  );
}

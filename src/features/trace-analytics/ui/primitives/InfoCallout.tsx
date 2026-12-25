import { ReactNode, useState } from "react";
import { CaretDownIcon, CaretRightIcon, InfoIcon } from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";

interface InfoCalloutProps {
  readonly title: string;
  readonly children: ReactNode;
  /** Collapsible with a closed default keeps dense pages scannable. */
  readonly collapsible?: boolean;
  readonly defaultOpen?: boolean;
}

/**
 * Explanatory info block — the standard way to tell users what a metric or
 * section means. Renders in the GNW info style (pale blue, filled info icon).
 */
export function InfoCallout({
  title,
  children,
  collapsible = true,
  defaultOpen = false,
}: InfoCalloutProps) {
  const [open, setOpen] = useState(defaultOpen || !collapsible);
  const showBody = !collapsible || open;

  return (
    <div
      className={cn(
        "rounded-sm border border-info/30 bg-info/10 px-3",
        collapsible ? "py-1.5" : "py-2.5"
      )}
    >
      {collapsible ? (
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-2 py-1"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
        >
          <InfoIcon size={14} weight="fill" className="shrink-0 text-primary" />
          <span className="flex-1 text-left text-xs font-medium text-foreground">
            {title}
          </span>
          {open ? (
            <CaretDownIcon size={12} className="text-muted-foreground" />
          ) : (
            <CaretRightIcon size={12} className="text-muted-foreground" />
          )}
        </button>
      ) : (
        <div className="mb-1 flex items-center gap-2">
          <InfoIcon size={14} weight="fill" className="shrink-0 text-primary" />
          <span className="text-xs font-medium text-foreground">{title}</span>
        </div>
      )}
      {showBody ? (
        <div
          className={cn(
            "pb-1 pl-[22px] text-sm text-muted-foreground",
            collapsible ? "pt-1" : "pt-0"
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

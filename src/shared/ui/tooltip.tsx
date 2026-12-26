import * as React from "react";
import {
  Tooltip as CossTooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/src/shared/ui/coss/tooltip";
import { cn } from "@/src/shared/lib/cn";

type Placement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

function parsePlacement(placement?: Placement): {
  side: "top" | "bottom" | "left" | "right";
  align: "start" | "center" | "end";
} {
  if (!placement) return { side: "top", align: "center" };
  const [side, align] = placement.split("-") as [
    "top" | "bottom" | "left" | "right",
    "start" | "end" | undefined,
  ];
  return { side, align: align ?? "center" };
}

export interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  showArrow?: boolean;
  portalled?: boolean;
  portalRef?: React.RefObject<HTMLElement | null>;
  contentProps?: React.HTMLAttributes<HTMLDivElement>;
  disabled?: boolean;
  variant?: "dark";
  openDelay?: number;
  closeDelay?: number;
  positioning?: { placement?: Placement };
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  ids?: Record<string, string>;
  closeOnClick?: boolean;
}

export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip(props, ref) {
    const {
      showArrow: _showArrow,
      children,
      disabled,
      portalled: _portalled = true,
      content,
      contentProps,
      portalRef,
      variant,
      openDelay,
      closeDelay,
      positioning,
      open,
      defaultOpen,
      onOpenChange,
    } = props;

    if (disabled) return <>{children}</>;

    const { side, align } = parsePlacement(positioning?.placement);
    const { className: contentClassName, ...restContentProps } =
      contentProps ?? {};

    const trigger = React.isValidElement(children) ? (
      <TooltipTrigger
        delay={openDelay}
        closeDelay={closeDelay}
        render={children}
      />
    ) : (
      <TooltipTrigger delay={openDelay} closeDelay={closeDelay}>
        {children}
      </TooltipTrigger>
    );

    return (
      <TooltipProvider delay={openDelay} closeDelay={closeDelay}>
        <CossTooltip
          open={open}
          defaultOpen={defaultOpen}
          onOpenChange={(nextOpen) => onOpenChange?.({ open: nextOpen })}
        >
          {trigger}
          <TooltipPopup
            ref={ref}
            role="tooltip"
            side={side}
            align={align}
            portalProps={
              portalRef?.current ? { container: portalRef.current } : undefined
            }
            className={cn(
              variant === "dark" &&
                "rounded-[8px] border-transparent bg-[#131619] px-2 py-2 font-sans text-xs font-normal leading-[1.5] text-[#B2B6BD] shadow-[0px_4px_16px_rgba(0,0,0,0.15)]",
              contentClassName
            )}
            {...restContentProps}
          >
            {content}
          </TooltipPopup>
        </CossTooltip>
      </TooltipProvider>
    );
  }
);

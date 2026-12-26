import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
export type HxButtonSize = "sm" | "md" | "lg";

export type HxButtonProps = {
  variant?: HxButtonVariant;
  size?: HxButtonSize;
  startIcon?: HxIconName;
  endIcon?: HxIconName;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

/**
 * Paper Pb8 `HxButton` — optional; existing surfaces keep `ax-*` / Chakra craft.
 */
export const HxButton = forwardRef<HTMLButtonElement, HxButtonProps>(
  function HxButton(
    {
      variant = "secondary",
      size = "md",
      startIcon,
      endIcon,
      children,
      className,
      type = "button",
      ...props
    },
    ref
  ) {
    const iconSize = size === "lg" ? 16 : 14;
    const classes = [
      "hx-btn",
      `hx-btn--${variant}`,
      `hx-btn--${size}`,
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button ref={ref} type={type} className={classes} {...props}>
        {startIcon ? <HxIcon name={startIcon} size={iconSize} /> : null}
        {children}
        {endIcon ? <HxIcon name={endIcon} size={iconSize} /> : null}
      </button>
    );
  }
);

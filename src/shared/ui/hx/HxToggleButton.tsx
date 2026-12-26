import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxToggleButtonSize = "sm" | "md" | "lg";

export type HxToggleButtonProps = {
  pressed?: boolean;
  size?: HxToggleButtonSize;
  icon?: HxIconName;
  iconOnly?: boolean;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

/** Pb8 toolbar toggle — opt-in; canvas tool chrome stays on `ax-canvas-tool`. */
export const HxToggleButton = forwardRef<HTMLButtonElement, HxToggleButtonProps>(
  function HxToggleButton(
    {
      pressed = false,
      size = "md",
      icon,
      iconOnly = false,
      children,
      className,
      type = "button",
      ...props
    },
    ref
  ) {
    const iconSize = size === "lg" ? 16 : size === "md" ? 15 : 14;
    const classes = [
      "hx-toggle",
      `hx-toggle--${size}`,
      iconOnly ? "hx-toggle--icon-only" : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        aria-pressed={pressed}
        {...props}
      >
        {icon ? <HxIcon name={icon} size={iconSize} /> : null}
        {!iconOnly && children ? <span>{children}</span> : null}
      </button>
    );
  }
);
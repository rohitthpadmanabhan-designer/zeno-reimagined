import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxIconButtonVariant = "primary" | "secondary" | "ghost";
export type HxIconButtonSize = "sm" | "md" | "lg";

export type HxIconButtonProps = {
  /** Pb8 stroke icon; omit when passing Phosphor (or other) `children`. */
  icon?: HxIconName;
  variant?: HxIconButtonVariant;
  size?: HxIconButtonSize;
  "aria-label": string;
  /** Optional Phosphor or custom icon instead of Pb8 stroke set */
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label">;

export const HxIconButton = forwardRef<HTMLButtonElement, HxIconButtonProps>(
  function HxIconButton(
    {
      icon = "search",
      variant = "ghost",
      size = "md",
      children,
      className,
      type = "button",
      "aria-pressed": ariaPressed,
      ...props
    },
    ref
  ) {
    const iconSize = size === "lg" ? 18 : size === "md" ? 16 : 14;
    const pressed = ariaPressed === true || ariaPressed === "true";
    const classes = [
      "hx-icon-btn",
      `hx-icon-btn--${variant}`,
      `hx-icon-btn--${size}`,
      pressed ? "is-pressed" : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        aria-pressed={ariaPressed}
        {...props}
      >
        {children ?? <HxIcon name={icon} size={iconSize} />}
      </button>
    );
  }
);

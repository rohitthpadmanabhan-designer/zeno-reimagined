import type { HTMLAttributes, ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxBadgeVariant =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "error";

export type HxBadgeProps = {
  variant?: HxBadgeVariant;
  icon?: HxIconName;
  children: ReactNode;
} & HTMLAttributes<HTMLSpanElement>;

/** Pb8 status pill — opt-in; does not replace Chakra badges in existing panels. */
export function HxBadge({
  variant = "accent",
  icon,
  children,
  className,
  ...props
}: HxBadgeProps) {
  const classes = ["hx-badge", `hx-badge--${variant}`, className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...props}>
      {icon ? <HxIcon name={icon} size={11} /> : null}
      {children}
    </span>
  );
}
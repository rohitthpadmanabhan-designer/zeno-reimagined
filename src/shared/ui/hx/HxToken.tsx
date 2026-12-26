import type { HTMLAttributes, ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxTokenColor =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "error";
export type HxTokenSize = "sm" | "md" | "lg";

export type HxTokenProps = {
  color?: HxTokenColor;
  size?: HxTokenSize;
  icon?: HxIconName;
  disabled?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
  children: ReactNode;
} & Omit<HTMLAttributes<HTMLSpanElement>, "color">;

/** Pb8 context chip / token — opt-in for future context pills. */
export function HxToken({
  color = "accent",
  size = "md",
  icon,
  disabled = false,
  onRemove,
  removeLabel = "Remove",
  children,
  className,
  ...props
}: HxTokenProps) {
  const iconSize = size === "lg" ? 14 : size === "md" ? 13 : 12;
  const classes = [
    "hx-token",
    `hx-token--${size}`,
    `hx-token--${color}`,
    disabled ? "is-disabled" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} aria-disabled={disabled || undefined} {...props}>
      {icon ? <HxIcon name={icon} size={iconSize} /> : null}
      {children}
      {onRemove ? (
        <RemoveButton
          label={removeLabel}
          size={iconSize - 1}
          onClick={onRemove}
          disabled={disabled}
        />
      ) : null}
    </span>
  );
}

function RemoveButton({
  label,
  size,
  onClick,
  disabled,
}: {
  label: string;
  size: number;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      className="hx-token__remove"
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <HxIcon name="x" size={size} />
    </button>
  );
}
import type { HTMLAttributes } from "react";

export type HxDividerProps = {
  orientation?: "horizontal" | "vertical";
  variant?: "subtle" | "strong";
  label?: string;
} & HTMLAttributes<HTMLHRElement>;

/** Pb8 section divider — opt-in; felt uses `.ax-topbar-divider` etc. */
export function HxDivider({
  orientation = "horizontal",
  variant = "subtle",
  label,
  className,
  ...props
}: HxDividerProps) {
  const ruleClass = [
    "hx-divider",
    `hx-divider--${orientation}`,
    variant === "strong" ? "hx-divider--strong" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  if (orientation === "vertical" || !label) {
    return <hr className={ruleClass} {...props} />;
  }

  return (
    <div className="hx-divider-row" role="separator">
      <hr className={ruleClass} {...props} />
      <span className="hx-divider-row__label">{label}</span>
      <hr className={ruleClass} aria-hidden />
    </div>
  );
}
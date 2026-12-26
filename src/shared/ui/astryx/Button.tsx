import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

import "./astryx-controls.css";

type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "xs" | "sm";
  icon?: ReactNode;
  stretch?: boolean;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

/**
 * Astryx Button anatomy (https://astryx.atmeta.com/components/Button)
 * on Horizon `--gui-*` tokens.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "sm",
      icon,
      stretch = false,
      children,
      className,
      type = "button",
      ...props
    },
    ref
  ) {
    const classes = [
      "ax-btn",
      `ax-btn--${variant}`,
      `ax-btn--${size}`,
      stretch ? "ax-btn--stretch" : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button ref={ref} type={type} className={classes} {...props}>
        {icon}
        {children}
      </button>
    );
  }
);

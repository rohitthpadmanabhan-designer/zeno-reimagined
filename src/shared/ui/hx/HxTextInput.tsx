import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

import { HxIcon, type HxIconName } from "./HxIcon";

export type HxTextInputSize = "sm" | "md" | "lg";

export type HxTextInputProps = {
  label?: string;
  hideLabel?: boolean;
  hint?: string;
  size?: HxTextInputSize;
  startIcon?: HxIconName;
  endSlot?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "size">;

/**
 * Paper Pb8 field control. Use for **new** UI; do not swap into `PanelSearchInput`
 * until a deliberate migration pass (craft is frozen on existing panel chrome).
 */
export const HxTextInput = forwardRef<HTMLInputElement, HxTextInputProps>(
  function HxTextInput(
    {
      label,
      hideLabel = false,
      hint,
      size = "md",
      startIcon,
      endSlot,
      className,
      id,
      ...props
    },
    ref
  ) {
    const fieldId = id ?? props.name;
    const iconSize = size === "lg" ? 16 : size === "md" ? 15 : 14;

    return (
      <div className={["hx-field", className].filter(Boolean).join(" ")}>
        {label && !hideLabel ? (
          <label className="hx-field__label" htmlFor={fieldId}>
            {label}
          </label>
        ) : null}
        <div
          className={["hx-field__control", `hx-field__control--${size}`].join(
            " "
          )}
        >
          {startIcon ? (
            <HxIcon
              name={startIcon}
              size={iconSize}
              color="var(--muted-foreground)"
            />
          ) : null}
          <input
            ref={ref}
            id={fieldId}
            className="hx-field__input"
            {...props}
          />
          {endSlot}
        </div>
        {hint ? <span className="hx-field__hint">{hint}</span> : null}
      </div>
    );
  }
);

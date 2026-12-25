import { CaretDownIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { cn } from "@/src/shared/lib/cn";

import { InfoTooltip } from "./InfoTooltip";

export interface PillOption<T extends string = string> {
  value: T;
  label: string;
}

/**
 * How the label reads: `mono` is the design's uppercase mono caption
 * (DETAIL, MEASURE); `text` is a plain "Confidence:" in body text, as the
 * alerts widget's filter dropdowns.
 */
type PillVariant = "mono" | "text";

export interface PillProps<T extends string = string> {
  label: string;
  /** The chosen option's value; the pill shows that option's label. */
  value: T;
  options: PillOption<T>[];
  onSelect: (value: T) => void;
  /** Matches the widest option label across both curated net-flux/tree pills. */
  minW?: string;
  /** Tooltip body for an info icon rendered inside the pill, after the caret. */
  info?: React.ReactNode;
  variant?: PillVariant;
}

const LABEL_CLASS: Record<PillVariant, string> = {
  mono: "font-mono text-[10px] font-normal leading-4 tracking-[0.5px] text-[#4A64CB]",
  text: "font-sans text-xs font-normal leading-4 text-[#565E7B]",
};

const VALUE_COLOR = { mono: "#656E7B", text: "#131619" } as const;

/**
 * The design's dropdown pill: a label, the current value, and a caret.
 * Shared by the net-flux DETAIL/MEASURE pills, the flux-tree MEASURE pill and
 * the alerts widget's Confidence/Intersects filters — every "Label: value ▾"
 * control renders the identical chrome, styled from the same design spec.
 *
 * The pill chrome sits on a wrapper so the optional info icon is a sibling of
 * the menu trigger rather than a child of its `<button>`: hovering the icon
 * opens only the tooltip, with no click guards needed.
 */
export function Pill<T extends string = string>({
  label,
  value,
  options,
  onSelect,
  minW = "140px",
  info,
  variant = "mono",
}: PillProps<T>) {
  const current = options.find((option) => option.value === value);
  return (
    <div
      className={cn(
        "flex h-6 items-center gap-1 rounded-[4px] border border-[#E0E2E5] bg-white hover:bg-[var(--zeno-neutral-100)]",
        info ? "pr-2" : "pr-0"
      )}
    >
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="ghost"
              className={cn(
                "h-full rounded-none border-none py-0 hover:bg-transparent [&_svg]:mx-0 [&_svg]:size-auto",
                variant === "text" ? "gap-1.5 pl-2.5" : "gap-1 pl-2",
                info ? "pr-0" : "pr-2"
              )}
              aria-label={`${label}: ${current?.label ?? ""}`}
            />
          }
        >
          <span className={LABEL_CLASS[variant]}>
            {label}
            {variant === "text" && ":"}
          </span>
          <span
            className="font-sans text-xs font-medium"
            style={{ color: VALUE_COLOR[variant] }}
          >
            {current?.label}
          </span>
          <CaretDownIcon
            size={variant === "text" ? 10 : 12}
            color={VALUE_COLOR[variant]}
          />
        </MenuTrigger>
        <MenuPopup
          side="bottom"
          align="start"
          className="z-1400"
          style={{ minWidth: minW }}
        >
          {options.map((option) => (
            <MenuItem
              key={option.value}
              className="text-xs sm:text-xs"
              onClick={() => onSelect(option.value)}
            >
              {option.label}
            </MenuItem>
          ))}
        </MenuPopup>
      </Menu>
      {info && <InfoTooltip about={label}>{info}</InfoTooltip>}
    </div>
  );
}

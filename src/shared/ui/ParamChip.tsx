import { XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { cn } from "@/src/shared/lib/cn";

export type ParamChipColorScheme = "blue" | "green" | "purple";

// Label text colors mapped from the Figma spec to the nearest theme tokens.
//   blue   AREA            #4A64CB → primary.400 (#3361C0)
//   green  DATA            #1AA815 → green.500   (#00A651)
//   purple CANOPY / YEARS  #A51EC7 → purple.500  (#BA4AFF)
const LABEL_COLOR_CLASS: Record<ParamChipColorScheme, string> = {
  blue: "text-[var(--zeno-primary-400)]",
  green: "text-[var(--zeno-green-500)]",
  purple: "text-[var(--zeno-purple-500)]",
};

// Matches a `ch`-unit width (e.g. "15ch") so it doubles as a char-count
// truncation threshold. Module-scoped so it isn't recompiled per render.
const CH_UNIT_PATTERN = /^(\d+(?:\.\d+)?)ch$/;

export interface ParamChipProps {
  label: string;
  value: string;
  colorScheme?: ParamChipColorScheme;
  /** Render the value in the label color too (used for AREA chips in insights). */
  highlightValue?: boolean;
  /**
   * Chip background; defaults to transparent. The legend AOI chips sit on a
   * tinted strip and pass an opaque background so they read as distinct.
   */
  bg?: string;
  /** When provided, renders a remove (×) button at the end of the chip. */
  onRemove?: () => void;
  /** Accessible label for the remove button; defaults to `Remove {value}`. */
  removeLabel?: string;
  /**
   * Maximum width of the value text before it truncates with an ellipsis.
   * Long AOI/dataset names would otherwise blow the chip out. Defaults to
   * "15ch". A `ch` value also sets the truncation threshold for the tooltip
   * (mono font ⇒ 1 char ≈ 1ch).
   */
  maxValueWidth?: string;
  /**
   * Full text shown in the hover tooltip. Defaults to `value`. Pass the long
   * form here when `value` is an abbreviation (e.g. the DATA chip shows a
   * dataset short label but tooltips the full dataset name). The tooltip only
   * renders when it would reveal something the chip doesn't already show — a
   * distinct full text, or a value wide enough to be truncated.
   */
  tooltip?: string;
}

/** The content of a chip: what callers build before rendering a `ParamChip`. */
export type ParamChipValue = Pick<
  ParamChipProps,
  "label" | "value" | "maxValueWidth"
>;

/**
 * Compact monospace "LABEL value" chip used to surface analysis parameters
 * (area, dataset, canopy threshold, year range) across the insight workspace
 * and the map legend. Visual spec: 20px tall, mono 10px, colored uppercase
 * label + value, hairline neutral border.
 */
export function ParamChip({
  label,
  value,
  colorScheme = "blue",
  highlightValue = false,
  bg,
  onRemove,
  removeLabel,
  maxValueWidth = "15ch",
  tooltip,
}: ParamChipProps) {
  const labelColorClass = LABEL_COLOR_CLASS[colorScheme];

  const tooltipText = tooltip ?? value;
  const chMatch = CH_UNIT_PATTERN.exec(maxValueWidth);
  const maxChars = chMatch ? parseFloat(chMatch[1]) : Infinity;
  const showTooltip = tooltipText !== value || value.length > maxChars;

  return (
    <div
      className={cn(
        "flex h-5 shrink-0 items-center gap-1 rounded-sm border border-[var(--zeno-neutral-300)] px-1.5"
      )}
      style={bg ? { backgroundColor: bg } : undefined}
    >
      <span
        className={cn(
          "font-mono text-[10px] font-normal uppercase leading-4 tracking-[0.5px]",
          labelColorClass
        )}
      >
        {label}
      </span>
      <Tooltip content={tooltipText} disabled={!showTooltip} showArrow>
        <span
          className={cn(
            "truncate font-mono text-[10px] font-medium leading-4",
            highlightValue ? labelColorClass : "text-foreground"
          )}
          style={{ maxWidth: maxValueWidth }}
        >
          {value}
        </span>
      </Tooltip>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-xs"
          className="h-3 min-w-3 p-0"
          aria-label={removeLabel ?? `Remove ${value}`}
          onClick={onRemove}
        >
          <XIcon size={10} />
        </Button>
      )}
    </div>
  );
}

export default ParamChip;

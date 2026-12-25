import type {
  FluxTooltipModel,
  FluxTooltipTotal,
} from "@/src/shared/lib/flux-tooltip";
import { formatSigned } from "@/src/shared/lib/number-format";
import { cn } from "@/src/shared/lib/cn";

import { Swatch } from "./Swatch";

/**
 * Dark panel sampled from the design's export. It is deliberately not the
 * generic `bg.panel` tooltip the other charts use: this one sits on top of a
 * dense stack of light browns and greens, and only a dark card keeps its own
 * swatches legible against them.
 */
const SWATCH_SIZE = 9;

/**
 * The design's panel width. The longest row label, "Cropland mgmt (static)",
 * fits beside its value in at most two lines. Exported so a chart that pins
 * the tooltip (rather than letting recharts follow the cursor) can place it.
 */
export const FLUX_TOOLTIP_WIDTH = 196;

interface FluxTooltipProps extends FluxTooltipModel {
  /** The heading: the hovered year for a time series, the category for a tree. */
  title?: string | number;
}

interface LineProps extends FluxTooltipTotal {
  /** The total's treatment: bold, white label. */
  emphasis?: boolean;
  /** Draw the rule above — only when rows precede the line, else it would
   * read as a heading underline. */
  ruled?: boolean;
}

function Line({ label, value, color, emphasis, ruled }: LineProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-[6px] leading-[1.35]",
        emphasis ? "font-bold" : "font-normal",
        ruled && "mt-[6px] border-t border-white/18 pt-[5px]"
      )}
    >
      {color && (
        <div className="pt-[2px]">
          <Swatch color={color} width={SWATCH_SIZE} height={SWATCH_SIZE} />
        </div>
      )}
      <span
        className={cn(
          "min-w-0 flex-1",
          emphasis ? "text-white" : "text-[#DFE2EA]"
        )}
      >
        {label}
      </span>
      <span className="whitespace-nowrap text-white tabular-nums">
        {formatSigned(value)}
      </span>
    </div>
  );
}

/**
 * Hover tooltip shared by the curated LGMS flux charts, as the design draws
 * it: a heading, one swatched line per figure, then the net total, bold,
 * below a rule. Values carry no unit — the chart's own axis states it. Each
 * chart supplies its own model, so the two never drift in layout while
 * saying different things.
 */
export function FluxTooltip({ title, rows, total }: FluxTooltipProps) {
  if (rows.length === 0 && !total) return null;

  return (
    <div
      className="max-w-full rounded-[6px] bg-[#1B1D29] px-[10px] py-[8px] font-mono text-[9.5px] font-normal shadow-md"
      style={{ width: `${FLUX_TOOLTIP_WIDTH}px` }}
    >
      {title != null && (
        <p className="mb-[6px] text-[11px] font-medium text-white">{title}</p>
      )}
      {rows.length > 0 && (
        <div className="flex flex-col gap-[3px]">
          {rows.map((row) => (
            <Line
              key={row.key}
              label={row.label}
              value={row.value}
              color={row.color}
            />
          ))}
        </div>
      )}
      {total && <Line {...total} emphasis ruled={rows.length > 0} />}
    </div>
  );
}

import { useRef, useState, useLayoutEffect } from "react";

import ChartWidget from "@/app/components/widgets/ChartWidget";
import type { InsightWidget } from "@/src/entities/insight";
import { abbreviateYear, formatXAxisLabel } from "@/app/utils/formatCharts";
import { formatTick } from "@/src/shared/lib/chart-ticks";
import { useTranslation } from "@/src/shared/lib/i18n";
import { formatSigned } from "@/src/shared/lib/number-format";

import type { NetFluxVariant } from "../model/net-flux-variants";
import { NetFluxHatchDefs, NetFluxLegend } from "./NetFluxLegend";
import { NetFluxTooltip } from "./NetFluxTooltip";

interface NetFluxChartBodyProps {
  /** The widget already narrowed to the active measure. */
  widget: InsightWidget;
  variant: NetFluxVariant;
  expanded?: boolean;
  fitYAxis?: boolean;
  fullWidth?: boolean;
}

interface Endpoint {
  year: string;
  value: number;
}

function endpoints(
  variant: NetFluxVariant,
  xAxis: string
): { first: Endpoint; last: Endpoint } | null {
  const rows = variant.data;
  if (rows.length === 0) return null;
  const read = (row: Record<string, unknown>): Endpoint => ({
    year: String(row[xAxis]),
    value: Number(row[variant.lineField]) || 0,
  });
  return { first: read(rows[0]), last: read(rows[rows.length - 1]) };
}

/**
 * The design's chart header: the named metric with its value at each end of
 * the series, the unit, and the fixed-agriculture caveat beneath.
 */
function TimeSeriesHeader({
  variant,
  xAxis,
}: {
  variant: NetFluxVariant;
  xAxis: string;
}) {
  const { t } = useTranslation();
  const ends = endpoints(variant, xAxis);
  if (!ends) return null;

  const { first, last } = ends;
  const { negative, positive } = variant.divergentColors;
  const tint = (value: number) => (value < 0 ? negative : positive);
  return (
    <div>
      <p className="font-sans text-[15px] leading-normal font-normal text-[#172B7A]">
        {t("analysis.flux.net.headline")}{" "}
        <span style={{ color: tint(first.value) }}>
          {formatSigned(first.value)}
        </span>{" "}
        <span className="text-[12px] text-[#565E7B]">({first.year})</span> →{" "}
        <span style={{ color: tint(last.value) }}>
          {formatSigned(last.value)}
        </span>{" "}
        <span className="text-[12px] text-[#565E7B]">({last.year})</span>{" "}
        <span className="text-[14px] text-[#565E7B]">
          {t("analysis.flux.unit")}
        </span>
      </p>
      <p className="mt-0.5 font-sans text-[13px] text-neutral-700">
        {t("analysis.flux.note.overTime")}
      </p>
    </div>
  );
}

const NARROW_X_AXIS_WIDTH = 450;

/**
 * Net-flux chart body — the design's own composition of a stat header, the
 * stacked/line plot, and a grouped Emissions/Removals legend.
 */
export function NetFluxChartBody({
  widget,
  variant,
  expanded,
  fitYAxis,
  fullWidth,
}: NetFluxChartBodyProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNarrow, setIsNarrow] = useState(false);

  useLayoutEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      setIsNarrow(entry.contentRect.width < NARROW_X_AXIS_WIDTH);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="flex w-full flex-col gap-4">
      <NetFluxHatchDefs />
      <TimeSeriesHeader variant={variant} xAxis={widget.xAxis} />
      <div ref={containerRef}>
        <ChartWidget
          widget={widget}
          showLegend={false}
          expanded={expanded}
          fitYAxis={fitYAxis}
          fullWidth={fullWidth}
          yTicks={variant.yTicks}
          yDomain={variant.yDomain}
          yTickFormatter={formatTick}
          yAxisLabel={t("analysis.flux.net.axis", {
            unit: t("analysis.flux.unit"),
          })}
          tooltipContent={NetFluxTooltip}
          xTickFormatter={
            isNarrow
              ? (value, key) =>
                  key?.toString().toLowerCase() === "year"
                    ? abbreviateYear(value)
                    : String(formatXAxisLabel(value, key))
              : undefined
          }
        />
      </div>
      <NetFluxLegend legend={variant.legend} />
    </div>
  );
}

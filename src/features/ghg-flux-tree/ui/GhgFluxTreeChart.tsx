import { useState } from "react";
import { CaretDownIcon, CaretRightIcon } from "@phosphor-icons/react";
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatTick, niceTicks } from "@/src/shared/lib/chart-ticks";
import { cn } from "@/src/shared/lib/cn";
import { useTranslation } from "@/src/shared/lib/i18n";
import { lgmsClassShortLabel } from "@/src/shared/lib/lgms-classes";
import { formatSigned } from "@/src/shared/lib/number-format";
import { Button } from "@/src/shared/ui/coss/button";
import { FLUX_TOOLTIP_WIDTH, FluxTooltip } from "@/src/shared/ui/FluxTooltip";
import { LgmsClassInfo } from "@/src/shared/ui/LgmsClassInfo";
import type { FluxMeasure } from "@/src/shared/lib/flux-tooltip";

import { nodeLabel, singleSidedLabel, type FluxRow } from "../model/hierarchy";
import {
  EMISSIONS_COLOR,
  NET_TICK_COLOR,
  REMOVALS_COLOR,
  ZERO_LINE_COLOR,
  netFluxColor,
} from "../model/palette";
import { fluxTreeTooltipModel } from "../model/tree-tooltip";
import {
  AXIS_FONT_SIZE,
  AXIS_HEIGHT,
  BAR_SIZE,
  NODE_INFO_ICON_SIZE,
  PLOT_MARGIN_X,
  PLOT_MIN_WIDTH,
  ROW_HEIGHT,
  TREE_COLUMN_MAX_WIDTH,
} from "./tree-chart-constants";

interface PlotRow {
  id: string;
  avgEmissions: number | null;
  avgRemovals: number | null;
  net: number | null;
}

/**
 * Bar geometry recharts hands a custom `shape`, plus the row it belongs to.
 * `x`/`width` are in pixels; with `stackOffset="sign"` a positive bar starts at
 * the zero pixel and a negative one ends there, which is what lets the shape
 * recover the scale without measuring the container.
 */
interface ShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: PlotRow;
  side: "emissions" | "removals";
}

/** Which bar draws the net tick — the side that actually has a value. */
function tickCarrier(row: PlotRow): "emissions" | "removals" | null {
  if (row.avgEmissions != null && row.avgEmissions !== 0) return "emissions";
  if (row.avgRemovals != null && row.avgRemovals !== 0) return "removals";
  return null;
}

/**
 * A gross bar, plus the net tick when this is the row's carrier side.
 *
 * Two recharts details drive this. First, in a sign stack `x` is the *zero*
 * pixel for both signs and `width` carries the direction — a negative bar comes
 * through with a negative width (an SVG `rect` would silently render nothing),
 * so the geometry has to be normalised before use. Second, that same signed
 * width recovers the scale (`|width| / |value|` px per unit), which is what lets
 * the tick be placed exactly without separately measuring the container.
 */
function GrossBar({ x, y, width, height, payload, side }: ShapeProps) {
  if (x == null || y == null || width == null || height == null || !payload) {
    return null;
  }

  const fill = side === "emissions" ? EMISSIONS_COLOR : REMOVALS_COLOR;
  const value =
    side === "emissions" ? payload.avgEmissions : payload.avgRemovals;
  const span = Math.abs(width);
  const hasBar = value != null && value !== 0 && span > 0;
  const left = Math.min(x, x + width);

  let tickX: number | null = null;
  if (tickCarrier(payload) === side && payload.net != null && hasBar) {
    // `x` is the zero pixel regardless of sign.
    tickX = x + payload.net * (span / Math.abs(value));
  }

  return (
    <g>
      {hasBar && (
        <rect x={left} y={y} width={span} height={height} fill={fill} />
      )}
      {tickX != null && (
        <rect
          x={tickX - 1.5}
          y={y - 3}
          width={3}
          height={height + 6}
          fill={NET_TICK_COLOR}
        />
      )}
    </g>
  );
}

function TreeLabel({
  row,
  onToggle,
}: {
  row: FluxRow;
  onToggle: (nodeId: string) => void;
}) {
  const { t } = useTranslation();
  const isRoot = row.depth === 0;
  const Caret = row.expanded ? CaretDownIcon : CaretRightIcon;
  // The root is always open in the design — it carries an info icon, not a
  // caret — so only descendants get a disclosure control.
  const showCaret = row.hasChildren && !isRoot;
  const name = nodeLabel(row.node);
  const displayLabel = lgmsClassShortLabel(row.node.id, name);

  return (
    <div
      className="flex shrink-0 items-center gap-1 pr-2"
      style={{ height: `${ROW_HEIGHT}px`, paddingLeft: `${row.depth * 16}px` }}
    >
      {showCaret ? (
        <Button
          size="icon-xs"
          variant="ghost"
          className="h-4 min-h-4 w-4 min-w-4 shrink-0 bg-transparent p-0 text-[#656E7B] hover:bg-transparent hover:text-[#172B7A]"
          onClick={() => onToggle(row.node.id)}
          aria-expanded={row.expanded}
          aria-label={
            row.expanded
              ? t("disclosure.collapse", { name })
              : t("disclosure.expand", { name })
          }
        >
          <Caret size={12} weight="fill" />
        </Button>
      ) : (
        <div className="w-3 shrink-0" />
      )}
      <span
        className={cn(
          "min-w-0 flex-[0_1_auto] font-sans leading-[1.25]",
          isRoot ? "text-[14px] text-[#172B7A]" : "text-[12px] text-[#282D33]",
          isRoot || row.hasChildren ? "font-medium" : "font-normal"
        )}
        title={name}
      >
        {displayLabel}
      </span>
      <LgmsClassInfo
        classId={row.node.id}
        label={name}
        size={NODE_INFO_ICON_SIZE}
      />
    </div>
  );
}

function ValueCell({ row }: { row: FluxRow }) {
  const isRoot = row.depth === 0;
  const isCategory = row.hasChildren && !isRoot;

  return (
    <div
      className="flex shrink-0 flex-col items-end justify-center pl-3"
      style={{ height: `${ROW_HEIGHT}px` }}
    >
      <span
        className={cn(
          "font-sans tabular-nums",
          isRoot ? "text-[14px] text-[#172B7A]" : "text-[12px] text-[#282D33]",
          isRoot || isCategory ? "font-medium" : "font-normal"
        )}
      >
        {row.net == null ? "—" : formatSigned(row.net)}
      </span>
    </div>
  );
}

/** Gap between the tooltip's right edge and the plot column. */
const TOOLTIP_GAP = 8;

/**
 * Bar-hover tooltip: the category as heading, then its lines per
 * `fluxTreeTooltipModel`, in the same shared panel the time series uses.
 */
export function TreeTooltipContent({
  active,
  payload,
  rows,
  measure,
}: {
  active?: boolean;
  payload?: Array<{ payload: PlotRow }>;
  rows: FluxRow[];
  measure: FluxMeasure;
}) {
  if (!active || !payload?.length) return null;
  const index = rows.findIndex((r) => r.node.id === payload[0].payload.id);
  if (index < 0) return null;
  const row = rows[index];
  const { rows: lines, total } = fluxTreeTooltipModel(row, measure);
  return (
    <div
      className="pointer-events-none absolute z-[1]"
      style={{
        top: `${AXIS_HEIGHT + index * ROW_HEIGHT}px`,
        left: `max(0px, calc(100% - ${FLUX_TOOLTIP_WIDTH + TOOLTIP_GAP}px))`,
        width: `min(${FLUX_TOOLTIP_WIDTH}px, 100%)`,
      }}
    >
      <FluxTooltip title={nodeLabel(row.node)} rows={lines} total={total} />
    </div>
  );
}

interface GhgFluxTreeChartProps {
  rows: FluxRow[];
  measure: FluxMeasure;
  onToggle: (nodeId: string) => void;
}

/**
 * The design's hierarchical diverging bar chart: an indented collapsible tree,
 * a shared value scale with its axis on top, and a right-hand value column.
 */
export function GhgFluxTreeChart({
  rows,
  measure,
  onToggle,
}: GhgFluxTreeChartProps) {
  const { t } = useTranslation();
  const plotRows: PlotRow[] = rows.map((row) => ({
    id: row.node.id,
    avgEmissions: row.node.avgEmissions,
    avgRemovals: row.node.avgRemovals,
    net: row.net,
  }));

  // Domain from whichever values the active measure actually draws, padded so a
  // full-length bar doesn't touch the plot edge.
  const drawn =
    measure === "net"
      ? plotRows.map((r) => r.net ?? 0)
      : plotRows.flatMap((r) => [r.avgEmissions ?? 0, r.avgRemovals ?? 0]);
  const rawMax = Math.max(0, ...drawn);
  const rawMin = Math.min(0, ...drawn);
  const pad = Math.max(rawMax - rawMin, 1) * 0.04;
  const domain: [number, number] = [rawMin - pad, rawMax + pad];
  const ticks = niceTicks(domain);
  const zeroFraction = (0 - domain[0]) / (domain[1] - domain[0]);

  const height = AXIS_HEIGHT + rows.length * ROW_HEIGHT;

  // recharts renders the hover tooltip into the label column. State, not a
  // ref, so the element reaching `<Tooltip portal>` re-renders the chart.
  const [labelColumn, setLabelColumn] = useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full items-start">
      {/* Tree column */}
      <div
        className="relative flex min-w-0 flex-[1_1_0] flex-col"
        style={{ maxWidth: `${TREE_COLUMN_MAX_WIDTH}px` }}
        ref={setLabelColumn}
      >
        <div style={{ height: `${AXIS_HEIGHT}px` }} />
        {rows.map((row) => (
          <TreeLabel key={row.node.id} row={row} onToggle={onToggle} />
        ))}
      </div>

      {/* Plot column */}
      <div
        className="relative flex-1 [&_.recharts-cartesian-axis-tick-value]:[font-size:11px]"
        style={{ minWidth: `${PLOT_MIN_WIDTH}px` }}
      >
        <ResponsiveContainer width="100%" height={height}>
          <BarChart
            data={plotRows}
            layout="vertical"
            stackOffset="sign"
            margin={{
              top: 0,
              right: PLOT_MARGIN_X,
              bottom: 0,
              left: PLOT_MARGIN_X,
            }}
          >
            <XAxis
              type="number"
              orientation="top"
              domain={domain}
              ticks={ticks}
              interval={0}
              tickFormatter={formatTick}
              height={AXIS_HEIGHT}
              tickLine={false}
              axisLine={{ stroke: "#E7EBF5" }}
              tick={{ fontSize: AXIS_FONT_SIZE, fill: "#9AA0AB" }}
            />
            <YAxis type="category" dataKey="id" hide />
            <ReferenceLine x={0} stroke={ZERO_LINE_COLOR} strokeWidth={1} />
            <Tooltip
              cursor={{ fill: "rgba(0, 0, 0, 0.08)" }}
              portal={labelColumn}
              content={<TreeTooltipContent rows={rows} measure={measure} />}
            />
            {measure === "net" ? (
              <Bar dataKey="net" barSize={BAR_SIZE} isAnimationActive={false}>
                {plotRows.map((row) => (
                  <Cell key={row.id} fill={netFluxColor(row.net)} />
                ))}
              </Bar>
            ) : (
              <>
                <Bar
                  dataKey="avgRemovals"
                  stackId="flux"
                  barSize={BAR_SIZE}
                  isAnimationActive={false}
                  shape={<GrossBar side="removals" />}
                />
                <Bar
                  dataKey="avgEmissions"
                  stackId="flux"
                  barSize={BAR_SIZE}
                  isAnimationActive={false}
                  shape={<GrossBar side="emissions" />}
                />
              </>
            )}
          </BarChart>
        </ResponsiveContainer>

        {/* `n/a` markers sit on the empty side of zero for single-sided rows.
            Positioned off the same domain the axis uses, so they track it. */}
        {measure === "gross" &&
          rows.map((row, index) => {
            const single = singleSidedLabel(row.node);
            if (!single) return null;
            const onRight = single === "removals only";
            return (
              <span
                key={row.node.id}
                className="pointer-events-none absolute flex items-center font-mono text-[9px] text-[#9AA0AB]"
                style={{
                  top: `${AXIS_HEIGHT + index * ROW_HEIGHT}px`,
                  height: `${ROW_HEIGHT}px`,
                  left: `calc(${PLOT_MARGIN_X}px + ${zeroFraction} * (100% - ${
                    PLOT_MARGIN_X * 2
                  }px))`,
                  transform: onRight
                    ? "translateX(6px)"
                    : "translateX(-6px) translateX(-100%)",
                }}
              >
                {t("analysis.flux.notApplicable")}
              </span>
            );
          })}
      </div>

      {/* Value column */}
      <div className="flex shrink-0 flex-col">
        <div
          className="flex items-center justify-end pl-3"
          style={{ height: `${AXIS_HEIGHT}px` }}
        >
          <span className="font-mono text-[10px] whitespace-nowrap text-[#9AA0AB]">
            {t("analysis.flux.unit")}
          </span>
        </div>
        {rows.map((row) => (
          <ValueCell key={row.node.id} row={row} />
        ))}
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import useInsightStore from "@/app/store/insightStore";
import useChatStore from "@/app/store/chatStore";
import {
  insightTitle,
  orderInsightsForPager,
  type InsightWidget,
} from "@/src/entities/insight";
import {
  collapseNetFluxSiblings,
  useNetFluxDetailSelection,
} from "@/src/features/net-flux";

interface Datum {
  label: string;
  value: number;
}

function humanizeAxis(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/_/g, " ").trim();
  if (!cleaned) return undefined;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function formatCompact(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function extractSeries(widget: InsightWidget): {
  kind: "histogram" | "bars";
  items: Datum[];
  total: number;
  unitLabel?: string;
} {
  const raw = widget.data;
  if (!Array.isArray(raw) || raw.length === 0) {
    return { kind: "bars", items: [], total: 0 };
  }

  const rows = raw.filter(
    (r): r is Record<string, unknown> => !!r && typeof r === "object"
  );
  if (rows.length === 0) return { kind: "bars", items: [], total: 0 };

  const sample = rows[0];
  const keys = Object.keys(sample);

  const labelKey =
    (widget.xAxis && widget.xAxis in sample ? widget.xAxis : undefined) ??
    keys.find((k) => typeof sample[k] === "string") ??
    keys[0];

  const numericKeys = (
    widget.seriesFields && widget.seriesFields.length > 0
      ? widget.seriesFields
      : widget.yAxis && widget.yAxis in sample
        ? [widget.yAxis]
        : keys.filter((k) => k !== labelKey && typeof sample[k] === "number")
  ).filter((k) => k in sample);

  const items: Datum[] = [];
  for (const row of rows) {
    const label = String(row[labelKey] ?? "").trim();
    if (!label) continue;
    let val = 0;
    for (const nk of numericKeys) {
      const v = Number(row[nk]);
      if (Number.isFinite(v)) val += v;
    }
    if (numericKeys.length === 0) {
      const firstNum = keys
        .map((k) => Number(row[k]))
        .find((v) => Number.isFinite(v));
      val = firstNum ?? 0;
    }
    items.push({ label, value: val });
  }

  const total = items.reduce((acc, d) => acc + Math.max(0, d.value), 0);

  // Use vertical sparkline histogram for time-series / sequential data
  const looksSequential =
    widget.type === "line" ||
    widget.type === "area" ||
    widget.type === "stacked-bar" ||
    widget.type === "stacked-bar-with-line" ||
    (items.length > 8 && items.every((d) => /^\d{4}/.test(d.label)));

  if (looksSequential) {
    return {
      kind: "histogram",
      items,
      total,
      unitLabel: widget.yAxis || undefined,
    };
  }

  // Sort descending for clean Felt-style categorical ranking
  const sorted = [...items].sort((a, b) => b.value - a.value).slice(0, 8);
  return {
    kind: "bars",
    items: sorted,
    total,
    unitLabel: widget.yAxis || undefined,
  };
}

/**
 * Super minimalistic Felt-style data visualization panel embedded in the
 * left Layers sidebar ("Insights" tab).
 */
export function FeltInsightsView() {
  const allInsights = useInsightStore((s) => s.insights);
  const isGeneratingInsight = useChatStore((s) => s.isGeneratingInsight);
  const netFluxDetail = useNetFluxDetailSelection();

  const insights = useMemo(
    () =>
      orderInsightsForPager(
        collapseNetFluxSiblings(allInsights, netFluxDetail)
      ),
    [allInsights, netFluxDetail]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  if (isGeneratingInsight && insights.length === 0) {
    return <div className="ax-insights-empty">Generating insight…</div>;
  }

  if (insights.length === 0) {
    return (
      <div className="ax-insights-empty">
        No insights yet. Ask Horizon about a region or dataset to visualize
        metrics here.
      </div>
    );
  }

  const safeIdx = Math.min(activeIdx, insights.length - 1);
  const widget = insights[safeIdx];
  const title = insightTitle(widget);
  const { kind, items, total, unitLabel } = extractSeries(widget);
  const maxVal = items.reduce((m, d) => Math.max(m, Math.abs(d.value)), 0) || 1;
  const isPie = widget.type === "pie";

  return (
    <div className="ax-insights-wrap">
      {/* Header + subtle pager */}
      <div className="ax-insights-head">
        <div className="ax-insights-head-row">
          <span className="ax-insights-title">{title}</span>
          {insights.length > 1 && (
            <div className="ax-insights-pager">
              <button
                type="button"
                className="ax-tree-action"
                aria-label="Previous insight"
                onClick={() =>
                  setActiveIdx(
                    (i) => (i - 1 + insights.length) % insights.length
                  )
                }
              >
                <CaretLeftIcon size={11} />
              </button>
              <span className="ax-insights-page-num">
                {safeIdx + 1}/{insights.length}
              </span>
              <button
                type="button"
                className="ax-tree-action"
                aria-label="Next insight"
                onClick={() => setActiveIdx((i) => (i + 1) % insights.length)}
              >
                <CaretRightIcon size={11} />
              </button>
            </div>
          )}
        </div>
        {widget.datasetName && (
          <span className="ax-insights-source" title={widget.datasetName}>
            SOURCE: {widget.datasetName}
          </span>
        )}
      </div>

      {/* Minimalistic visualization */}
      {items.length === 0 ? (
        <div className="ax-insights-empty" style={{ padding: "8px 0" }}>
          {widget.description || "Summary available in conversation."}
        </div>
      ) : kind === "histogram" ? (
        <div>
          <div className="ax-insights-section-label">
            <span>{humanizeAxis(unitLabel) || "Distribution"}</span>
            <span
              style={{
                fontFamily: "var(--font-mono, monospace)",
                color:
                  hoveredBar !== null ? "var(--gui-primary)" : "var(--gui-fg)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {hoveredBar !== null && items[hoveredBar]
                ? `${items[hoveredBar].label}: ${formatCompact(items[hoveredBar].value)}`
                : formatCompact(total)}
            </span>
          </div>
          <div
            className="ax-spark-bars"
            onMouseLeave={() => setHoveredBar(null)}
          >
            {items.map((d, i) => {
              const pct = Math.max(
                4,
                Math.round((Math.abs(d.value) / maxVal) * 100)
              );
              return (
                <div
                  key={`${d.label}-${i}`}
                  className={
                    hoveredBar === i
                      ? "ax-spark-bar is-hovered"
                      : "ax-spark-bar"
                  }
                  style={{ height: `${pct}%` }}
                  title={`${d.label}: ${formatCompact(d.value)}`}
                  onMouseEnter={() => setHoveredBar(i)}
                />
              );
            })}
          </div>
          <div className="ax-spark-axis">
            <span>{items[0]?.label}</span>
            <span>{items[items.length - 1]?.label}</span>
          </div>
        </div>
      ) : (
        <div>
          <div className="ax-insights-section-label">
            <span>{humanizeAxis(widget.xAxis) || "Breakdown"}</span>
            {total > 0 && (
              <span
                style={{
                  fontFamily: "var(--font-mono, monospace)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {formatCompact(total)}
              </span>
            )}
          </div>
          <div className="ax-hairline-list">
            {items.map((d, i) => {
              const widthPct = Math.max(
                2,
                Math.round((Math.abs(d.value) / maxVal) * 100)
              );
              const pctOfTotal =
                isPie && total > 0 ? Math.round((d.value / total) * 100) : null;
              return (
                <div key={`${d.label}-${i}`} className="ax-hairline-row">
                  <div className="ax-hairline-top">
                    <span className="ax-hairline-name" title={d.label}>
                      {d.label}
                    </span>
                    <span className="ax-hairline-val">
                      {pctOfTotal !== null
                        ? `${pctOfTotal < 1 && d.value > 0 ? "<1" : pctOfTotal}%`
                        : formatCompact(d.value)}
                    </span>
                  </div>
                  <div className="ax-hairline-track">
                    <div
                      className="ax-hairline-fill"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default FeltInsightsView;

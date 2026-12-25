import { Fragment, useMemo, useState, type ReactNode } from "react";
import {
  ArrowArcLeftIcon,
  ArrowArcRightIcon,
  CaretLeftIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";

import { CATALOG_CARD_WIDTH_PX } from "@/src/shared/lib/exploration-layout/exploration-layout";
import InsightCaption from "@/app/components/InsightCaption";
import InsightChartPills from "@/app/components/InsightChartPills";
import WidgetMessage from "@/app/components/WidgetMessage";
import { describeCanopyThreshold } from "@/src/shared/lib/format-canopy-threshold/format-canopy-threshold";
import { yearParam } from "@/src/shared/lib/format-year-range/format-year-range";
import {
  collapseNetFluxRollups,
  netFluxRollups,
  useNetFluxDetail,
} from "@/src/features/net-flux";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { WidgetIconComponent } from "@/app/utils/widgetIcons";
import type {
  AnalysisInputs,
  InsightVerification,
} from "@/src/entities/insight";
import type { InsightWidget } from "@/src/entities/insight";

import type { InsightGroupItem } from "../lib/insight-groups";

/**
 * Building blocks shared by the Analyses pane's card lists (stored insights,
 * live widgets, curated analyses): the card thumbnail and badge, and the
 * detail view that pages through charts. Kept out of `insights-panel.tsx` so
 * each list can compose them without importing the panel itself.
 */

export const INSIGHT_LABEL_COLOR = "#0049AA";
export const INSIGHT_SELECTED_BG = "rgba(0, 73, 170, 0.06)";

export function InsightThumbnail({ type }: { type: InsightWidget["type"] }) {
  const Icon = WidgetIconComponent[type];
  return (
    <div className="flex h-full w-full items-center justify-center bg-[var(--zeno-primary-25)]">
      <Icon size={28} color={INSIGHT_LABEL_COLOR} weight="thin" />
    </div>
  );
}

/** "13 Oct 2026" for an ISO timestamp; "" when there is none. */
export function formatGeneratedAt(createdAt: string): string {
  if (!createdAt) return "";
  const date = new Date(createdAt);
  return Number.isNaN(date.getTime()) ? "" : format(date, "d MMM yyyy");
}

/** Areas the panel names before the rest collapse into "and N more". */
const PANEL_AREA_LIMIT = 5;

/**
 * The detail view's "What was analyzed" panel: the inputs the backend
 * recorded for this analysis, and when it ran. Read-only: the map is not
 * moved and nothing re-runs from here.
 */
export function AnalyzedInputsPanel({
  inputs,
  createdAt,
}: {
  inputs: AnalysisInputs;
  /** The stored insight's timestamp; "" when unknown (the Run row is left out). */
  createdAt: string;
}) {
  const { t } = useTranslation();
  const run = formatGeneratedAt(createdAt);
  const rows: [term: string, values: string[]][] = [];
  if (inputs.recorded) {
    const names = inputs.areas.map((area) => area.name);
    const more = names.length - PANEL_AREA_LIMIT;
    rows.push(
      [
        "Area",
        [
          ...names.slice(0, PANEL_AREA_LIMIT),
          ...(more > 0 ? [`and ${more} more`] : []),
        ],
      ],
      ["Dataset", inputs.datasets.map((dataset) => dataset.name)],
      ["Canopy density", inputs.canopyCover.map(describeCanopyThreshold)],
      [
        "Years of data",
        inputs.years.map((years) => yearParam(years.start, years.end).value),
      ]
    );
  }
  if (run) rows.push(["Run", [run]]);
  const shown = rows.filter(([, values]) => values.length > 0);

  return (
    <section
      aria-label="What was analyzed"
      className="rounded-[6px] border border-[#DDE2F5] bg-[var(--zeno-primary-25)] px-[14px] py-3 text-xs leading-4 text-neutral-700"
    >
      <p className="mb-2 font-mono text-[10px] tracking-[0.03em] text-neutral-500">
        WHAT WAS ANALYZED
      </p>
      {!inputs.recorded && (
        <p className={shown.length > 0 ? "mb-2" : undefined}>
          {t("analysis.params.notRecorded")}
        </p>
      )}
      {shown.length > 0 && (
        <dl className="m-0 grid grid-cols-[96px_minmax(0,1fr)] gap-x-2 gap-y-1">
          {shown.map(([term, values]) => (
            <Fragment key={term}>
              <dt className="text-neutral-500">{term}</dt>
              <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                {values.map((value, i) => (
                  <p key={i}>{value}</p>
                ))}
              </dd>
            </Fragment>
          ))}
        </dl>
      )}
    </section>
  );
}

export function VerificationBadge({
  verification,
}: {
  verification: InsightVerification;
}) {
  // Panel-card badges reuse the workspace insight caption's styling (icon +
  // label) minus its "Learn more" link, so curated and AI-assisted analyses
  // read identically on the card and in the workspace.
  return (
    <InsightCaption
      curated={verification === "verified"}
      showLearnMore={false}
    />
  );
}

/**
 * Detail view for one analysis: pages through its own charts.
 */
export function InsightGroupDetail({
  group,
  onBack,
}: {
  group: InsightGroupItem;
  onBack: () => void;
}) {
  const [chartIndex, setChartIndex] = useState(0);
  const rollups = useMemo(() => netFluxRollups(group.widgets), [group.widgets]);
  const { selected } = useNetFluxDetail(group.id, rollups);
  const widgets = useMemo(
    () => collapseNetFluxRollups(group.widgets, selected?.id),
    [group.widgets, selected?.id]
  );
  // Switching DETAIL can shorten nothing here (the fold is 1-for-1), but a
  // group that reloads with fewer charts would strand the pager past the end.
  const index = Math.min(chartIndex, Math.max(widgets.length - 1, 0));
  const widget = widgets[index];

  return (
    <InsightDetail
      widgets={widgets}
      index={index}
      onIndexChange={setChartIndex}
      onBack={onBack}
      unit="chart"
      createdAt={group.createdAt}
      toolbar={
        widget ? (
          <InsightChartPills
            widget={widget}
            siblings={rollups}
            groupKey={group.id}
          />
        ) : null
      }
    />
  );
}

export function InsightDetail({
  widgets,
  index,
  onIndexChange,
  onBack,
  unit,
  createdAt,
  toolbar,
}: {
  widgets: InsightWidget[];
  index: number;
  onIndexChange: (index: number) => void;
  onBack: () => void;
  /** What prev/next steps through: sibling analyses, or one analysis's charts. */
  unit: "analysis" | "chart";
  /** When the analysis on show was stored; "" when unknown. */
  createdAt: string;
  /**
   * Per-chart controls for the chart on show, rendered above the card the way
   * the workspace shell does (`InsightChartPills`). The pane is the shell
   * here, so `WidgetMessage` is still mounted `inWorkspace`.
   */
  toolbar?: ReactNode;
}) {
  const widget = widgets[index];
  const total = widgets.length;
  const counter =
    unit === "analysis"
      ? `${index + 1} of ${total} available analyses`
      : `${index + 1} of ${total} charts in this analysis`;

  return (
    <div
      className="max-w-full shrink-0"
      style={{ width: `${CATALOG_CARD_WIDTH_PX}px` }}
    >
      <Button
        variant="ghost"
        size="xs"
        className="mb-2 px-1 text-[#656E7B]"
        onClick={onBack}
      >
        <CaretLeftIcon size={14} />
        Back to analyses
      </Button>

      {toolbar && <div className="mb-2">{toolbar}</div>}

      <WidgetMessage widget={widget} inWorkspace />

      {widget.analysisInputs && (
        <div className="mt-3">
          <AnalyzedInputsPanel
            inputs={widget.analysisInputs}
            createdAt={createdAt}
          />
        </div>
      )}

      {total > 1 && (
        <div className="mt-3 flex items-center justify-between">
          <Tooltip content={`Previous ${unit}`} openDelay={400}>
            <Button
              size="icon-xs"
              variant="ghost"
              className="border border-border"
              aria-label={`Previous ${unit}`}
              disabled={index === 0}
              onClick={() => onIndexChange(index - 1)}
            >
              <ArrowArcLeftIcon size={14} />
            </Button>
          </Tooltip>
          <span
            className="text-xs text-neutral-500 tabular-nums"
            aria-live="polite"
          >
            {counter}
          </span>
          <Tooltip content={`Next ${unit}`} openDelay={400}>
            <Button
              size="icon-xs"
              variant="ghost"
              className="border border-border"
              aria-label={`Next ${unit}`}
              disabled={index === total - 1}
              onClick={() => onIndexChange(index + 1)}
            >
              <ArrowArcRightIcon size={14} />
            </Button>
          </Tooltip>
        </div>
      )}
    </div>
  );
}

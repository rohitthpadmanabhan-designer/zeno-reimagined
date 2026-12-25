import { useRef, useState, useMemo } from "react";
import {
  MicroscopeIcon as Microscope,
  ArrowsOutIcon,
  ArrowSquareOutIcon,
  SparkleIcon,
  TableIcon,
  ChartBarIcon,
  CaretDownIcon,
} from "@phosphor-icons/react";
import { DatasetInfo } from "@/src/entities/dataset";
import InsightCaption from "./InsightCaption";
import InsightChartPills from "./InsightChartPills";
import {
  exportToAI,
  AI_PROVIDERS,
  type AIProvider,
} from "@/app/utils/exportToAI";
import { toaster } from "@/src/shared/ui/toaster";
import { AI_PROVIDER_ICONS } from "@/src/shared/ui/AIProviderIcons";
import { Tooltip } from "@/src/shared/ui/tooltip";
import TableWidget from "./widgets/TableWidget";
import DatasetCardWidget from "./widgets/DatasetCardWidget";
import { ImageryCard } from "./ImageryCard";
import type { ImageryCardData } from "@/app/utils/imagery";
import ChartWidget, { AXIS_FIT_TYPES } from "./widgets/ChartWidget";
import {
  fluxTreeTableProps,
  GhgFluxTreeBody,
  isFluxTreeWidget,
} from "@/src/features/ghg-flux-tree";
import { WidgetIcons } from "../utils/widgetIcons";
import { AddToDashboardToggle } from "@/src/features/dashboards";
import {
  curatedTableHeader,
  insightTitle,
  isCuratedWidget,
  showsWorking,
  soleDataset,
  withCuratedLabels,
  type InsightWidget,
  type TableRow,
} from "@/src/entities/insight";
import { useTranslation } from "@/src/shared/lib/i18n";
import { FluxChartInfo } from "@/src/shared/ui/FluxChartInfo";
import InsightProvenanceDrawer from "./InsightProvenanceDrawer";
import VisualizationDisclaimer from "@/src/shared/ui/VisualizationDisclaimer";
import WidgetErrorBoundary from "@/src/shared/ui/WidgetErrorBoundary";
import ScrollableTableWrapper from "@/src/shared/ui/ScrollableTableWrapper";
import { AnalysisInputsChips } from "./widgets/AnalysisParameters";
import DownloadMenu from "@/src/shared/ui/DownloadMenu";
import {
  csvFilename,
  exportChartImage,
} from "@/src/shared/lib/chart-export/export-chart-image";
import { downloadCsv, rowsToCsv } from "@/src/shared/lib/csv";
import { FLUX_UNIT_COLUMN_SUFFIX } from "@/src/shared/lib/units";
import {
  NetFluxChartBody,
  csvColumnName,
  deriveNetFluxVariant,
  isNetFluxWidget,
  netFluxCsvRows,
  netFluxTableProps,
  netFluxViewKey,
  useNetFluxView,
  type NetFluxVariant,
} from "@/src/features/net-flux";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { cn } from "@/src/shared/lib/cn";

interface WidgetMessageProps {
  widget: InsightWidget;
  inWorkspace?: boolean;
  /** The host dashboard card spans both columns — chart content adapts. */
  fullWidth?: boolean;
  /**
   * The dashboard export, a read-only document: no card edge, every table
   * row, and none of the card's controls.
   */
  print?: boolean;
}

/** Y-axis with the classic break squiggle — icon for the fit-axis toggle. */
function AxisBreakIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M7 1.5v3.5" />
      <path d="M4.5 7.5l5-2" />
      <path d="M4.5 10l5-2" />
      <path d="M7 11v1.5" />
    </svg>
  );
}

interface ChartBodyProps {
  netFluxVariant: NetFluxVariant | null | undefined;
  isFluxTree: boolean;
  displayWidget: InsightWidget;
  fitYAxis: boolean;
  expanded?: boolean;
  fullWidth?: boolean;
}

function ChartBody({
  netFluxVariant,
  isFluxTree,
  displayWidget,
  fitYAxis,
  expanded,
  fullWidth,
}: ChartBodyProps) {
  if (netFluxVariant) {
    return (
      <NetFluxChartBody
        widget={displayWidget}
        variant={netFluxVariant}
        fitYAxis={fitYAxis}
        expanded={expanded}
        fullWidth={fullWidth}
      />
    );
  }
  if (isFluxTree) {
    return <GhgFluxTreeBody widget={displayWidget} />;
  }
  return (
    <ChartWidget
      widget={displayWidget}
      fitYAxis={fitYAxis}
      expanded={expanded}
      fullWidth={fullWidth}
    />
  );
}

export default function WidgetMessage({
  widget,
  inWorkspace,
  fullWidth,
  print = false,
}: WidgetMessageProps) {
  const { t } = useTranslation();
  const title = insightTitle(widget);
  const [showAsTable, setShowAsTable] = useState(false);
  const [fitYAxis, setFitYAxis] = useState(false);
  const [exportingImage, setExportingImage] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const netFluxView = useNetFluxView(netFluxViewKey(widget));
  const isNetFlux = isNetFluxWidget(widget);
  const netFluxVariant = isNetFlux
    ? deriveNetFluxVariant(widget, netFluxView.measure)
    : null;
  const displayWidget: InsightWidget = useMemo(
    () =>
      netFluxVariant
        ? { ...widget, ...netFluxVariant }
        : withCuratedLabels(widget, t),
    [widget, netFluxVariant, t]
  );

  if (widget.type === "dataset-card") {
    return <DatasetCardWidget dataset={widget.data as DatasetInfo} />;
  }

  if (widget.type === "imagery-card") {
    return <ImageryCard imagery={widget.data as ImageryCardData} />;
  }

  const handleDownloadImage = async () => {
    if (!chartRef.current || exportingImage) return;
    setExportingImage(true);
    try {
      await exportChartImage(chartRef.current, widget.title);
    } catch (error) {
      console.error("Chart image export failed:", error);
      toaster.create({
        title: t("analysis.widget.imageFailed.title"),
        description: t("analysis.widget.imageFailed.description"),
        type: "error",
        duration: 4000,
      });
    } finally {
      setExportingImage(false);
    }
  };

  const handleDownloadCsv = () => {
    const data = isNetFlux
      ? netFluxCsvRows(widget, netFluxView.measure)
      : widget.data;
    if (!Array.isArray(data) || data.length === 0) return;
    const rows = data as Record<string, unknown>[];
    const rowKeys = Object.keys(rows[0]);
    const isFluxTree = isFluxTreeWidget(widget);
    const FLUX_TREE_VALUE_COLS = new Set(["avg_emissions", "avg_removals"]);
    const headers = isNetFlux
      ? rowKeys.map(csvColumnName)
      : isFluxTree
        ? rowKeys.map((k) =>
            FLUX_TREE_VALUE_COLS.has(k) ? `${k}_${FLUX_UNIT_COLUMN_SUFFIX}` : k
          )
        : rowKeys;
    downloadCsv(rowsToCsv(rows, headers, rowKeys), csvFilename(widget.title));
  };

  const handleExportToAI = (provider: AIProvider) => {
    const method = exportToAI(displayWidget, provider);
    if (method === "clipboard") {
      toaster.create({
        title: t("analysis.widget.promptCopied.title"),
        description: t("analysis.widget.promptCopied.description", {
          provider: AI_PROVIDERS[provider].label,
        }),
        type: "info",
        duration: 5000,
      });
    }
  };

  const chartTypes: InsightWidget["type"][] = [
    "bar",
    "stacked-bar",
    "grouped-bar",
    "line",
    "area",
    "pie",
    "scatter",
    "stacked-bar-with-line",
    "hierarchical-bar",
  ];
  const isChartType = chartTypes.includes(widget.type);
  const isFluxTree = isFluxTreeWidget(widget);
  const isCurated = isCuratedWidget(widget);
  const tableProps = netFluxVariant
    ? netFluxTableProps(netFluxVariant, widget.xAxis, netFluxView.measure)
    : isFluxTree
      ? fluxTreeTableProps()
      : isCurated
        ? { columnLabel: curatedTableHeader(displayWidget.seriesFields) }
        : undefined;
  const hasData =
    Array.isArray(displayWidget.data) && displayWidget.data.length > 0;
  const showDisclaimer = (isChartType || widget.type === "table") && hasData;
  const supportsAxisFit = AXIS_FIT_TYPES.has(widget.type);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md bg-[var(--zeno-neutral-100)]",
        print
          ? "border-none"
          : inWorkspace
            ? "border border-[#DDE2F5]"
            : "border border-blue-600"
      )}
    >
      {!inWorkspace && (
        <div
          className="flex items-center gap-2 px-4 py-3"
          style={{ background: "var(--lcl-gradient-light)" }}
        >
          {WidgetIcons[widget.type]}
          <h4
            className="m-0 min-w-0 truncate text-xs font-medium text-primary"
            title={title}
          >
            {title}
          </h4>
          {isNetFlux && <FluxChartInfo chart="overTime" />}
          {isFluxTree && <FluxChartInfo chart="average" />}
        </div>
      )}
      <div className={cn("flex flex-col gap-3 py-2", print ? "px-0" : "px-4")}>
        <InsightCaption
          curated={isCurated}
          dataset={soleDataset(widget.analysisInputs)}
        />
        {!inWorkspace && <InsightChartPills widget={widget} />}
        {!print && (
          <div className="flex flex-wrap items-center justify-start gap-2">
            {/* Segmented Chart / Table toggle */}
            {isChartType && hasData && (
              <div
                className="flex gap-0 overflow-hidden rounded-md border border-border"
                role="group"
                aria-label={t("analysis.widget.format")}
              >
                <Button
                  size="xs"
                  variant={!showAsTable ? "default" : "ghost"}
                  onClick={() => setShowAsTable(false)}
                  className="h-6 rounded-none font-medium"
                  aria-pressed={!showAsTable}
                >
                  <ChartBarIcon size={14} />
                  {t("analysis.widget.chart")}
                </Button>
                <Button
                  size="xs"
                  variant={showAsTable ? "default" : "ghost"}
                  onClick={() => setShowAsTable(true)}
                  className="h-6 rounded-none font-medium"
                  aria-pressed={showAsTable}
                >
                  <TableIcon size={14} />
                  {t("analysis.widget.table")}
                </Button>
              </div>
            )}
            {/* Fit y-axis to data */}
            {isChartType && hasData && supportsAxisFit && !showAsTable && (
              <Button
                size="xs"
                variant={fitYAxis ? "default" : "outline"}
                onClick={() => setFitYAxis((v) => !v)}
                className={cn(
                  "h-6 rounded-sm",
                  !fitYAxis && "text-[var(--zeno-neutral-500)]"
                )}
                aria-pressed={fitYAxis}
                title={t("analysis.widget.fitYAxis.tooltip")}
              >
                <AxisBreakIcon />
                {t("analysis.widget.fitYAxis")}
              </Button>
            )}
            {/* Show full-screen */}
            {isChartType && hasData && (
              <Button
                size="xs"
                variant="outline"
                onClick={() => setExpanded(true)}
                className="h-6 rounded-sm text-[var(--zeno-neutral-500)]"
              >
                <ArrowsOutIcon size={14} />
                {t("analysis.widget.fullScreen")}
              </Button>
            )}
          </div>
        )}
        {isChartType && !showAsTable && (
          <WidgetErrorBoundary fallbackTitle={t("analysis.error.chart")}>
            <div ref={chartRef}>
              <ChartBody
                netFluxVariant={netFluxVariant}
                isFluxTree={isFluxTree}
                displayWidget={displayWidget}
                fitYAxis={fitYAxis}
                fullWidth={fullWidth}
              />
            </div>
          </WidgetErrorBoundary>
        )}
        {isChartType && showAsTable && Array.isArray(displayWidget.data) && (
          <WidgetErrorBoundary fallbackTitle={t("analysis.error.table")}>
            <ScrollableTableWrapper>
              <TableWidget
                data={displayWidget.data as TableRow[]}
                caption={title}
                {...tableProps}
              />
            </ScrollableTableWrapper>
          </WidgetErrorBoundary>
        )}

        {widget.type === "table" && (
          <WidgetErrorBoundary fallbackTitle={t("analysis.error.table")}>
            {print ? (
              <TableWidget
                data={widget.data as TableRow[]}
                caption={title}
                {...tableProps}
                pageSize={Infinity}
                wrap
              />
            ) : (
              <ScrollableTableWrapper>
                <TableWidget
                  data={widget.data as TableRow[]}
                  caption={title}
                  {...tableProps}
                />
              </ScrollableTableWrapper>
            )}
          </WidgetErrorBoundary>
        )}
        {/* Bottom action row — provenance + download + continue in AI */}
        {(isChartType || widget.type === "table") && hasData && !print && (
          <div className="flex flex-wrap items-center justify-start gap-1">
            {showsWorking(widget) && (
              <Tooltip
                content={t("analysis.widget.showWorking.tooltip")}
                variant="dark"
                showArrow
                positioning={{ placement: "top" }}
                openDelay={300}
              >
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => setOpen(true)}
                  className={cn(
                    "h-6 rounded-sm text-[var(--zeno-neutral-500)]",
                    open && "border-blue-300 bg-blue-50 hover:bg-blue-100"
                  )}
                  aria-label={t("analysis.widget.showWorking.tooltip")}
                >
                  <Microscope size={12} />
                  {t("analysis.widget.showWorking")}
                </Button>
              </Tooltip>
            )}
            <DownloadMenu
              onCsv={handleDownloadCsv}
              onImage={
                isChartType && !showAsTable ? handleDownloadImage : undefined
              }
              loading={exportingImage}
            />
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    size="xs"
                    variant="outline"
                    className="h-6 rounded-sm px-2 text-[var(--zeno-neutral-500)]"
                    aria-label={t("analysis.widget.askAi")}
                  />
                }
              >
                <SparkleIcon size={10} />
                {t("analysis.widget.continueIn")}
                <CaretDownIcon size={10} />
              </MenuTrigger>
              <MenuPopup className="min-w-[140px]">
                {(Object.keys(AI_PROVIDERS) as AIProvider[]).map((provider) => {
                  const ProviderIcon = AI_PROVIDER_ICONS[provider];
                  return (
                    <MenuItem
                      key={provider}
                      onClick={() => handleExportToAI(provider)}
                      className="text-muted-foreground"
                      aria-label={t("analysis.widget.continueInProvider", {
                        provider: AI_PROVIDERS[provider].label,
                      })}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <span className="text-[var(--zeno-neutral-600)]">
                            <ProviderIcon size={14} />
                          </span>
                          {AI_PROVIDERS[provider].label}
                        </span>
                        <span className="text-[var(--zeno-neutral-600)]">
                          <ArrowSquareOutIcon size={11} />
                        </span>
                      </div>
                    </MenuItem>
                  );
                })}
              </MenuPopup>
            </Menu>
            {!inWorkspace && widget.insightId && (
              <AddToDashboardToggle insightId={widget.insightId} />
            )}
          </div>
        )}
        {showDisclaimer && !inWorkspace && !isCurated && (
          <VisualizationDisclaimer />
        )}
      </div>
      <InsightProvenanceDrawer
        isOpen={open}
        onClose={() => setOpen(false)}
        generation={widget.generation}
        title={widget.title}
      />
      {isChartType && (
        <Dialog open={expanded} onOpenChange={setExpanded}>
          <DialogPopup className="h-[90vh] max-h-[90vh] w-[95vw] max-w-[95vw] p-4 sm:max-w-[95vw]">
            <DialogHeader className="px-0 pt-0 pb-3">
              <div className="flex items-center gap-2">
                {WidgetIcons[widget.type]}
                <DialogTitle className="text-base font-medium">
                  {title}
                </DialogTitle>
              </div>
            </DialogHeader>
            <DialogPanel className="flex min-h-0 flex-col gap-6 overflow-auto px-0 pb-0 md:flex-row">
              <div className="min-w-0 flex-1">
                <WidgetErrorBoundary fallbackTitle={t("analysis.error.chart")}>
                  <ChartBody
                    netFluxVariant={netFluxVariant}
                    isFluxTree={isFluxTree}
                    displayWidget={displayWidget}
                    fitYAxis={fitYAxis}
                    expanded
                  />
                </WidgetErrorBoundary>
              </div>
              {(widget.description ||
                widget.analysisInputs ||
                widget.datasetName) && (
                <div className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-t border-border pt-4 pl-0 md:w-[300px] md:border-t-0 md:border-l md:pt-1 md:pl-5">
                  {widget.description && (
                    <div>
                      <h5 className="mb-1 text-xs font-semibold">
                        {t("analysis.widget.about")}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        {widget.description}
                      </p>
                    </div>
                  )}
                  {widget.analysisInputs && (
                    <div>
                      <h5 className="mb-2 text-xs font-semibold">
                        {t("analysis.params.toggle")}
                      </h5>
                      <AnalysisInputsChips inputs={widget.analysisInputs} />
                    </div>
                  )}
                  {widget.datasetName && (
                    <div>
                      <h5 className="mb-1 text-xs font-semibold">
                        {t("analysis.widget.dataset")}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        {widget.datasetName}
                      </p>
                    </div>
                  )}
                  {!isCurated && (
                    <div className="mt-auto">
                      <VisualizationDisclaimer />
                    </div>
                  )}
                </div>
              )}
            </DialogPanel>
          </DialogPopup>
        </Dialog>
      )}
    </div>
  );
}

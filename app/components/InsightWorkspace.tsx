import { useState, useEffect, useMemo } from "react";
import {
  CaretDownIcon,
  CaretUpIcon,
  ArrowArcLeftIcon,
  ArrowArcRightIcon,
  SpinnerGapIcon,
  ChartLineIcon,
} from "@phosphor-icons/react";
import useInsightStore from "@/app/store/insightStore";
import { insightTitle, orderInsightsForPager } from "@/src/entities/insight";
import useChatStore from "@/app/store/chatStore";
import WidgetMessage from "./WidgetMessage";
import { ChartCardSkeleton } from "@/src/shared/ui/ChartCardSkeleton";
import { Tooltip } from "@/src/shared/ui/tooltip";
import AnalysisParametersToggle, {
  AnalysisInputsChips,
} from "./widgets/AnalysisParameters";
import {
  collapseNetFluxSiblings,
  isNetFluxWidget,
  useNetFluxDetailSelection,
} from "@/src/features/net-flux";
import {
  FLUX_TREE_CARD_WIDTH,
  isFluxTreeWidget,
} from "@/src/features/ghg-flux-tree";
import InsightChartPills, { hasChartPills } from "./InsightChartPills";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import { useTranslation } from "@/src/shared/lib/i18n";
import { FluxChartInfo } from "@/src/shared/ui/FluxChartInfo";
import { Button } from "@/src/shared/ui/coss/button";
import { Progress } from "@/src/shared/ui/coss/progress";
import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import { cn } from "@/src/shared/lib/cn";

/**
 * Placeholder shown while the very first analysis is generating (no chart in
 * the store yet).
 */
function WorkspaceSkeleton() {
  return (
    <div
      {...tourAnchor(TOUR_ANCHORS.insightWorkspace)}
      className="pointer-events-all flex min-h-0 w-full flex-[0_1_auto] flex-col overflow-hidden rounded-[4px] border border-[#DDE2F5] bg-card"
    >
      {/* Indeterminate loading bar pinned to the top edge */}
      <Progress value={null} className="h-[3px] rounded-none bg-transparent" />

      {/* Title placeholder */}
      <div className="px-4 pt-4 pb-2">
        <Skeleton className="h-4 w-[55%] rounded-sm" />
      </div>

      {/* Summary lines placeholder */}
      <div className="flex flex-col gap-3 px-4 pb-3">
        <Skeleton className="h-3 w-full rounded-sm" />
        <Skeleton className="h-3 w-4/5 rounded-sm" />
      </div>

      {/* Toolbar + chart body placeholder, shared with the dashboard grid */}
      <ChartCardSkeleton />

      {/* Nav footer placeholder */}
      <div className="flex items-center justify-between px-4 py-2">
        <Skeleton className="size-8 rounded-md" />
        <Skeleton className="size-8 rounded-md" />
      </div>
    </div>
  );
}

export default function InsightWorkspace() {
  const { t } = useTranslation();
  const allInsights = useInsightStore((state) => state.insights);
  const netFluxDetail = useNetFluxDetailSelection();
  const insights = useMemo(
    () =>
      orderInsightsForPager(
        collapseNetFluxSiblings(allInsights, netFluxDetail)
      ),
    [allInsights, netFluxDetail]
  );
  const isGeneratingInsight = useChatStore(
    (state) => state.isGeneratingInsight
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const isCollapsed = useInsightStore((state) => state.isWorkspaceCollapsed);
  const setWorkspaceCollapsed = useInsightStore(
    (state) => state.setWorkspaceCollapsed
  );
  const setFocusedWidgetId = useInsightStore(
    (state) => state.setFocusedWidgetId
  );
  const [paramsExpanded, setParamsExpanded] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
  }, [insights.length]);

  const focusedWidgetId = insights[currentIndex]?.id ?? null;
  useEffect(() => {
    setFocusedWidgetId(focusedWidgetId);
  }, [focusedWidgetId, setFocusedWidgetId]);
  useEffect(
    () => () => {
      setFocusedWidgetId(null);
      setWorkspaceCollapsed(false);
    },
    [setFocusedWidgetId, setWorkspaceCollapsed]
  );

  const total = insights.length;
  if (total === 0) {
    if (!isGeneratingInsight) return null;
    return <WorkspaceSkeleton />;
  }

  const widget = insights[currentIndex];
  const title = insightTitle(widget);
  const isNetFlux = isNetFluxWidget(widget);
  const isFluxTree = isFluxTreeWidget(widget);
  const inputs = widget.analysisInputs;
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < total - 1;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (total <= 1) return;
    if (e.key === "ArrowLeft" && canGoPrev) {
      e.preventDefault();
      setCurrentIndex((i) => i - 1);
    } else if (e.key === "ArrowRight" && canGoNext) {
      e.preventDefault();
      setCurrentIndex((i) => i + 1);
    }
  };

  return (
    <div
      {...tourAnchor(TOUR_ANCHORS.insightWorkspace)}
      className={cn(
        "pointer-events-all flex min-h-0 w-full max-w-full flex-[0_1_auto] flex-col self-stretch overflow-y-auto rounded-[4px] border border-[#DDE2F5] bg-[var(--zeno-primary-50)] transition-[width] duration-150 ease-out md:max-w-[calc(100vw-2rem)] md:self-end",
        isFluxTree ? "md:w-(--flux-tree-w)" : "md:w-full"
      )}
      style={
        isFluxTree
          ? ({
              "--flux-tree-w": `${FLUX_TREE_CARD_WIDTH}px`,
            } as React.CSSProperties)
          : undefined
      }
      onKeyDown={handleKeyDown}
    >
      {/* Header — sticky so it never scrolls away */}
      <div className="sticky top-0 z-[1] flex h-7 items-center justify-between gap-2 border-b border-[#DDE2F5] bg-[var(--zeno-primary-50)] px-4 py-1.5">
        <div className="flex h-4 flex-nowrap items-center gap-2 overflow-hidden">
          <ChartLineIcon size={12} color="#0049AA" weight="thin" />
          <span className="font-mono text-[10px] leading-4 font-normal tracking-[0.03em] whitespace-nowrap text-muted-foreground">
            {t("analysis.card.label")}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {isGeneratingInsight && (
            <div className="flex items-center gap-1">
              <div className="animate-[spin_1s_steps(8,end)_infinite]">
                <SpinnerGapIcon size={12} className="text-muted-foreground" />
              </div>
              <span className="font-mono text-[10px] leading-4 tracking-[0.03em] whitespace-nowrap text-muted-foreground">
                {t("analysis.workspace.loading")}
              </span>
            </div>
          )}
          <Button
            size="icon-xs"
            variant="ghost"
            className="h-4 w-4 min-w-4 shrink-0 p-0 text-[#656E7B]"
            aria-label={
              isCollapsed
                ? t("analysis.workspace.expand")
                : t("analysis.workspace.collapse")
            }
            onClick={() => setWorkspaceCollapsed(!isCollapsed)}
          >
            {isCollapsed ? (
              <CaretDownIcon size={12} weight="bold" />
            ) : (
              <CaretUpIcon size={12} weight="bold" />
            )}
          </Button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          <div
            key={widget.id ?? currentIndex}
            className="motion-safe:animate-[fadeSlideIn_240ms_ease-out]"
          >
            {/* Title row */}
            <div className="flex items-start justify-between px-4 py-1">
              <div className="mr-2 flex min-w-0 flex-1 items-center gap-1.5">
                <h3
                  className="mb-0 min-w-0 truncate text-sm font-semibold text-primary"
                  title={title}
                >
                  {title}
                </h3>
                {isNetFlux && <FluxChartInfo chart="overTime" />}
                {isFluxTree && <FluxChartInfo chart="average" />}
              </div>
              {inputs && (
                <AnalysisParametersToggle
                  expanded={paramsExpanded}
                  onToggle={() => setParamsExpanded((v) => !v)}
                />
              )}
            </div>

            {inputs && paramsExpanded && (
              <div className="px-4 py-2">
                <AnalysisInputsChips inputs={inputs} />
              </div>
            )}

            {hasChartPills(widget) && (
              <div className="px-2 pb-2">
                <InsightChartPills widget={widget} showDivider />
              </div>
            )}

            <div className="px-2 pt-0 pb-2">
              <WidgetMessage widget={widget} inWorkspace />
            </div>
          </div>

          {total > 1 && (
            <div className="sticky bottom-0 z-[1] flex items-center justify-between border-t border-[#DDE2F5] bg-[var(--zeno-primary-50)] px-4 py-2">
              <Tooltip
                content={`${t("analysis.workspace.previous")} (←)`}
                openDelay={400}
              >
                <Button
                  size="icon-xs"
                  variant="ghost"
                  className="border border-border"
                  aria-label={t("analysis.workspace.previous")}
                  disabled={!canGoPrev}
                  onClick={() => setCurrentIndex((i) => i - 1)}
                >
                  <ArrowArcLeftIcon size={14} />
                </Button>
              </Tooltip>
              <span
                className="text-xs text-[var(--zeno-neutral-500)] tabular-nums"
                aria-live="polite"
              >
                {t("analysis.workspace.counter", {
                  index: currentIndex + 1,
                  total,
                })}
              </span>
              <Tooltip
                content={`${t("analysis.workspace.next")} (→)`}
                openDelay={400}
              >
                <Button
                  size="icon-xs"
                  variant="ghost"
                  className="border border-border"
                  aria-label={t("analysis.workspace.next")}
                  disabled={!canGoNext}
                  onClick={() => setCurrentIndex((i) => i + 1)}
                >
                  <ArrowArcRightIcon size={14} />
                </Button>
              </Tooltip>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChartLineIcon, XIcon } from "@phosphor-icons/react";
import { useShallow } from "zustand/react/shallow";

import { cn } from "@/src/shared/lib/cn";
import {
  getCatalogColumnMotionStyle,
  getCatalogColumnPanelClassName,
} from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import {
  CATALOG_CARD_WIDTH_PX,
  getCatalogLeftPx,
} from "@/src/shared/lib/exploration-layout/exploration-layout";
import { Button } from "@/src/shared/ui/coss/button";
import { Switch } from "@/src/shared/ui/coss/switch";
import {
  chartsToWidgets,
  resolveInsightTitle,
  widgetVerification,
  type InsightRecord,
} from "@/src/entities/insight";
// Deep imports (not the feature barrel) so the map's InsightsPanel doesn't pull
// the dashboards pages into its bundle, and so mounting the pane on a dashboard
// can't create a feature import cycle — matching how the app already reaches
// dashboards/ui (e.g. WidgetMessage → AddToDashboardToggle).
import {
  CurrentDashboardAnalysisTemplates,
  RemoveAnalysisDialog,
  useAddInsightToDashboard,
  useCurrentDashboardArea,
} from "@/src/features/dashboards";
import { useUserInsights } from "./use-user-insights";
import { CuratedInsightsList } from "./curated-insights-list";
import {
  formatGeneratedAt,
  INSIGHT_LABEL_COLOR,
  INSIGHT_SELECTED_BG,
  InsightDetail,
  InsightGroupDetail,
  InsightThumbnail,
  VerificationBadge,
} from "./insight-card-parts";
import {
  liveWidgetsToGroups,
  mergeGroupsById,
  partitionByVerification,
  recordToGroup,
  type InsightGroupItem,
} from "../lib/insight-groups";
import useChatStore from "@/app/store/chatStore";
import useInsightStore from "@/app/store/insightStore";
import useSidebarStore from "@/app/store/sidebarStore";
import useViewContextStore from "@/app/store/viewContextStore";
import type { InsightWidget } from "@/src/entities/insight";

import { CatalogCard } from "@/src/shared/ui/catalog-card/CatalogCard";

/** Matches the other exploration panels' enter & exit (slide from the left). */
const insightsPanelSlideTransition = {
  duration: 0.2,
  ease: "easeInOut",
} as const;

type InsightFilter = "conversation" | "verified" | "ai" | "templates";
/** The tabs that list analyses; Templates renders its own cards. */
type ListFilter = Exclude<InsightFilter, "templates">;

const INSIGHT_FILTERS: {
  id: InsightFilter;
  label: string;
  /** Offered only on a dashboard: a template builds a dashboard section. */
  dashboardOnly?: boolean;
}[] = [
  { id: "templates", label: "Templates", dashboardOnly: true },
  { id: "verified", label: "Source data" },
  { id: "ai", label: "AI-assisted" },
  { id: "conversation", label: "In this conversation" },
];

interface InsightCardItem {
  widget: InsightWidget;
  source: string;
  createdAt: string;
}

function recordToItems(record: InsightRecord): InsightCardItem[] {
  const curated = record.verification === "verified";
  return chartsToWidgets(record.charts, record.id, record.analysisInputs).map(
    (widget) => ({
      widget: {
        ...widget,
        title: resolveInsightTitle(record, widget.title),
        curated,
      },
      source: record.source ?? "",
      createdAt: record.createdAt,
    })
  );
}

function liveWidgetToItem(widget: InsightWidget): InsightCardItem {
  return {
    widget,
    source: widget.datasetName ?? "",
    createdAt: "",
  };
}

const itemId = (item: InsightCardItem): string =>
  item.widget.id ?? item.widget.title;

/** Concatenate lists, keeping the first occurrence of each chart id. */
function mergeById(...lists: InsightCardItem[][]): InsightCardItem[] {
  const seen = new Set<string>();
  const out: InsightCardItem[] = [];
  for (const list of lists) {
    for (const item of list) {
      const id = itemId(item);
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(item);
    }
  }
  return out;
}

function cardDescription(item: InsightCardItem): string {
  const parts = [item.source, formatGeneratedAt(item.createdAt)].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(" · ") : "Analysis";
}

function groupDescription(group: InsightGroupItem): string {
  const chartCount =
    group.widgets.length > 1 ? `${group.widgets.length} charts` : "";
  const parts = [
    group.source,
    formatGeneratedAt(group.createdAt),
    chartCount,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "Analysis";
}

/**
 * Left-column exploration panel listing the user's recent analyses as cards —
 * a sibling of `CatalogPanel` (datasets) and `AreasPanel` (areas), mutually
 * exclusive with them via `sidebarStore`. Data comes from the insights-history
 * feature slice + the live `insightStore`; "Show on map" drives the on-map
 * `InsightWorkspace` overlay.
 */
export function InsightsPanel() {
  const [picked, setPicked] = useState<InsightFilter | null>(null);
  const [areaScoped, setAreaScoped] = useState(true);
  const { insightsPanelOpen, setInsightsPanelOpen, isChatFullSize } =
    useSidebarStore();
  const isDashboard = useViewContextStore(
    (s) => s.viewContext?.page === "dashboard"
  );
  const filters = INSIGHT_FILTERS.filter(
    (f) => isDashboard || !f.dashboardOnly
  );
  const filter = filters.find((f) => f.id === picked)?.id ?? filters[0].id;
  const dashboardArea = useCurrentDashboardArea();
  const areaScopeReady = !!dashboardArea;

  const leftPx = getCatalogLeftPx(isChatFullSize);
  const compactSlide = !isChatFullSize;
  const showAreaToggle = isDashboard && filter === "ai";

  return (
    <AnimatePresence>
      {insightsPanelOpen && (
        <motion.div
          key="insights-panel"
          initial={compactSlide ? { opacity: 0, x: -16 } : false}
          animate={{ opacity: 1, x: 0 }}
          exit={compactSlide ? { opacity: 0, x: -16 } : { opacity: 0 }}
          transition={insightsPanelSlideTransition}
          style={getCatalogColumnMotionStyle(leftPx)}
        >
          <div className={getCatalogColumnPanelClassName(isChatFullSize)}>
            <InsightsPanelHeader onClose={() => setInsightsPanelOpen(false)} />
            <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden px-3 pt-4 pb-6">
              <div className="flex shrink-0 flex-wrap gap-1 overflow-hidden">
                {filters.map((f) => {
                  const isActive = filter === f.id;
                  return (
                    <Button
                      key={f.id}
                      variant="ghost"
                      className={cn(
                        "h-6 min-h-6 rounded-full border px-2 py-1 text-xs leading-4 font-normal",
                        isActive
                          ? "border-[var(--zeno-fg-link)] bg-[var(--zeno-fg-link)] text-white hover:bg-[var(--zeno-fg-link)]"
                          : "border-neutral-300 bg-neutral-300 text-foreground hover:bg-neutral-400"
                      )}
                      onClick={() => setPicked(f.id)}
                    >
                      {f.label}
                    </Button>
                  );
                })}
              </div>
              {showAreaToggle && (
                <label
                  className="flex shrink-0 cursor-pointer items-center gap-2"
                  data-panel="analyses"
                >
                  <Switch
                    checked={areaScoped && areaScopeReady}
                    disabled={!areaScopeReady}
                    onCheckedChange={(checked) => setAreaScoped(checked)}
                  />
                  <span className="font-sans text-xs text-[#656E7B]">
                    This area only
                  </span>
                </label>
              )}
              <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {filter === "templates" ? (
                  <CurrentDashboardAnalysisTemplates />
                ) : (
                  <InsightsList filter={filter} areaScoped={areaScoped} />
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function InsightsPanelHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="relative z-10 flex h-10 min-w-0 shrink-0 items-center justify-between overflow-hidden border-b border-[#E0E2E5] px-3 py-1">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
        <ChartLineIcon size={16} color={INSIGHT_LABEL_COLOR} />
        <span className="m-0 font-mono text-[10px] leading-4 font-normal tracking-[0.03em] text-[#656E7B] uppercase">
          Analyses
        </span>
      </div>
      <Button
        aria-label="Close insights panel"
        variant="ghost"
        size="icon-xs"
        className="h-4 min-h-4 w-4 min-w-4 p-0 text-[#656E7B]"
        onClick={onClose}
      >
        <XIcon size={12} />
      </Button>
    </div>
  );
}

function InsightsList({
  filter,
  areaScoped,
}: {
  filter: ListFilter;
  areaScoped: boolean;
}) {
  const currentThreadId = useChatStore((s) => s.currentThreadId);
  const liveWidgets = useInsightStore(useShallow((s) => s.insights));
  const isDashboard = useViewContextStore(
    (s) => s.viewContext?.page === "dashboard"
  );
  const dashboardArea = useCurrentDashboardArea();
  const aiScope = areaScoped && dashboardArea ? dashboardArea : undefined;
  const { insights: threadInsights } = useUserInsights({
    threadId: currentThreadId,
  });
  const { insights: allInsights } = useUserInsights(aiScope);
  const { curated: curatedInsights, aiGenerated: aiInsights } = useMemo(
    () => partitionByVerification(allInsights),
    [allInsights]
  );

  const groups = useMemo<InsightGroupItem[]>(() => {
    if (!isDashboard || filter === "verified") return [];
    if (filter === "ai") return aiInsights.map(recordToGroup);
    return mergeGroupsById(
      currentThreadId ? threadInsights.map(recordToGroup) : [],
      liveWidgetsToGroups(liveWidgets)
    );
  }, [
    isDashboard,
    filter,
    aiInsights,
    threadInsights,
    liveWidgets,
    currentThreadId,
  ]);

  const items = useMemo<InsightCardItem[]>(() => {
    if (isDashboard) return [];
    if (filter === "verified") return curatedInsights.flatMap(recordToItems);
    if (filter === "ai") return aiInsights.flatMap(recordToItems);
    return mergeById(
      currentThreadId ? threadInsights.flatMap(recordToItems) : [],
      liveWidgets.map(liveWidgetToItem)
    );
  }, [
    isDashboard,
    filter,
    curatedInsights,
    aiInsights,
    threadInsights,
    liveWidgets,
    currentThreadId,
  ]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (isDashboard) {
    if (filter === "verified") {
      return dashboardArea ? (
        <CuratedInsightsList area={dashboardArea} />
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          Loading this dashboard&apos;s area...
        </p>
      );
    }
    if (groups.length === 0) return <EmptyState filter={filter} />;
    const selectedGroup = groups.find((g) => g.id === selectedId);
    if (selectedGroup) {
      return (
        <InsightGroupDetail
          group={selectedGroup}
          onBack={() => setSelectedId(null)}
        />
      );
    }
    return (
      <>
        {groups.map((group) => (
          <InsightGroupCard
            key={group.id}
            group={group}
            onOpen={() => setSelectedId(group.id)}
          />
        ))}
      </>
    );
  }

  const selectedIndex = selectedId
    ? items.findIndex((i) => itemId(i) === selectedId)
    : -1;

  if (items.length === 0) return <EmptyState filter={filter} />;

  if (selectedIndex >= 0) {
    return (
      <InsightDetail
        widgets={items.map((i) => i.widget)}
        index={selectedIndex}
        onIndexChange={(i) => setSelectedId(itemId(items[i]))}
        onBack={() => setSelectedId(null)}
        unit="analysis"
        createdAt={items[selectedIndex].createdAt}
      />
    );
  }

  return (
    <>
      {items.map((item) => (
        <InsightCard
          key={itemId(item)}
          item={item}
          onOpen={() => setSelectedId(itemId(item))}
        />
      ))}
    </>
  );
}

function EmptyState({ filter }: { filter: ListFilter }) {
  const message =
    filter === "verified"
      ? "No analyses from source data yet. Open a dashboard to run one for its area."
      : filter === "ai"
        ? "No AI-assisted analyses yet. Ask the assistant to analyse an area."
        : "No analyses in this conversation yet. Ask the assistant to analyse an area, or generate one from a dataset and area.";
  return <p className="mt-4 text-sm text-muted-foreground">{message}</p>;
}

function InsightGroupCard({
  group,
  onOpen,
}: {
  group: InsightGroupItem;
  onOpen: () => void;
}) {
  const insight = useAddInsightToDashboard(group.addableInsightId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const title = group.title;

  return (
    <div
      className="max-w-full shrink-0"
      style={{ width: `${CATALOG_CARD_WIDTH_PX}px` }}
    >
      <CatalogCard
        thumbnail={<InsightThumbnail type={group.widgets[0]?.type ?? "bar"} />}
        typeLabel="ANALYSIS"
        typeLabelColor={INSIGHT_LABEL_COLOR}
        title={title}
        description={groupDescription(group)}
        selected={insight.added}
        selectedBg={INSIGHT_SELECTED_BG}
        showOnMap={insight.added}
        onShowOnMapChange={() =>
          insight.removeNeedsConfirm ? setConfirmOpen(true) : insight.toggle()
        }
        toggleLabel={insight.added ? "On dashboard" : "Add to dashboard"}
        toggleAriaLabel={
          insight.added
            ? `Remove ${title} from dashboard`
            : `Add ${title} to dashboard`
        }
        toggleDisabled={!insight.addable || insight.pending}
        dataPanel="analyses"
        onInfoClick={onOpen}
        infoTooltip="View analysis"
        badge={<VerificationBadge verification={group.verification} />}
      />
      <RemoveAnalysisDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        customized
        onConfirm={insight.toggle}
      />
    </div>
  );
}

/** Map-surface card: one chart, toggled onto the map workspace. */
function InsightCard({
  item,
  onOpen,
}: {
  item: InsightCardItem;
  onOpen: () => void;
}) {
  const widgetId = item.widget.id;
  const shown = useInsightStore(
    useShallow((s) => !!widgetId && s.insights.some((i) => i.id === widgetId))
  );
  const addInsight = useInsightStore((s) => s.addInsight);
  const removeInsight = useInsightStore((s) => s.removeInsight);
  const title = item.widget.title;

  const handleToggle = (checked: boolean) => {
    if (!widgetId) return;
    if (checked) addInsight(item.widget);
    else removeInsight(widgetId);
  };

  return (
    <div
      className="max-w-full shrink-0"
      style={{ width: `${CATALOG_CARD_WIDTH_PX}px` }}
    >
      <CatalogCard
        thumbnail={<InsightThumbnail type={item.widget.type} />}
        typeLabel="ANALYSIS"
        typeLabelColor={INSIGHT_LABEL_COLOR}
        title={title}
        description={cardDescription(item)}
        selected={shown}
        selectedBg={INSIGHT_SELECTED_BG}
        showOnMap={shown}
        onShowOnMapChange={handleToggle}
        dataPanel="analyses"
        onInfoClick={onOpen}
        infoTooltip="View analysis"
        badge={
          <VerificationBadge verification={widgetVerification(item.widget)} />
        }
      />
    </div>
  );
}

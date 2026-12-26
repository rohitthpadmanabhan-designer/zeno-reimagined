import { useParams } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import { useEffect, type CSSProperties } from "react";

import { Spinner } from "@/src/shared/ui/coss/spinner";
import ChatPanel from "@/app/ChatPanel";
import { getDashboardContentLeftPx } from "@/src/shared/lib/exploration-layout/exploration-layout";
import useAgentProfileStore from "@/app/store/agentProfileStore";
import useAuthStore from "@/app/store/authStore";
import useSidebarStore from "@/app/store/sidebarStore";
import useViewContextStore from "@/app/store/viewContextStore";
import usePinnedHeader from "../hooks/usePinnedHeader";
import { hasDashboardContent } from "../lib/widgets";
import { useDashboard } from "./dashboardQueries";
import { usePendingInsightWidgets } from "./usePendingInsightWidget";
import DashboardBreadcrumb from "./DashboardBreadcrumb";
import DashboardEmptyStateHero from "./DashboardEmptyStateHero";
import DashboardFooter from "./DashboardFooter";
import DashboardHeader from "./DashboardHeader";
import DashboardPinnedHeader from "./DashboardPinnedHeader";
import DashboardWidgetsGrid from "./DashboardWidgetsGrid";
import { HERO_BAND_STYLE } from "./heroGrid";
import WeeklyAlertsStrip from "./WeeklyAlertsStrip";

export default function DashboardDetailPage() {
  const { t } = useTranslation();
  const params = useParams<{ id: string }>();
  const dashboardId = params?.id ?? "";
  const { data: dashboard, isLoading, isError } = useDashboard(dashboardId);
  const isChatFullSize = useSidebarStore((s) => s.isChatFullSize);
  const userId = useAuthStore((s) => s.userId);
  const isOwner = !!userId && userId === dashboard?.user_id;
  const contentLeftPx = getDashboardContentLeftPx(isChatFullSize);
  // The chat is a fixed overlay on the left (compact or full-size), so the
  // page content pads past it and its centered container re-centers in the
  // remaining space. Duration matches the chat's own resize animation.
  const contentInsetClass =
    "pl-0 md:pl-[var(--content-left)] transition-[padding-left] duration-200 ease-in-out";
  const contentInsetStyle = {
    "--content-left": `${contentLeftPx}px`,
  } as CSSProperties;
  const { sentinelRef, pinned } = usePinnedHeader();
  // A curated analysis being added counts as content: the grid must take over
  // from the empty-state hero as soon as its loading module has something to
  // show, not once the whole run-then-add chain has landed.
  const pendingWidgets = usePendingInsightWidgets(dashboardId);
  const hasContent =
    !!dashboard &&
    hasDashboardContent(dashboard, {
      isOwner,
      pendingCount: pendingWidgets.length,
    });
  // The footer's white band runs under a populated dashboard; an empty one
  // carries the footer inside its hero instead, and a viewer gets none.
  const showFooterBand = hasContent && isOwner;

  useEffect(() => {
    // The dashboard agent tools are gated behind ?agent_profile=…; capture it
    // here too, since a direct dashboard landing never mounts the app chat
    // layout (the only other capture point).
    useAgentProfileStore.getState().initFromUrl();
  }, []);

  useEffect(() => {
    // Report this surface to the agent on every chat request ("this
    // dashboard" scoping, add_to_dashboard default target). The name rides
    // along once the query resolves so the agent can name the dashboard
    // without a DB read.
    if (!dashboardId) return;
    useViewContextStore.getState().setViewContext({
      page: "dashboard",
      dashboard_id: dashboardId,
      ...(dashboard?.name && { dashboard_name: dashboard.name }),
    });
  }, [dashboardId, dashboard?.name]);

  return (
    <div className="bg-[#F4F5F6] min-h-[calc(100vh-40px)] flex flex-col pt-6">
      {/* Chat overlay — the same conversation as the map app (chatStore is a
          singleton). Fixed below the 40px header so it stays put while the
          dashboard content scrolls. Desktop-only for now; the mobile bottom
          sheet is a later slice. */}
      <div className="fixed top-[40px] bottom-0 left-0 z-[1100] hidden md:flex flex-col pointer-events-none">
        <ChatPanel />
      </div>
      {/* Adaptive header: a fixed condensed bar takes over once the in-page
          header (the sentinel below) scrolls behind the global nav. */}
      {dashboard && (
        <DashboardPinnedHeader
          dashboard={dashboard}
          isOwner={isOwner}
          pinned={pinned}
          contentLeftPx={contentLeftPx}
        />
      )}
      {/* The inset goes on a wrapper, not the Container: padding inside the
          Container's max width would narrow the report below the footer's. */}
      <div className={contentInsetClass} style={contentInsetStyle}>
        <div className="mx-auto w-full max-w-[1232px] px-4 md:px-6 pb-8 md:pb-10">
          <div className="flex flex-col gap-[12px]">
            {/* While the condensed header is pinned it carries live copies of
              these controls, so the scrolled-away originals leave the tab
              order and accessibility tree — one live copy at a time. */}
            <div aria-hidden={pinned} inert={pinned}>
              <DashboardBreadcrumb name={dashboard?.name} />
            </div>

            {isLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground py-12">
                <Spinner className="size-4" /> {t("dashboards.detail.loading")}
              </div>
            ) : isError || !dashboard ? (
              <p className="text-destructive py-12">
                {t("dashboards.detail.error")}
              </p>
            ) : (
              <>
                {/* The Figma page shell: a white header card with a 2px blue
                  accent and the graph-paper hero band, sized to its content
                  rather than the Figma frame's 200px so the page starts with
                  less dead space. Widgets float below it as their own cards
                  on the page's gray background
                  (per the grouped-insights design), so the shell wraps only
                  the header. */}
                <div
                  className="flex flex-col gap-[16px] bg-white border border-t-2 border-[rgba(19,22,25,0.1)] border-t-[#0049AA] rounded-[8px] px-6 md:px-[46px] pt-5 md:pt-[24px] pb-5 md:pb-[24px]"
                  style={HERO_BAND_STYLE}
                >
                  <div ref={sentinelRef} aria-hidden={pinned} inert={pinned}>
                    <DashboardHeader dashboard={dashboard} isOwner={isOwner} />
                  </div>
                  <WeeklyAlertsStrip dashboard={dashboard} isOwner={isOwner} />
                </div>

                {hasContent ? (
                  <DashboardWidgetsGrid dashboard={dashboard} />
                ) : (
                  <DashboardEmptyStateHero
                    dashboard={dashboard}
                    isOwner={isOwner}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {showFooterBand && dashboard && (
        // Full width, per the design: the footer reads as the page's own
        // ground, where the grey above is the gutter between panels. The band
        // runs behind the chat; its contents stay centered under the report.
        <div
          className={`flex-1 bg-white mt-0 md:mt-[64px] pt-8 md:pt-[72px] pb-8 md:pb-[96px] ${contentInsetClass}`}
          style={contentInsetStyle}
        >
          <div className="mx-auto w-full max-w-[1232px] px-4 md:px-6">
            <DashboardFooter dashboard={dashboard} />
          </div>
        </div>
      )}
    </div>
  );
}

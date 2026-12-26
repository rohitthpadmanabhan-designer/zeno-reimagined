import { useEffect, useMemo, useState } from "react";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { useTranslation } from "@/src/shared/lib/i18n";

import { useDashboardAlertsSummary } from "../hooks/useDashboardAlertsSummary";
import { useIntegratedAlertsFreshness } from "../hooks/useIntegratedAlertsFreshness";
import { hasNewAlerts } from "../lib/alerts-summary";
import { byRecentlyUpdated, paginate } from "../lib/pagination";
import DashboardCard, { type CardAlerts } from "./DashboardCard";
import DashboardCardSkeleton from "./DashboardCardSkeleton";
import DashboardsAlertsOverview from "./DashboardsAlertsOverview";
import { NewDashboardScreen } from "./NewDashboardScreen";
import { useDashboards } from "./dashboardQueries";

/** Fixed card width from the Figma, mirrored by `DashboardCard`. */
const CARD_WIDTH = 261;
/** Chakra spacing token 4, the grid's `gap`. */
const GRID_GAP = 16;
/** Chakra's container recipe pads by spacing token 8 at `lg` and above. */
const CONTAINER_PADDING = 32;
const COLUMNS = 4;

// The stock 6xl container (1152px) leaves 1088px inside its padding, 4px short
// of the 1092px four columns need, so `auto-fill` silently dropped to three.
// Widening by that margin (plus a few px of slack against sub-pixel rounding)
// is enough; the width is derived so the relationship stays visible if the card
// size or gap ever changes.
const GRID_WIDTH = COLUMNS * CARD_WIDTH + (COLUMNS - 1) * GRID_GAP;
const CONTAINER_MAX_WIDTH = `${GRID_WIDTH + 2 * CONTAINER_PADDING + 4}px`;

// Two full rows, so the last row never goes ragged and "Create new dashboard"
// stays within reach instead of being pushed down a row per handful of
// dashboards.
const PAGE_SIZE = COLUMNS * 2;

// The cards wait for their alerts so the page appears in one go, but the
// summary rides on an analytics job the backend polls for minutes, so past
// this the cards show and the badges and the line above them fill in.
const ALERTS_WAIT_MS = 3000;

/** False until `ms` after mount, then true. */
function useElapsed(ms: number): boolean {
  const [elapsed, setElapsed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), ms);
    return () => clearTimeout(timer);
  }, [ms]);
  return elapsed;
}

export default function DashboardsPage() {
  const { t } = useTranslation();
  const { data: dashboards = [], isLoading, isError } = useDashboards();
  const [requestedPage, setRequestedPage] = useState(1);

  const ordered = useMemo(
    () => [...dashboards].sort(byRecentlyUpdated),
    [dashboards]
  );

  // One summary for every dashboard the user has, not just the page on show:
  // the "n of m" line counts across all of them, and the list endpoint has
  // already returned them all.
  const dashboardIds = useMemo(() => ordered.map((d) => d.id), [ordered]);
  const { data: alertsSummary, isLoading: alertsLoading } =
    useDashboardAlertsSummary(dashboardIds);
  const { data: alertsFreshness, isLoading: freshnessLoading } =
    useIntegratedAlertsFreshness();
  const alertsPending = alertsLoading || freshnessLoading;
  const alertsWaitOver = useElapsed(ALERTS_WAIT_MS);
  // A failed request settles like a loaded one, so errors never hold the page.
  const showCardSkeletons = isLoading || (alertsPending && !alertsWaitOver);
  const cardAlerts = (id: string): CardAlerts => {
    if (alertsLoading) return "loading";
    return alertsSummary && hasNewAlerts(alertsSummary, id) ? "new" : "none";
  };

  // `page` is the clamped result, not `requestedPage`, because a delete can
  // shrink the list out from under the held page number.
  const { items, page, totalPages } = paginate(
    ordered,
    requestedPage,
    PAGE_SIZE
  );

  return (
    <div className="bg-[#F4F5F6] min-h-[calc(100vh-40px)] py-8 md:py-14">
      <div
        className="mx-auto w-full px-4 md:px-8"
        style={{ maxWidth: CONTAINER_MAX_WIDTH }}
      >
        <div className="flex flex-col gap-12">
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-normal mb-0">
                {t("dashboards.list.title")}
              </h1>
              {(isLoading || ordered.length > 0) && (
                <DashboardsAlertsOverview
                  summary={alertsSummary}
                  dashboardIds={dashboardIds}
                  freshness={alertsFreshness}
                  loading={isLoading || alertsPending}
                />
              )}
            </div>
            {isError ? (
              <p className="text-destructive">{t("dashboards.list.error")}</p>
            ) : !isLoading && ordered.length === 0 ? (
              <div className="bg-white border border-border rounded-sm p-6">
                <p className="text-muted-foreground">
                  {t("dashboards.list.empty")}
                </p>
              </div>
            ) : (
              <>
                {showCardSkeletons && (
                  <span className="sr-only">
                    {t("dashboards.list.loading")}
                  </span>
                )}
                {/* Fixed-width cards per the Figma; as many as fit per row. */}
                <div
                  aria-busy={showCardSkeletons}
                  className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fill,261px)]"
                  style={{ gap: `${GRID_GAP}px` }}
                >
                  {showCardSkeletons
                    ? // One row until the list arrives, then one per card on
                      // the page, so the grid keeps its size on reveal.
                      Array.from(
                        { length: isLoading ? COLUMNS : items.length },
                        (_, i) => <DashboardCardSkeleton key={i} />
                      )
                    : items.map((dashboard) => (
                        <DashboardCard
                          key={dashboard.id}
                          dashboard={dashboard}
                          alerts={cardAlerts(dashboard.id)}
                        />
                      ))}
                </div>

                {!showCardSkeletons && totalPages > 1 && (
                  <nav
                    aria-label="pagination"
                    className="mt-6 flex items-center justify-between gap-4"
                  >
                    <p className="text-xs text-muted-foreground">
                      {t("dashboards.list.pagination.range", {
                        start: (page - 1) * PAGE_SIZE + 1,
                        end: Math.min(page * PAGE_SIZE, ordered.length),
                        total: ordered.length,
                      })}
                    </p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={page <= 1}
                        onClick={() => setRequestedPage(page - 1)}
                        aria-label={t("dashboards.list.pagination.previous")}
                      >
                        <CaretLeftIcon />
                      </Button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                        (pageItem) => (
                          <Button
                            key={pageItem}
                            size="icon-sm"
                            variant={pageItem === page ? "outline" : "ghost"}
                            aria-label={t("dashboards.list.pagination.page", {
                              page: pageItem,
                            })}
                            aria-current={
                              pageItem === page ? "page" : undefined
                            }
                            onClick={() => setRequestedPage(pageItem)}
                          >
                            {pageItem}
                          </Button>
                        )
                      )}
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={page >= totalPages}
                        onClick={() => setRequestedPage(page + 1)}
                        aria-label={t("dashboards.list.pagination.next")}
                      >
                        <CaretRightIcon />
                      </Button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </div>

          <div>
            <h2 className="text-xl font-normal mb-5">
              {t("dashboards.list.create")}
            </h2>
            <NewDashboardScreen />
          </div>
        </div>
      </div>
    </div>
  );
}

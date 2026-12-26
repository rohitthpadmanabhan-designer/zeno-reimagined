import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import {
  useLocale,
  useMessageText,
  useTranslation,
} from "@/src/shared/lib/i18n";

import {
  awaitingPeriodData,
  countWithNewAlerts,
  formatFreshness,
  formatPeriodRange,
  type AlertsFreshness,
  type AlertsSummary,
} from "../lib/alerts-summary";
import { AlertsDataDates } from "./AlertsDataDates";

/** The row's height, held whenever the row is silent so the cards never jump. */
const LINE_HEIGHT = "18px";

/**
 * The line under the "My dashboards" heading per the Figma cards list: how
 * many dashboards have new alerts detected over which days and, right-aligned,
 * how current the integrated alerts data is. Shimmers while either loads, so
 * the row never looks absent. Silent when the backend could assess no
 * dashboard. When the period starts after the latest detection (the data has
 * stalled, or the backend fell back to a calendar week) it says none were
 * detected yet, since a count of zero would then be a false reassurance.
 */
export default function DashboardsAlertsOverview({
  summary,
  dashboardIds,
  freshness,
  loading,
}: {
  summary: AlertsSummary | undefined;
  dashboardIds: string[];
  /**
   * From the analytics API rather than the summary. Undefined when it failed:
   * the count then shows as is and the right-hand line is left out.
   */
  freshness: AlertsFreshness | undefined;
  /**
   * The list, the summary or the dates are still on their way. The left-hand
   * text waits for all, so "0 of n" never flashes before "No alerts detected".
   */
  loading: boolean;
}) {
  const { t } = useTranslation();
  const text = useMessageText();
  const locale = useLocale();
  if (loading) {
    // Widths roughly those of the text each bar stands in for.
    return (
      <div
        className="mt-[8px] flex justify-between items-center gap-4 flex-wrap"
        style={{ minHeight: LINE_HEIGHT }}
      >
        <Skeleton className="h-[14px] w-[380px] max-w-full" />
        <Skeleton className="h-[12px] w-[320px] max-w-full" />
      </div>
    );
  }

  if (!summary || summary.assessedCount === 0) {
    return <div className="mt-[8px]" style={{ minHeight: LINE_HEIGHT }} />;
  }

  const total = dashboardIds.length;
  const period = formatPeriodRange(summary.startDate, summary.endDate, locale);
  const freshnessMessage = freshness && formatFreshness(freshness, locale);
  const freshnessLabel = freshnessMessage && text(freshnessMessage);

  return (
    <div
      className="mt-[8px] flex justify-between items-end gap-4 flex-wrap"
      style={{ minHeight: LINE_HEIGHT }}
    >
      <p
        className="text-[14px] text-[#656E7B]"
        style={{ lineHeight: LINE_HEIGHT }}
      >
        {freshness &&
        countWithNewAlerts(summary, dashboardIds) === 0 &&
        awaitingPeriodData(summary.startDate, freshness)
          ? t("dashboards.list.alerts.noneYet", { period })
          : t("dashboards.list.alerts.count", {
              count: countWithNewAlerts(summary, dashboardIds),
              total,
              period,
            })}
      </p>
      {freshnessLabel && <AlertsDataDates size="md" label={freshnessLabel} />}
    </div>
  );
}

import { XIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import {
  useLocale,
  useMessageText,
  useTranslation,
} from "@/src/shared/lib/i18n";

import type { Dashboard } from "../api/schemas";
import { useDashboardAlertsSummary } from "../hooks/useDashboardAlertsSummary";
import { useDismissedAlertsWeek } from "../hooks/useDismissedAlertsWeek";
import { useIntegratedAlertsFreshness } from "../hooks/useIntegratedAlertsFreshness";
import {
  alertsStripAction,
  formatAlertArea,
  formatDataUpdated,
  formatPeriodRange,
  type AlertsSummary,
} from "../lib/alerts-summary";
import { NRT_MONITORING } from "../lib/analysis-templates";
import { firstAlertsWidgetId } from "../lib/widgets";
import { scrollToWidgetWhenRendered } from "./scrollToSection";
import {
  useApplyAnalysisTemplate,
  useTemplateOffer,
} from "./useApplyAnalysisTemplate";

const ACTION_BUTTON_PROPS = {
  size: "xs" as const,
  variant: "outline" as const,
  className:
    "bg-white text-[#B91C1C] border-[#F8BABA] shrink-0 hover:bg-[#FEE2E2]",
} as const;

/**
 * The Figma "Weekly alerts strip" (Playground 4549:3571): a red notice under
 * the dashboard title when the area had integrated alerts in the summary's
 * period: "142 ha of new integrated alerts, Nov 7–13 · High and Highest
 * confidence alerts · Data updated Nov 15". The area counts high and highest
 * confidence alerts only, like the alerts list. The period is counted back from the
 * newest alert; the data updated date says when GNW last got new alerts data,
 * which is about weekly. Dismissing hides the strip for that period; it
 * returns with the next one.
 */
export default function WeeklyAlertsStrip({
  dashboard,
  isOwner,
}: {
  dashboard: Dashboard;
  isOwner: boolean;
}) {
  const { data: summary } = useDashboardAlertsSummary([dashboard.id]);
  const [dismissedWeek, dismiss] = useDismissedAlertsWeek(dashboard.id);

  const areaHa: number | undefined = summary?.newAlertAreaHa[dashboard.id];
  if (!summary || areaHa === undefined || dismissedWeek === summary.endDate) {
    return null;
  }

  return (
    <AlertsNotice
      dashboard={dashboard}
      isOwner={isOwner}
      summary={summary}
      areaHa={areaHa}
      onDismiss={() => dismiss(summary.endDate)}
    />
  );
}

/**
 * The strip itself, mounted only once there is something to announce, so a
 * dashboard without alerts costs no freshness or template registry request.
 *
 * It ends on the alerts list: a View button that scrolls to the first one on
 * screen, or, for an owner whose dashboard has none, an Add button that
 * applies the Near real-time monitoring template: a section with the alerts
 * chart, the alerts list and imagery (`useApplyAnalysisTemplate` shows its
 * toasts and scrolls to the new section). Once the template's widgets reach
 * the cache the same render offers View instead.
 */
function AlertsNotice({
  dashboard,
  isOwner,
  summary,
  areaHa,
  onDismiss,
}: {
  dashboard: Dashboard;
  isOwner: boolean;
  summary: AlertsSummary;
  areaHa: number;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const text = useMessageText();
  const locale = useLocale();
  const { data: freshness } = useIntegratedAlertsFreshness();
  const alertsWidgetId = firstAlertsWidgetId(dashboard);
  const offer = useTemplateOffer(
    dashboard,
    NRT_MONITORING,
    isOwner && !alertsWidgetId
  );
  const apply = useApplyAnalysisTemplate(dashboard.id);
  const action = alertsStripAction({ alertsWidgetId, offer });

  return (
    <div
      role="status"
      className="flex items-center gap-[12px] px-[16px] py-[8px] bg-[#FEF2F2] border border-[#F8BABA] rounded-[8px]"
    >
      <span
        aria-hidden
        className="shrink-0 size-[8px] rounded-full bg-[#EF4444]"
      />
      <div className="flex-1 min-w-0 flex items-center gap-[12px] flex-wrap">
        <p className="text-[14px] font-medium text-[#B91C1C]">
          {t("dashboards.alertsStrip.headline", {
            area: formatAlertArea(areaHa, locale),
            period: formatPeriodRange(
              summary.startDate,
              summary.endDate,
              locale
            ),
          })}
        </p>
        <p className="text-[13px] text-[#565E7B]">
          {`· ${t("dashboards.alertsStrip.confidence")}${freshness ? ` · ${text(formatDataUpdated(freshness.updatedOn, locale, summary.endDate))}` : ""}`}
        </p>
      </div>
      {action.kind === "view" && (
        <Button
          {...ACTION_BUTTON_PROPS}
          onClick={() => scrollToWidgetWhenRendered(action.widgetId)}
        >
          {t("dashboards.alertsStrip.view")}
        </Button>
      )}
      {action.kind === "add" && (
        <Button
          {...ACTION_BUTTON_PROPS}
          disabled={action.state !== "idle"}
          onClick={() => apply.mutate(NRT_MONITORING)}
        >
          {action.state === "building"
            ? t("dashboards.alertsStrip.adding")
            : t("dashboards.alertsStrip.add")}
        </Button>
      )}
      <Button
        aria-label={t("dashboards.alertsStrip.dismiss")}
        size="icon-xs"
        variant="ghost"
        className="text-[#B91C1C] min-w-[28px] h-[28px] hover:bg-[#FEE2E2]"
        onClick={onDismiss}
      >
        <XIcon size={16} />
      </Button>
    </div>
  );
}

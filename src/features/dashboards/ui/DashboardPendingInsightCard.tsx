import { SpinnerGapIcon } from "@phosphor-icons/react";

import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import { ChartCardSkeleton } from "@/src/shared/ui/ChartCardSkeleton";
import { useTranslation } from "@/src/shared/lib/i18n";
import type { PendingInsightWidget } from "../model/pending-insight-widgets-store";

/**
 * The loading counterpart of an insight widget: the same light-blue
 * `DashboardWidgetCard` shell, with the module title already known in the
 * header (a running caption where the owner actions sit), the params row and
 * white chart card as skeletons, and, when the analysis is expected to yield
 * several charts, a pager-shaped footer like the real card's. Appears at the
 * end of the ungrouped container the moment a curated analysis is toggled on
 * and is replaced by the real widget when the dashboard refetch lands. No
 * owner actions and no drag identity: there is nothing to arrange or remove
 * yet, and the grid's drag hit-test must never see it.
 */
export default function DashboardPendingInsightCard({
  pending,
  isOwner,
}: {
  pending: PendingInsightWidget;
  /** Keeps the title aligned with real cards, which reserve room for the drag handle. */
  isOwner: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div
      className="flex flex-col bg-[#F7F9FF] border border-[#DDE2F5] rounded-sm overflow-hidden"
      role="status"
      aria-busy="true"
      aria-label={t("dashboards.pendingInsight.label", {
        title: pending.title,
      })}
      data-testid="pending-insight-card"
    >
      {/* Header — mirrors DashboardWidgetCard: handle slot · title · actions */}
      <div className="flex items-center gap-[4px] pl-[4px] pr-[12px] pt-[12px] pb-[8px]">
        {isOwner && <div className="size-[16px] shrink-0" />}
        <p
          className={`flex-1 min-w-0 text-[14px] font-medium leading-[16px] text-[#172B7A] break-words ${
            isOwner ? "pl-0" : "pl-[8px]"
          }`}
        >
          {pending.title}
        </p>
        <div className="flex items-center gap-[4px] shrink-0 text-muted-foreground">
          <span
            className="flex items-center animate-[spin_1s_steps(8,end)_infinite]"
            aria-hidden
          >
            <SpinnerGapIcon size={14} />
          </span>
          <span className="text-[10px] font-mono leading-[16px] tracking-[0.03em] text-[#656E7B] whitespace-nowrap">
            {t("dashboards.pendingInsight.running")}
          </span>
        </div>
      </div>

      {/* Params row placeholder — the "What was analyzed" toggle a curated card carries */}
      <div className="px-[8px] pb-[8px]">
        <div className="border-t border-[rgba(19,22,25,0.05)] pt-[4px] flex items-center">
          <Skeleton className="h-[12px] w-[72px] rounded-sm" />
        </div>
      </div>

      {/* The white chart card WidgetMessage renders inside the shell */}
      <div className="px-[8px] pb-[8px] flex-1 min-w-0">
        <div className="bg-white border border-[#DDE2F5] rounded-sm pt-3">
          <ChartCardSkeleton />
        </div>
      </div>

      {pending.chartCountHint > 1 && (
        <div className="flex items-center justify-between px-[12px] py-[8px] border-t border-[rgba(19,22,25,0.05)]">
          <Skeleton className="size-[24px] rounded-md" />
          <span className="text-[12px] text-muted-foreground tabular-nums">
            {t("dashboards.module.chartCounter", {
              index: 1,
              total: pending.chartCountHint,
            })}
          </span>
          <Skeleton className="size-[24px] rounded-md" />
        </div>
      )}
    </div>
  );
}

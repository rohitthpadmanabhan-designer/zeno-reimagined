import { Skeleton } from "@/src/shared/ui/coss/skeleton";

/**
 * Legacy Chakra skeleton tone helper kept temporarily until
 * InsightWorkspace and DashboardPendingInsightCard are migrated to Coss UI.
 */
export const skeletonToneCss = {
  "& .chakra-skeleton": {
    "--start-color": "colors.neutral.200",
    "--end-color": "colors.neutral.300",
  },
} as const;

/**
 * Placeholder for the body of a chart card while its analysis is still being
 * produced: the `WidgetMessage` toolbar (segmented Chart/Table toggle plus a
 * full-screen button), the divider, and the chart area. Shared by the map's
 * insight workspace and the dashboard grid so a pending analysis looks the
 * same wherever it is about to land. The caller supplies the frame (title,
 * summary, actions) that differs between surfaces.
 */
export function ChartCardSkeleton({
  chartHeight = "320px",
  withToolbar = true,
}: {
  chartHeight?: string;
  withToolbar?: boolean;
}) {
  return (
    <>
      {withToolbar && (
        <div className="flex items-center gap-3 px-4 pb-3">
          <div className="flex gap-0">
            <Skeleton className="h-6 w-16 rounded-r-none rounded-l-md" />
            <Skeleton className="h-6 w-16 rounded-l-none rounded-r-md" />
          </div>
          <Skeleton className="h-6 w-[150px] rounded-md" />
        </div>
      )}

      <div className="border-t border-[#DDE2F5]" />

      <div className="px-4 py-3">
        <Skeleton
          className="w-full rounded-md"
          style={{ height: chartHeight }}
          data-testid="chart-card-skeleton"
        />
      </div>
    </>
  );
}

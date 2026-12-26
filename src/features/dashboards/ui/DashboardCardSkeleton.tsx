import { Skeleton } from "@/src/shared/ui/coss/skeleton";

import {
  CARD_BODY_CLASS,
  CARD_FRAME_CLASS,
  CARD_FRAME_STYLE,
} from "./cardFrame";

/**
 * A `DashboardCard` while the list or its alerts load: the same frame, with
 * bars where the area, title, updated line and badge will be, so the reveal
 * swaps contents without moving anything.
 */
export default function DashboardCardSkeleton() {
  return (
    <div
      data-testid="dashboard-card-skeleton"
      className={`${CARD_FRAME_CLASS} ${CARD_BODY_CLASS}`}
      style={CARD_FRAME_STYLE}
    >
      <Skeleton className="h-[16px] w-1/2" />
      <Skeleton className="h-[22px] w-[85%]" />
      <Skeleton className="h-[22px] w-[60%]" />
      <Skeleton className="h-[14px] w-[40%]" />
      <Skeleton className="mt-auto h-[24px] w-[76px]" />
    </div>
  );
}

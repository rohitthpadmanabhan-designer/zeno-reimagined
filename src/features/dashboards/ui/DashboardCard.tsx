import { Link } from "@/src/shared/lib/router";
import { LockIcon, PolygonIcon } from "@phosphor-icons/react";

import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import { useLocale, useMessageText } from "@/src/shared/lib/i18n";

import type { Dashboard } from "../api/schemas";
import { updatedLabel } from "../lib/dates";
import DashboardActionsMenu from "./DashboardActionsMenu";
import {
  CARD_BODY_CLASS,
  CARD_FRAME_CLASS,
  CARD_FRAME_STYLE,
} from "./cardFrame";
import NewAlertsBadge from "./NewAlertsBadge";

/**
 * The card's alerts badge: `"new"` when the area had integrated alerts in the
 * summary's period, `"loading"` while the summary is still on its way (the
 * badge slot shimmers so a card without one yet does not read as a card
 * without alerts).
 */
export type CardAlerts = "loading" | "new" | "none";

export default function DashboardCard({
  dashboard,
  alerts,
}: {
  dashboard: Dashboard;
  alerts: CardAlerts;
}) {
  const text = useMessageText();
  const locale = useLocale();
  const primaryAoi = dashboard.aois[0];

  return (
    <div className="relative flex flex-col">
      <Link
        href={`/dashboards/${dashboard.id}`}
        className={`flex flex-col items-stretch text-left flex-1 ${CARD_FRAME_CLASS} overflow-hidden transition-[border-color,box-shadow] duration-150 ease-in-out hover:border-primary hover:shadow-sm hover:no-underline focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2`}
        style={CARD_FRAME_STYLE}
      >
        <div className={`flex-1 ${CARD_BODY_CLASS}`}>
          {primaryAoi && (
            <div className="flex items-center gap-2 text-primary text-xs">
              <PolygonIcon size={16} />
              <span className="line-clamp-1">{primaryAoi.name}</span>
            </div>
          )}
          <h2 className="text-lg font-normal leading-[1.4] line-clamp-3">
            {dashboard.name}
          </h2>
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            {!dashboard.is_public && <LockIcon size={16} />}
            <span>{text(updatedLabel(dashboard.updated_at, locale))}</span>
          </div>
          {/* Pinned to the card's bottom-left per the Figma cards list, away
              from the top-aligned text. */}
          {alerts !== "none" && (
            <div className="mt-auto pt-2 self-start">
              {alerts === "loading" ? (
                <Skeleton className="h-[24px] w-[76px] rounded-[4px]" />
              ) : (
                <NewAlertsBadge />
              )}
            </div>
          )}
        </div>
      </Link>
      {/* Sibling of the link, not a child — a button inside an anchor would
          trigger navigation on menu clicks. */}
      <div className="absolute top-5 right-5">
        <DashboardActionsMenu dashboard={dashboard} />
      </div>
    </div>
  );
}

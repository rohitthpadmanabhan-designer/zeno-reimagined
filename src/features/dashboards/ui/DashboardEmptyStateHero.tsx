import { PlusIcon } from "@phosphor-icons/react";

import { useTranslation } from "@/src/shared/lib/i18n";

import type { Dashboard } from "../api/schemas";
import DashboardFooter from "./DashboardFooter";

/**
 * The dashboard's zero-widget state (Figma "Dashboard Empty state_No active
 * dataset", node 1472:4106) — a dashed hero panel inviting the owner to fill
 * the dashboard in, wrapping the same `DashboardFooter` (analysis templates,
 * suggested modules) shown once the dashboard has content.
 * `DashboardDetailPage` swaps between this and the widget grid on
 * `hasDashboardContent`, never both at once.
 */
export default function DashboardEmptyStateHero({
  dashboard,
  isOwner,
}: {
  dashboard: Dashboard;
  isOwner: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-[32px] bg-[#F7F9FF] border-[1.5px] border-dashed border-[#C2CCF2] rounded-sm p-[56px]">
      <div className="flex flex-col items-center gap-[16px] text-center">
        <div className="text-[#0049AA]">
          <PlusIcon size={24} />
        </div>
        <div className="flex flex-col items-center gap-[8px]">
          <h2 className="text-[18px] leading-[28px] font-semibold text-[#0049AA] mb-0">
            {t("dashboards.empty.title")}
          </h2>
          <p className="text-[14px] leading-[20px] text-[#565E7B]">
            {t("dashboards.empty.body", { name: dashboard.name })}
          </p>
        </div>
      </div>
      {isOwner && (
        <div className="w-full">
          <DashboardFooter dashboard={dashboard} gap="48px" />
        </div>
      )}
    </div>
  );
}

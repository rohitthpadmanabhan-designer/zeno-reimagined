import { Link } from "@/src/shared/lib/router";

import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * "Dashboards / <name>" trail shown above the dashboard card — and mirrored
 * inside the pinned condensed header so the trail stays visible mid-scroll.
 */
export default function DashboardBreadcrumb({ name }: { name?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-[8px] text-[14px] leading-[16px]">
      <Link href="/dashboards" className="text-[#565E7B] hover:underline">
        {t("nav.dashboards")}
      </Link>
      <span className="text-[#C2C7D0]">/</span>
      <span className="text-[#565E7B] truncate">
        {name ?? t("dashboards.breadcrumb.fallback")}
      </span>
    </div>
  );
}

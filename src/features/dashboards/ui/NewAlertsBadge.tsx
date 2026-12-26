import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * "New alerts": the Figma Badge (sm, pill colour, dot, error) a dashboard
 * card carries when its area had integrated alerts in the summary's period.
 * One badge per dashboard whatever the alert sources; the dashboard itself
 * tells them apart.
 */
export default function NewAlertsBadge() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-[4px] pl-[6px] pr-[8px] py-[2px] bg-[#FEF2F2] border border-[#F8BABA] rounded-[4px]">
      <span
        aria-hidden
        className="shrink-0 size-[6px] rounded-full bg-[#EF4444]"
      />
      <span className="font-mono text-[10px] leading-[18px] text-[#B91C1C] whitespace-nowrap">
        {t("dashboards.card.newAlerts")}
      </span>
    </div>
  );
}

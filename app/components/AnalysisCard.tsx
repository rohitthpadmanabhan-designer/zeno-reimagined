import {
  insightTitle,
  widgetVerification,
  type InsightWidget,
} from "@/src/entities/insight";
import { WidgetIconComponent } from "@/app/utils/widgetIcons";
import { VERIFICATION_EYEBROW } from "@/src/shared/ui/entity-card";
import { formatTimeAgo } from "@/src/shared/lib/format-date";
import { useLocale, useTranslation, type Locale } from "@/src/shared/lib/i18n";
import { InfoCard } from "@/src/shared/ui/InfoCard";

function formatRelativeTime(timestamp: string, locale: Locale): string | null {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return null;
  return formatTimeAgo(date, locale);
}

interface AnalysisCardProps {
  widget: InsightWidget;
  onClick?: () => void;
  selected?: boolean;
  /** Message timestamp, surfaced as a relative time (e.g. "1 day ago"). */
  timestamp?: string;
}

export function AnalysisCard({
  widget,
  onClick,
  selected,
  timestamp,
}: AnalysisCardProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const Icon = WidgetIconComponent[widget.type];
  const eyebrow = VERIFICATION_EYEBROW[widgetVerification(widget)];
  const EyebrowIcon = eyebrow.Icon;
  const relativeTime = timestamp ? formatRelativeTime(timestamp, locale) : null;

  return (
    <div className="flex w-full flex-col gap-1">
      <InfoCard
        thumbnail={<Icon size={32} color="#0049AA" />}
        thumbnailBg="#F7F9FF"
        typeLabel={t(eyebrow.labelKey)}
        typeLabelColor={eyebrow.color}
        typeLabelIcon={
          EyebrowIcon && (
            <EyebrowIcon
              size={12}
              weight={eyebrow.iconWeight}
              color={eyebrow.iconColor}
            />
          )
        }
        title={insightTitle(widget)}
        description={relativeTime ?? undefined}
        onClick={onClick}
        selected={selected}
      />
      {widget.datasetName && (
        <div className="flex items-center rounded-lg bg-lime-100 px-3 py-2">
          <span className="truncate font-sans text-[10px] leading-[150%] text-[#23271A]">
            {t("analysis.card.source", { dataset: widget.datasetName })}
          </span>
        </div>
      )}
    </div>
  );
}

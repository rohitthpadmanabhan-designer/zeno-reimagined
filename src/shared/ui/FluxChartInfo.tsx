import { useTranslation } from "@/src/shared/lib/i18n";

import { InfoTitle, InfoTooltip } from "./InfoTooltip";

/** The "About this chart" tooltip beside the title of a GHG flux chart. */
export function FluxChartInfo({ chart }: { chart: "overTime" | "average" }) {
  const { t } = useTranslation();
  return (
    <InfoTooltip>
      <div>
        <InfoTitle>{t("analysis.flux.info.title")}</InfoTitle>
        <p className="mb-2">{t(`analysis.flux.info.${chart}`)}</p>
        <p className="mb-2">{t(`analysis.flux.info.${chart}.levels`)}</p>
        <p className="text-[11px] text-[#8A8F98]">
          {t(`analysis.flux.info.${chart}.more`)}
        </p>
      </div>
    </InfoTooltip>
  );
}

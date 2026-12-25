import useInsightStore from "@/app/store/insightStore";
import type { InsightWidget } from "@/src/entities/insight";
import { useTranslation } from "@/src/shared/lib/i18n";
import { InfoDefinition, InfoTitle } from "@/src/shared/ui/InfoTooltip";
import { MeasurePill } from "@/src/shared/ui/MeasurePill";
import { Pill } from "@/src/shared/ui/Pill";
import type { FluxMeasure } from "@/src/shared/lib/flux-tooltip";

import { useNetFluxDetail, useNetFluxView } from "./use-net-flux-view";
import {
  netFluxGroupKey,
  netFluxSiblings,
  netFluxWidgetDetailPillLabel,
} from "../model/net-flux-siblings";
import { netFluxViewKey } from "../model/net-flux-view-store";

const MEASURE_OPTIONS: FluxMeasure[] = ["gross", "net"];

/** What the DETAIL pill selects by: the sibling's id, or its title for one rehydrated without an id. */
const detailValue = (w: InsightWidget) => w.id ?? w.title;

function DetailInfo() {
  const { t } = useTranslation();
  return (
    <div>
      <InfoTitle>{t("analysis.flux.detail.info.title")}</InfoTitle>
      <InfoDefinition term={t("analysis.flux.detail.info.summary")}>
        {t("analysis.flux.detail.info.summary.text")}
      </InfoDefinition>
      <InfoDefinition term={t("analysis.flux.detail.info.category")}>
        {t("analysis.flux.detail.info.category.text")}
      </InfoDefinition>
      <InfoDefinition term={t("analysis.flux.detail.info.full")}>
        {t("analysis.flux.detail.info.full.text")}
      </InfoDefinition>
    </div>
  );
}

/**
 * DETAIL / MEASURE controls for the net-flux insight.
 */
export function NetFluxToolbar({
  widget,
  siblings: siblingsProp,
  groupKey: groupKeyProp,
  showDivider = true,
  print = false,
}: {
  widget: InsightWidget;
  /** The roll-ups to choose between, default detail first. */
  siblings?: InsightWidget[];
  /** Key the DETAIL choice is stored under; required alongside `siblings`. */
  groupKey?: string;
  showDivider?: boolean;
  /**
   * The export prints every roll-up, so DETAIL names this chart's own detail
   * and offers no other, rather than following the group's choice.
   */
  print?: boolean;
}) {
  const { t } = useTranslation();
  const insights = useInsightStore((s) => s.insights);
  const siblings = siblingsProp ?? netFluxSiblings(insights, widget);
  const groupKey = groupKeyProp ?? netFluxGroupKey(widget);
  const { selected, select } = useNetFluxDetail(groupKey, siblings);
  const { measure, setMeasure } = useNetFluxView(netFluxViewKey(widget));

  return (
    <div className="flex flex-col gap-2">
      {showDivider && <div className="border-t border-[#DDE2F5]" />}
      <div className="flex flex-wrap gap-2">
        {siblings.length > 1 && (
          <Pill
            label={t("analysis.flux.detail")}
            value={detailValue(print ? widget : (selected ?? widget))}
            options={(print ? [widget] : siblings).map((w) => ({
              value: detailValue(w),
              label: netFluxWidgetDetailPillLabel(w),
            }))}
            onSelect={print ? () => {} : select}
            minW="160px"
            info={<DetailInfo />}
          />
        )}
        <MeasurePill
          value={measure}
          options={MEASURE_OPTIONS}
          onSelect={setMeasure}
          minW="160px"
        />
      </div>
    </div>
  );
}

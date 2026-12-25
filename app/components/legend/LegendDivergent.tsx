import {
  SymbolColor,
  SymbolColorValue,
} from "@/src/shared/ui/legend-primitives/types";
import { makeColorRamp } from "@/src/shared/ui/legend-primitives/makeColorRamp";
import { ColorBar } from "@/src/shared/ui/legend-primitives/ColorBar";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * LegendDivergent component rendering a divergent color ramp with min/zero/max
 * labels.
 */
export function LegendDivergent(props: {
  unit: string;
  minLabel: string;
  maxLabel: string;
  color: SymbolColor[] | SymbolColorValue[];
}) {
  const { unit, minLabel, maxLabel, color } = props;
  const { t } = useTranslation();
  const colorRamp = makeColorRamp(color as SymbolColor[] | SymbolColorValue[]);
  if (!colorRamp) return null;

  return (
    <div className="w-full">
      <div className="flex justify-end">
        <span className="text-xs">{unit}</span>
      </div>
      <ColorBar color={colorRamp} />
      <div className="relative h-5">
        <div className="absolute flex w-full justify-between text-xs">
          <span className="sr-only">{t("legend.range.from")}</span>
          <span>{minLabel}</span>
          <span className="sr-only">{t("legend.range.to")}</span>
          <span>{maxLabel}</span>
        </div>
        <div className="absolute flex w-full justify-center text-xs">
          <span className="sr-only">0</span>
          <span>0</span>
        </div>
      </div>
    </div>
  );
}

import {
  SymbolColor,
  SymbolColorValue,
} from "@/src/shared/ui/legend-primitives/types";
import { makeColorRamp } from "@/src/shared/ui/legend-primitives/makeColorRamp";
import { ColorBar } from "@/src/shared/ui/legend-primitives/ColorBar";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * LegendSequential component rendering a sequential color ramp with min/max
 * labels.
 */
export function LegendSequential(props: {
  unit?: string;
  minLabel: string;
  maxLabel: string;
  color: SymbolColor[] | SymbolColorValue[];
}) {
  const { unit, minLabel, maxLabel, color } = props;
  const { t } = useTranslation();

  const colorRamp = makeColorRamp(color);
  if (!colorRamp) return null;

  return (
    <div className="w-full">
      {unit && (
        <div className="flex justify-end">
          <span className="text-xs">{unit}</span>
        </div>
      )}
      <ColorBar color={colorRamp} />
      <div className="flex justify-between text-xs">
        <span className="sr-only">{t("legend.range.from")}</span>
        <span>{minLabel}</span>
        <span className="sr-only">{t("legend.range.to")}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

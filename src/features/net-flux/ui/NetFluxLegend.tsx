import { LgmsClassInfo } from "@/src/shared/ui/LgmsClassInfo";
import { Swatch } from "@/src/shared/ui/Swatch";
import { useTranslation } from "@/src/shared/lib/i18n";

import type {
  NetFluxLegend as NetFluxLegendSpec,
  NetFluxLegendItem,
} from "../model/net-flux-variants";

const NET_FLUX_LINE_COLOR = "#172b7a";

/**
 * Per-entry info icon: the largest glyph that stays inside the 9.5px label's
 * ~14px line box, so adding it doesn't open up the 4px row gap.
 */
const LEGEND_INFO_ICON_SIZE = 12;

/**
 * Hatch patterns for the fixed-2020 agriculture series. Rendered once per
 * chart into a zero-size SVG; `url(#…)` paint references resolve document-wide,
 * so both the Recharts bars and the legend swatches below can use them.
 */
export function NetFluxHatchDefs() {
  return (
    <svg
      width={0}
      height={0}
      aria-hidden
      focusable="false"
      style={{ position: "absolute" }}
    >
      <defs>
        <pattern
          id="net-flux-hatch-livestock"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#d8bd9d" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#b9925f"
            strokeWidth="2.5"
          />
        </pattern>
        <pattern
          id="net-flux-hatch-cropland"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#e8d5bb" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#cbab7d"
            strokeWidth="2.5"
          />
        </pattern>
      </defs>
    </svg>
  );
}

function LegendEntry({ item }: { item: NetFluxLegendItem }) {
  return (
    <div className="flex items-center gap-[5px]">
      <Swatch color={item.color} />
      <span className="font-sans text-[9.5px] font-normal text-[#3A4048]">
        {item.label}
      </span>
      <LgmsClassInfo
        classId={item.classId}
        label={item.label}
        size={LEGEND_INFO_ICON_SIZE}
      />
    </div>
  );
}

/** The "Net flux" line entry — a 16×2 rule rather than a filled swatch. */
function NetFluxLineEntry() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-[5px]">
      <div
        className="h-[2px] w-4 shrink-0"
        style={{ backgroundColor: NET_FLUX_LINE_COLOR }}
      />
      <span className="font-sans text-[9.5px] font-normal text-[#3A4048]">
        {t("analysis.flux.net")}
      </span>
    </div>
  );
}

function GroupHeading({ children }: { children: string }) {
  return (
    <span className="font-mono text-[8px] leading-4 font-normal text-[#737C94] capitalize">
      {children}
    </span>
  );
}

/**
 * The design's own legend: emissions and removals as labelled columns with the
 * net-flux line pinned to the bottom of the removals column, replacing
 * ChartWidget's generic top-aligned legend. Collapses to a single wrapped row
 * for the "net" measure, which has no emissions/removals split.
 */
export function NetFluxLegend({ legend }: { legend: NetFluxLegendSpec }) {
  const { t } = useTranslation();
  return (
    <div className="w-full rounded-[4px] bg-[#F6F6F6] p-2">
      {legend.layout === "flat" ? (
        <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
          {legend.emissions.map((item) => (
            <LegendEntry key={item.label} item={item} />
          ))}
          <NetFluxLineEntry />
        </div>
      ) : (
        <div className="flex flex-wrap items-stretch gap-5">
          <div className="flex flex-col gap-1">
            <GroupHeading>{t("analysis.flux.emissions")}</GroupHeading>
            <div className="flex flex-col gap-1">
              {legend.emissions.map((item) => (
                <LegendEntry key={item.label} item={item} />
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-1">
              <GroupHeading>{t("analysis.flux.removals")}</GroupHeading>
              <div className="flex flex-col gap-1">
                {legend.removals.map((item) => (
                  <LegendEntry key={item.label} item={item} />
                ))}
              </div>
            </div>
            <NetFluxLineEntry />
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo } from "react";

import type { InsightWidget } from "@/src/entities/insight";
import { useTranslation } from "@/src/shared/lib/i18n";
import { formatSigned } from "@/src/shared/lib/number-format";
import { Swatch } from "@/src/shared/ui/Swatch";
import type { FluxMeasure } from "@/src/shared/lib/flux-tooltip";

import { nodeNet, parseFluxNodes, rootNodes } from "../model/hierarchy";
import {
  EMISSIONS_COLOR,
  LEGEND_BG,
  NET_TICK_COLOR,
  REMOVALS_COLOR,
  netFluxColor,
} from "../model/palette";
import { treeViewKey } from "../model/tree-view-store";
import { GhgFluxTreeChart } from "./GhgFluxTreeChart";
import { useTreeView } from "./use-tree-view";

function LegendEntry({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <Swatch color={color} width={12} height={12} />
      <span className="font-sans text-[11px] text-[#3A4048]">{label}</span>
    </div>
  );
}

/** Emissions/removals key, plus the net marker when the gross view shows one. */
function TreeLegend({ measure }: { measure: FluxMeasure }) {
  const { t } = useTranslation();
  return (
    <div
      className="flex w-full flex-wrap gap-5 rounded-[4px] p-2.5"
      style={{ backgroundColor: LEGEND_BG }}
    >
      <LegendEntry
        color={REMOVALS_COLOR}
        label={t("analysis.flux.legend.removals")}
      />
      <LegendEntry
        color={EMISSIONS_COLOR}
        label={t("analysis.flux.legend.emissions")}
      />
      {measure === "gross" && (
        <div className="flex items-center gap-1.5">
          <div
            className="h-3 w-[3px] shrink-0"
            style={{ backgroundColor: NET_TICK_COLOR }}
          />
          <span className="font-sans text-[11px] text-[#3A4048]">
            {t("analysis.flux.measure.net")}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Curated "Net GHG flux (annual average)" body: the headline figure, the
 * hierarchical plot, and the legend. Swapped in by `WidgetMessage` for this
 * chart type in place of the generic `ChartWidget`, whose axis handling assumes
 * vertical bars and a fixed height.
 */
export function GhgFluxTreeBody({ widget }: { widget: InsightWidget }) {
  const { t } = useTranslation();
  // `parseFluxNodes` builds a fresh array every call; memoize on the source
  // data so `useTreeView`'s expansion-seeding effect (keyed on this array's
  // identity) doesn't refire on every unrelated re-render.
  const nodes = useMemo(() => parseFluxNodes(widget.data), [widget.data]);
  const { measure, rows, toggleNode } = useTreeView(treeViewKey(widget), nodes);

  const root = rootNodes(nodes)[0];
  const rootNet = root ? nodeNet(root) : null;
  const headlineColor = netFluxColor(rootNet);

  if (nodes.length === 0) {
    return (
      <div className="flex min-h-[120px] items-center justify-center rounded-md border border-dashed border-border p-4">
        <p className="text-sm text-muted-foreground">
          {t("analysis.flux.noHierarchy")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div>
        <p className="font-sans text-[15px] leading-normal font-normal text-[#172B7A]">
          {t("analysis.flux.net.headline")}{" "}
          <span style={{ color: headlineColor }}>
            {rootNet == null ? "—" : formatSigned(rootNet)}
          </span>{" "}
          <span className="text-[14px] text-[#565E7B]">
            {t("analysis.flux.unit")}
          </span>
        </p>
        <p className="mt-0.5 font-sans text-[13px] text-neutral-700">
          {t("analysis.flux.note.average")}
        </p>
      </div>

      <div className="overflow-x-auto">
        <GhgFluxTreeChart rows={rows} measure={measure} onToggle={toggleNode} />
      </div>

      <TreeLegend measure={measure} />
    </div>
  );
}

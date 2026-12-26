import { useId } from "react";
import { GearIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Checkbox } from "@/src/shared/ui/coss/checkbox";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * The insight module's "Customize" dropdown: checkbox rows for the AI
 * summary and every chart of the insight (shown and hidden alike, in
 * position order, labelled by kind). A popover of plain checkboxes rather
 * than Menu.CheckboxItem so the panel stays open while several pieces are
 * toggled in one visit; each toggle reports the row's next visibility and
 * the caller persists it to the widget config.
 */
export default function DashboardModuleCustomizeMenu({
  summaryAvailable,
  summaryShown,
  charts,
  onToggleSummary,
  onToggleChart,
}: {
  /** False when the insight has no narrative — the summary row is omitted. */
  summaryAvailable: boolean;
  summaryShown: boolean;
  charts: { id: string; title: string; shown: boolean }[];
  onToggleSummary: (shown: boolean) => void;
  onToggleChart: (chartId: string, shown: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="xs"
            className="text-muted-foreground font-normal"
          />
        }
      >
        <GearIcon size={16} />
        {t("dashboards.module.customize")}
      </PopoverTrigger>
      <PopoverPopup
        side="bottom"
        align="end"
        className="w-auto min-w-[220px] max-w-[320px] p-2"
      >
        <div
          className="flex flex-col gap-1"
          role="group"
          aria-label={t("dashboards.module.customize.label")}
        >
          {summaryAvailable && (
            <CustomizeRow
              label={t("dashboards.module.customize.summary")}
              checked={summaryShown}
              onToggle={() => onToggleSummary(!summaryShown)}
            />
          )}
          {charts.map((chart) => (
            <CustomizeRow
              key={chart.id}
              label={t("dashboards.module.customize.chart", {
                title: chart.title,
              })}
              checked={chart.shown}
              onToggle={() => onToggleChart(chart.id, !chart.shown)}
            />
          ))}
        </div>
      </PopoverPopup>
    </Popover>
  );
}

function CustomizeRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-2 px-2 py-1 rounded-sm hover:bg-muted">
      <Checkbox id={id} checked={checked} onCheckedChange={onToggle} />
      <label
        htmlFor={id}
        className="text-sm font-normal cursor-pointer flex-1 select-none"
      >
        {label}
      </label>
    </div>
  );
}

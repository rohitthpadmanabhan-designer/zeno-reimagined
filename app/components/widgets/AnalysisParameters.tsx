import { CaretDownIcon } from "@phosphor-icons/react";
import { ParamChip } from "@/src/shared/ui/ParamChip";
import type { AnalysisInputs } from "@/src/entities/insight";
import { useTranslation } from "@/src/shared/lib/i18n";
import { buildChips, ParamChipData } from "./analysis-params-utils";

interface AnalysisParametersToggleProps {
  expanded: boolean;
  onToggle: () => void;
}

/**
 * Disclosure in the widget header row. One label in both states: the chevron
 * and `aria-expanded` say whether the inputs are on show.
 */
export default function AnalysisParametersToggle({
  expanded,
  onToggle,
}: AnalysisParametersToggleProps) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className="inline-flex shrink-0 cursor-pointer items-center gap-[2px] border-none bg-transparent font-mono text-[10px] leading-4 font-normal whitespace-nowrap text-[#4A64CB]"
    >
      <span className="underline decoration-solid">
        {t("analysis.params.toggle")}
      </span>
      <CaretDownIcon
        size={10}
        weight="bold"
        aria-hidden
        style={{ transform: expanded ? "rotate(180deg)" : undefined }}
      />
    </button>
  );
}

/** Chips panel rendered below the header row when expanded */
export function AnalysisParamsChips({
  chips,
  maxValueWidth,
}: {
  chips: ParamChipData[];
  /** Passed to each chip; "none" shows full values (print has no tooltips). */
  maxValueWidth?: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map((chip, idx) => (
        <ParamChip
          key={`${chip.label}-${idx}`}
          label={chip.label}
          value={chip.value}
          colorScheme={chip.colorScheme}
          highlightValue={chip.highlightValue}
          tooltip={chip.tooltip}
          maxValueWidth={maxValueWidth}
        />
      ))}
    </div>
  );
}

/** An analysis's recorded inputs as chips, or the not-recorded note. */
export function AnalysisInputsChips({ inputs }: { inputs: AnalysisInputs }) {
  const { t } = useTranslation();
  if (!inputs.recorded) {
    return (
      <p className="text-xs text-muted-foreground">
        {t("analysis.params.notRecorded")}
      </p>
    );
  }
  return <AnalysisParamsChips chips={buildChips(inputs)} />;
}

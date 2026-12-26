import { useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { useTranslation, type MessageKey } from "@/src/shared/lib/i18n";
import type { DateRange } from "@/src/shared/lib/iso-date";
import { periodRangeProblem } from "../lib/alertsChart";

/** The Custom popover's two inputs, each editing one end of the range. */
const CUSTOM_BOUNDS: {
  bound: keyof DateRange;
  labelKey: MessageKey;
  ariaKey: MessageKey;
}[] = [
  {
    bound: "start",
    labelKey: "dashboards.period.start",
    ariaKey: "dashboards.period.start.label",
  },
  {
    bound: "end",
    labelKey: "dashboards.period.end",
    ariaKey: "dashboards.period.end.label",
  },
];

/** The design's filter pill: a rounded 24px chip, solid primary when on. */
export const pillProps = (selected: boolean) =>
  ({
    size: "xs" as const,
    variant: selected ? ("default" as const) : ("outline" as const),
    className: selected
      ? "h-[24px] px-[10px] gap-[6px] rounded-full text-[12px] font-medium [&_svg]:w-auto [&_svg]:h-auto"
      : "h-[24px] px-[10px] gap-[6px] rounded-full text-[12px] font-medium bg-white border-[#E0E2E5] text-[#131619] hover:bg-neutral-50 [&_svg]:w-auto [&_svg]:h-auto",
  }) as const;

/**
 * The Custom period pill: it selects the custom period (`onOpen`) and opens
 * a start and an end date under itself, each kept inside `bounds` and on
 * its side of the other. A range with a bound outside `bounds` (what a date
 * input reports while a year is still being typed) is ignored without
 * comment; one whose end is before its start says so. Only a range that
 * can be taken reaches `onChange`.
 *
 * The alerts list, the fire alerts list and the alerts chart share it, so
 * their custom periods look and behave alike.
 */
export function CustomPeriodPill({
  selected,
  disabled = false,
  custom,
  bounds,
  onOpen,
  onChange,
}: {
  selected: boolean;
  disabled?: boolean;
  /** The committed custom range, once the pill has been opened. */
  custom?: DateRange;
  /** The first and last day a custom range may cover. */
  bounds?: DateRange;
  onOpen: () => void;
  onChange: (range: DateRange) => void;
}) {
  const { t } = useTranslation();
  // The dates open from the pill, which also selects the custom period, so
  // the popover is controlled rather than toggled by its trigger.
  const [open, setOpen] = useState(false);
  const [inverted, setInverted] = useState(false);

  const changeBound = (bound: keyof DateRange, value: string) => {
    if (!custom || !bounds || !value) return;
    const next = { ...custom, [bound]: value };
    const problem = periodRangeProblem(next, bounds);
    setInverted(problem === "inverted");
    if (!problem) onChange(next);
  };

  return (
    // Mounted on open, so the inputs start from the committed range each
    // time (they are uncontrolled: a controlled date input snaps a
    // half-typed year back on every keystroke the handler ignores).
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setInverted(false);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            {...pillProps(selected)}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => {
              onOpen();
              setInverted(false);
              setOpen(true);
            }}
          />
        }
      >
        {t("dashboards.period.custom")}
        <CaretDownIcon size={10} />
      </PopoverTrigger>
      <PopoverPopup side="bottom" align="start" className="w-auto p-3 z-[1400]">
        {custom && bounds && (
          <div className="flex flex-col gap-[8px]">
            <div className="flex gap-[8px] items-center flex-wrap">
              {CUSTOM_BOUNDS.map(({ bound, labelKey, ariaKey }) => (
                <label
                  key={bound}
                  className="text-[12px] text-[#565E7B] flex items-center gap-1"
                >
                  {t(labelKey)}{" "}
                  <Input
                    type="date"
                    size="sm"
                    className="w-auto inline-block bg-white h-6 text-xs"
                    defaultValue={custom[bound]}
                    // Each input stops at the other's day: the picker
                    // greys the rest, and a typed date past it is
                    // refused above.
                    min={bound === "start" ? bounds.start : custom.start}
                    max={bound === "start" ? custom.end : bounds.end}
                    aria-label={t(ariaKey)}
                    onChange={(e) => changeBound(bound, e.target.value)}
                  />
                </label>
              ))}
            </div>
            {inverted && (
              <p className="text-[12px] text-[#B91C1C]" aria-live="polite">
                {t("dashboards.period.inverted")}
              </p>
            )}
          </div>
        )}
      </PopoverPopup>
    </Popover>
  );
}

import { Button } from "@/src/shared/ui/coss/button";
import { TableCell, TableHead } from "@/src/shared/ui/coss/table";
import {
  useMessageText,
  useTranslation,
  type Message,
  type MessageKey,
} from "@/src/shared/lib/i18n";
import type { DateRange } from "@/src/shared/lib/iso-date";
import { isRetryable, type AlertsListError } from "../api/alerts";
import { CustomPeriodPill, pillProps } from "./PeriodPills";

/**
 * The parts the live alert lists share (the integrated alerts list and the
 * fire alerts list): the failure notice, the period chips, the table's
 * cells, the NEW badge and a headline figure. Each list composes them inside
 * `AlertsListFrame`.
 */

/** A failed fetch, as the pane words it. */
export type AlertsFailure = Pick<AlertsListError, "kind" | "detail">;

/**
 * The sentence for a failure: the backend's own for a refused request or a
 * failed job (a 422 or 502 `detail`), a sign-in prompt, else the generic
 * line.
 */
function failureMessage(failure: AlertsFailure): Message | string {
  if (failure.detail) return failure.detail;
  return {
    key:
      failure.kind === "unauthenticated"
        ? "dashboards.alertsList.signIn"
        : "dashboards.alertsList.loadFailed",
  };
}

/** A failure and, when a retry can help, the button for it. */
export function FailureNotice({
  failure,
  onRetry,
}: {
  failure: AlertsFailure;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  const text = useMessageText();
  const message = failureMessage(failure);
  return (
    <div
      role="alert"
      className="flex items-center gap-[8px] flex-wrap px-[8px] py-[6px] bg-[#FEF2F2] border border-[#F8BABA] rounded-sm"
    >
      <p className="flex-1 min-w-0 text-[12px] text-foreground">
        {typeof message === "string" ? message : text(message)}
      </p>
      {isRetryable(failure.kind) && (
        <Button
          size="xs"
          variant="outline"
          className="bg-white"
          onClick={onRetry}
        >
          {t("dashboards.alertsList.retry")}
        </Button>
      )}
    </div>
  );
}

/**
 * The period chips of the toolbar: the presets in `presetKeys`' order, the
 * first the new alerts (with the NEW dot while chosen), then Custom, its
 * dates kept inside `bounds`. Held disabled until the first list arrives.
 */
export function PeriodChips<Preset extends string>({
  chip,
  presetKeys,
  ready,
  custom,
  bounds,
  onChip,
  onCustomChange,
}: {
  chip: Preset | "custom";
  /** Each preset chip's label, in the toolbar's order. */
  presetKeys: Record<Preset, MessageKey>;
  ready: boolean;
  /** The committed custom range, once the Custom pill has been opened. */
  custom?: DateRange;
  /** The first and last day a custom range may cover, once a list has arrived. */
  bounds?: DateRange;
  onChip: (chip: Preset | "custom") => void;
  onCustomChange: (range: DateRange) => void;
}) {
  const { t } = useTranslation();
  const presets = Object.keys(presetKeys) as Preset[];
  return (
    <>
      {presets.map((value, index) => {
        const selected = chip === value;
        return (
          <Button
            key={value}
            {...pillProps(selected)}
            aria-pressed={selected}
            disabled={!ready}
            onClick={() => onChip(value)}
          >
            {index === 0 && selected && (
              <span
                className="size-[6px] rounded-full bg-white shrink-0"
                aria-hidden
              />
            )}
            {t(presetKeys[value])}
          </Button>
        );
      })}
      <CustomPeriodPill
        selected={chip === "custom"}
        disabled={!ready}
        custom={ready ? custom : undefined}
        bounds={bounds}
        onOpen={() => onChip("custom")}
        onChange={onCustomChange}
      />
    </>
  );
}

export function HeaderCell({
  children,
  numeric,
}: {
  children?: React.ReactNode;
  numeric?: boolean;
}) {
  return (
    <TableHead
      scope="col"
      className={`h-auto px-[8px] py-[6px] font-mono text-[10px] font-normal leading-[14px] text-[#565E7B] uppercase whitespace-nowrap border-[#EEF0F7] ${
        numeric ? "text-right" : ""
      }`}
    >
      {children}
    </TableHead>
  );
}

export function BodyCell({
  children,
  numeric,
  className,
  ...rest
}: {
  children?: React.ReactNode;
  numeric?: boolean;
} & React.ComponentProps<typeof TableCell>) {
  return (
    <TableCell
      className={`px-[8px] py-[7px] text-[12px] border-[#EEF0F7] ${
        numeric ? "text-right tabular-nums" : "whitespace-nowrap"
      } ${className ?? ""}`}
      {...rest}
    >
      {children}
    </TableCell>
  );
}

/** The design's NEW pill: red on a pale red ground, with a dot. */
export function NewBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-[4px] px-[6px] py-[2px] rounded-full bg-[#FEF2F2] border border-[#F8BABA] text-[#B91C1C] font-mono text-[10px] font-medium leading-[14px]">
      <span className="size-[6px] rounded-full bg-[#B91C1C]" aria-hidden />
      {t("dashboards.alertsList.newBadge")}
    </span>
  );
}

/** One figure of a headline, as `Kpi` draws it. */
export interface KpiFigure {
  name: string;
  /** Already formatted. */
  value: string;
  /** What the figure counts, beside it. */
  label: string;
  /** The period it covers, in mono beneath. */
  period: string;
}

/**
 * One figure of a headline (the design's "KPI"): the figure large, what it
 * counts beside it, and the period it covers beneath. The `new` tone is red
 * with the NEW dot (the new alerts); `since` is the title blue.
 */
function Kpi({
  name,
  value,
  label,
  period,
  tone,
  className,
}: KpiFigure & {
  tone: "new" | "since";
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={name}
      className={`flex flex-col gap-[2px] ${className ?? ""}`}
    >
      <div className="flex items-center gap-[8px]">
        {tone === "new" && (
          <span className="size-[8px] rounded-full bg-[#EF4444]" aria-hidden />
        )}
        <span
          className={`text-[28px] leading-[34px] font-normal tabular-nums ${
            tone === "new" ? "text-[#B91C1C]" : "text-[#172B7A]"
          }`}
        >
          {value}
        </span>
        <span className="text-[14px] leading-[20px] font-medium text-[#131619]">
          {label}
        </span>
      </div>
      <p className="font-mono text-[10px] leading-[14px] text-[#565E7B] whitespace-nowrap">
        {period}
      </p>
    </div>
  );
}

/** The headline over a list: the new alerts' figure, a divider and the 30 days' figure. */
export function HeadlineFigures({
  latest,
  since,
}: {
  latest: KpiFigure;
  since: KpiFigure;
}) {
  return (
    <div className="py-[4px] flex items-stretch flex-wrap gap-y-[8px]">
      <Kpi {...latest} tone="new" className="pr-[24px]" />
      <div className="w-[1px] bg-[#DDE2F5]" aria-hidden />
      <Kpi {...since} tone="since" className="px-[24px]" />
    </div>
  );
}

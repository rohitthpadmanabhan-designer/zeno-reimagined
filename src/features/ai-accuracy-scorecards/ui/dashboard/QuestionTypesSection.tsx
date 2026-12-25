import { useMemo, useState, type Ref } from "react";
import { Swatch } from "@/src/shared/ui/Swatch";
import { cn } from "@/src/shared/lib/cn";
import { checkLabel } from "../../model/checks";
import { ATTRIBUTION_ORDER, STAGE_LABELS } from "../../model/config";
import type {
  AttributionKey,
  BenchmarkPage,
  GroupStats,
  MeasuredType,
} from "../../model/types";
import { failurePhrase } from "../../lib/failures";
import { pct, share } from "../../lib/format";
import { TIER_COPY, tierLines } from "../../lib/tiers";
import { PASS_COLOR, STAGE_COLORS } from "../palette";
import {
  DIMMED,
  FADE,
  MOTION_SAFE_CLASS,
  TipKey,
  TipNote,
  TipRule,
  TipValue,
  useChartHover,
  type ChartHover,
} from "../chart-hover";
import {
  Caption,
  DetailPanel,
  Legend,
  ReliabilitySentence,
  Section,
  Segmented,
  SelectableRow,
  TierBar,
  TierFacts,
  TierLegend,
  useRowSelection,
} from "../parts";

type BarView = "rate" | "modes";

const BAR_VIEWS: readonly (readonly [BarView, string])[] = [
  ["rate", "Pass rate"],
  ["modes", "Where it failed"],
];

type ModeKey = "pass" | AttributionKey;

/** Accurate answers and each failure stage, for the "Where it failed" bars. */
const MODES: readonly {
  readonly key: ModeKey;
  readonly label: string;
  readonly color: string;
}[] = [
  { key: "pass", label: "Accurate", color: PASS_COLOR },
  ...ATTRIBUTION_ORDER.map((key) => ({
    key,
    label: STAGE_LABELS[key],
    color: STAGE_COLORS[key],
  })),
];

/** A mode's count across every measured type, for scale in its tooltip. */
function modeTotals(types: readonly MeasuredType[]): Record<ModeKey, number> {
  return Object.fromEntries(
    MODES.map((m) => [
      m.key,
      types.reduce(
        (sum, t) =>
          sum +
          (m.key === "pass" ? t.stats.passed : t.stats.failureModes[m.key]),
        0
      ),
    ])
  ) as Record<ModeKey, number>;
}

function ModeTip({
  t,
  mode,
  count,
  total,
}: {
  readonly t: MeasuredType;
  readonly mode: (typeof MODES)[number];
  readonly count: number;
  readonly total: number;
}) {
  const pass = mode.key === "pass";
  return (
    <>
      <TipValue>
        {count} of {t.stats.scored} · {pct(share(count, t.stats.scored), 1)}
      </TipValue>
      <TipKey color={mode.color}>
        {t.label}:{" "}
        {pass
          ? "accurate at least most of the time"
          : `failed first at ${mode.label.toLowerCase()}`}
      </TipKey>
      <TipRule />
      <TipNote>
        {pass
          ? `${total} accurate across all types`
          : `${total} ${mode.label.toLowerCase()} failures across all types`}
      </TipNote>
    </>
  );
}

/** Accurate answers and each failure stage of a type as one bar. Hovering
 * a segment lights that stage in every row. The bar sits inside a row
 * button, which carries the same facts as its label, so it takes no
 * focus. */
function ModesBar({
  t,
  hover,
  totals,
}: {
  readonly t: MeasuredType;
  readonly hover: ChartHover<ModeKey>;
  readonly totals: Readonly<Record<ModeKey, number>>;
}) {
  const counts: Record<ModeKey, number> = {
    pass: t.stats.passed,
    ...t.stats.failureModes,
  };
  const segments = MODES.filter((m) => counts[m.key] > 0);
  return (
    <div
      className={cn(
        "flex h-[22px] w-full gap-[1px] overflow-hidden rounded-[4px]",
        MOTION_SAFE_CLASS
      )}
      aria-hidden
    >
      {segments.map((m) => (
        <div
          key={m.key}
          className="flex min-w-[3px] items-center justify-center text-[10px] font-semibold text-white"
          style={{
            flex: `${counts[m.key]} 1 0`,
            backgroundColor: m.color,
            opacity: hover.dimmed(m.key) ? DIMMED : 1,
            transition: FADE,
          }}
          {...hover.target(
            m.key,
            <ModeTip
              t={t}
              mode={m}
              count={counts[m.key]}
              total={totals[m.key]}
            />
          )}
        >
          {counts[m.key] >= 2 ? counts[m.key] : null}
        </div>
      ))}
    </div>
  );
}

function TypeDetail({
  t,
  detailRef,
}: {
  readonly t: MeasuredType;
  readonly detailRef: Ref<HTMLDivElement>;
}) {
  return (
    <DetailPanel ref={detailRef}>
      <Caption>
        If a user asks a question like this, how likely are they to be misled?
      </Caption>
      <div className="mt-2">
        <ReliabilitySentence
          subject={
            <>
              <b>{t.label.toLowerCase()}</b> questions ({t.description})
            </>
          }
          stats={t.stats}
        />
      </div>
      <div className="mt-3 grid grid-cols-1 gap-5 text-sm text-muted-foreground md:grid-cols-2">
        <div className="min-w-0">
          <Caption>Got right</Caption>
          <p>
            {t.examplePass ? (
              <>&ldquo;{t.examplePass}&rdquo;</>
            ) : (
              "None in this run."
            )}
          </p>
        </div>
        <div className="min-w-0">
          <Caption>Got wrong</Caption>
          {t.exampleFail ? (
            <p>
              &ldquo;{t.exampleFail.query}&rdquo;
              <br />
              Failed: {t.exampleFail.failedChecks.map(checkLabel).join("; ")}
            </p>
          ) : (
            <p>None in this run.</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <TierFacts stats={t.stats} />
        {t.stats.failed ? (
          <span>
            Failed: <b>{failurePhrase(t.stats)}</b>
          </span>
        ) : null}
      </div>
    </DetailPanel>
  );
}

function rowValue(view: BarView, stats: GroupStats): string {
  return view === "rate" ? pct(stats.everyTime) : pct(stats.majority);
}

export function QuestionTypesSection({
  page,
}: {
  readonly page: BenchmarkPage;
}) {
  const [view, setView] = useState<BarView>("rate");
  const { selected, select, detailRef } = useRowSelection(page.types);
  const tierHover = useChartHover<string>();
  const modeHover = useChartHover<ModeKey>();
  const totals = useMemo(() => modeTotals(page.types), [page.types]);
  if (!selected) return null;
  return (
    <Section
      id="types"
      title="Accuracy by question type"
      sub="Each question type has its own definition of a right answer. Select a type for examples."
      action={
        <Segmented
          label="Bar view"
          options={BAR_VIEWS}
          value={view}
          onChange={setView}
        />
      }
    >
      <TypeDetail t={selected} detailRef={detailRef} />
      <div className="mt-4 mb-2">
        {view === "rate" ? (
          <TierLegend />
        ) : (
          <Legend
            hover={modeHover}
            items={MODES.map((m) => ({
              key: m.key,
              label: m.label,
              swatch: <Swatch color={m.color} width={10} height={10} />,
            }))}
          />
        )}
      </div>
      <div className="grid gap-2">
        {page.types.map((t) => (
          <SelectableRow
            key={t.key}
            selected={t.key === selected.key}
            onSelect={() => select(t.key)}
            ariaLabel={`${t.label}, ${t.stats.scored} questions: ${tierLines(t.stats).join(", ")}`}
            title={t.label}
            sub={`${t.description} · ${t.stats.scored}`}
            value={rowValue(view, t.stats)}
            caption={view === "rate" ? "every time" : TIER_COPY.most.attempts}
          >
            {view === "rate" ? (
              <TierBar group={t} hover={tierHover} />
            ) : (
              <ModesBar t={t} hover={modeHover} totals={totals} />
            )}
          </SelectableRow>
        ))}
      </div>
      {tierHover.tooltip}
      {modeHover.tooltip}
      <p className="mt-3 text-xs text-muted-foreground/70">
        Types with fewer than 20 questions can swing a lot between runs.
        {page.unmeasuredTypes.length
          ? ` Not yet measured: ${page.unmeasuredTypes.map((t) => t.label.toLowerCase()).join(", ")}.`
          : ""}
      </p>
    </Section>
  );
}

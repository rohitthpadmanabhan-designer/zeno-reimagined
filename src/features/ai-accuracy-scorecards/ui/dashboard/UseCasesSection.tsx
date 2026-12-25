import type { ReactNode, Ref } from "react";
import { Link } from "@/src/shared/lib/router";
import type { BenchmarkPage, Count, UseCaseResult } from "../../model/types";
import { failureBreakdown, failurePhrase } from "../../lib/failures";
import { pct, share } from "../../lib/format";
import { mixSentence } from "../../lib/mix";
import { tierLines } from "../../lib/tiers";
import { useChartHover } from "../chart-hover";
import {
  Caption,
  DetailPanel,
  ReliabilitySentence,
  Section,
  SelectableRow,
  TierBar,
  TierFacts,
  TierLegend,
  useRowSelection,
} from "../parts";

function wrongAnswers(uc: UseCaseResult): string {
  const { failed } = uc.stats;
  const [first] = failureBreakdown(uc.stats);
  if (!failed || !first) return "";
  return failed === 1
    ? ` The 1 wrong answer failed at ${first.label.toLowerCase()}.`
    : ` Of the ${failed} wrong answers: ${failurePhrase(uc.stats)}.`;
}

function CountBars({
  title,
  aside,
  counts,
  total,
}: {
  readonly title: string;
  readonly aside?: ReactNode;
  readonly counts: readonly Count[];
  readonly total: number;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <Caption>{title}</Caption>
        {aside}
      </div>
      <div className="grid gap-1.5">
        {counts.map((c) => (
          <div
            key={c.key}
            className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_2.5rem] items-center gap-2 text-xs"
          >
            <span className="truncate" title={c.label}>
              {c.label}
            </span>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary"
                style={{ width: pct(share(c.count, total) ?? 0) }}
              />
            </div>
            <span className="text-right tabular-nums">{c.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Top question types and places of a use case as share chips. */
function MixChips({ uc }: { readonly uc: UseCaseResult }) {
  const chips = [
    ...uc.composition.types.slice(0, 4),
    ...uc.composition.places.slice(0, 2),
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((c) => (
        <span
          key={c.key}
          className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
        >
          {c.label} <b>{pct(share(c.count, uc.stats.total))}</b>
        </span>
      ))}
    </div>
  );
}

function UseCaseDetail({
  uc,
  all,
  onPick,
  questionsHref,
  methodologyHref,
  detailRef,
}: {
  readonly uc: UseCaseResult;
  readonly all: readonly UseCaseResult[];
  readonly onPick: (key: string) => void;
  readonly questionsHref: (key: string) => string;
  readonly methodologyHref: string;
  readonly detailRef: Ref<HTMLDivElement>;
}) {
  const { total } = uc.stats;
  return (
    <DetailPanel ref={detailRef}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label htmlFor="uc-pick" className="text-sm text-muted-foreground">
          Showing
        </label>
        <select
          id="uc-pick"
          className="h-8 min-w-64 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={uc.key}
          onChange={(e) => onPick(e.target.value)}
        >
          {all.map((u) => (
            <option key={u.key} value={u.key}>
              {u.key}: {u.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-muted-foreground/70">
          {total} questions
        </span>
      </div>
      <ReliabilitySentence subject={<b>{uc.label}</b>} stats={uc.stats} />
      <p className="mt-1 text-sm text-muted-foreground">
        {mixSentence(uc)}
        {wrongAnswers(uc)}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
        <CountBars
          title="Question types"
          aside={
            <Link
              href={methodologyHref}
              className="text-xs text-primary hover:underline"
            >
              Why question types? →
            </Link>
          }
          counts={uc.composition.types}
          total={total}
        />
        <CountBars
          title="Kinds of place"
          counts={uc.composition.places}
          total={total}
        />
        <CountBars
          title="Top datasets"
          counts={uc.composition.datasets}
          total={total}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <TierFacts stats={uc.stats} />
        {uc.composition.synthetic ? (
          <span>
            Synthetic (from user stories) <b>{uc.composition.synthetic}</b>
          </span>
        ) : null}
        {uc.stats.errors ? (
          <span>
            Errored <b>{uc.stats.errors}</b>
          </span>
        ) : null}
        <Link
          href={questionsHref(uc.key)}
          className="text-primary hover:underline"
        >
          See these {total} questions in All questions →
        </Link>
      </div>
    </DetailPanel>
  );
}

export function UseCasesSection({
  page,
  questionsHref,
  methodologyHref,
}: {
  readonly page: BenchmarkPage;
  readonly questionsHref: (useCase: string) => string;
  /** The methodology's "Why question types matter" block. */
  readonly methodologyHref: string;
}) {
  // By use-case number (UC1, UC2, ... UC10), so UC1 is selected by default.
  const ordered = [...page.useCases].sort((a, b) =>
    a.key.localeCompare(b.key, "en", { numeric: true })
  );
  const { selected, select, detailRef } = useRowSelection(ordered);
  const hover = useChartHover<string>();
  if (!selected) return null;
  return (
    <Section
      id="usecases"
      title="Accuracy by use case"
      sub={
        <>
          Results grouped by GNW&rsquo;s <b>priority use cases</b>. A question
          can serve more than one use case. Each use case draws on its own mix
          of question types, places and datasets: select one to see it.
        </>
      }
    >
      <UseCaseDetail
        uc={selected}
        all={ordered}
        onPick={select}
        questionsHref={questionsHref}
        methodologyHref={methodologyHref}
        detailRef={detailRef}
      />
      <div className="mt-4 mb-2">
        <TierLegend />
      </div>
      <div className="grid gap-2">
        {ordered.map((uc) => {
          const isSelected = uc.key === selected.key;
          return (
            <SelectableRow
              key={uc.key}
              selected={isSelected}
              onSelect={() => select(uc.key)}
              ariaLabel={`${uc.label}, ${uc.stats.total} questions: ${tierLines(uc.stats).join(", ")}`}
              title={uc.label}
              sub={`${uc.key} · ${uc.stats.total} questions`}
              value={pct(uc.stats.everyTime)}
              caption="every time"
            >
              <div className="grid gap-2">
                <TierBar group={uc} hover={hover} />
                <div className="flex items-center justify-between gap-3">
                  <MixChips uc={uc} />
                  <span
                    className={
                      isSelected
                        ? "shrink-0 text-xs text-muted-foreground"
                        : "shrink-0 text-xs text-primary"
                    }
                  >
                    {isSelected ? "Showing above" : "View details ›"}
                  </span>
                </div>
              </div>
            </SelectableRow>
          );
        })}
      </div>
      {hover.tooltip}
    </Section>
  );
}

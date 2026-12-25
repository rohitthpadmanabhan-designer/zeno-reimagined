import { Link } from "@/src/shared/lib/router";
import { cn } from "@/src/shared/lib/cn";
import { Badge } from "@/src/shared/ui/coss/badge";
import type { BenchmarkPage, GroupStats, TrendPoint } from "../../model/types";
import { formatDay, pct } from "../../lib/format";
import {
  TIER_COPY,
  TIERS,
  tiersOf,
  type Tier,
  type TierKey,
} from "../../lib/tiers";
import { TIER_COLORS } from "../palette";
import {
  FADE,
  MOTION_SAFE_CLASS,
  TipKey,
  TipNote,
  TipRule,
  TipValue,
  useChartHover,
} from "../chart-hover";
import {
  Eyebrow,
  Legend,
  Panel,
  TierSegments,
  tierSwatchStyle,
} from "../parts";
import { TrendChart } from "./TrendChart";

/** A tier's tooltip: its share, then the running total it brings. */
function TierTip({
  tier,
  stats,
}: {
  readonly tier: Tier;
  readonly stats: GroupStats;
}) {
  const running =
    tier.key === "most"
      ? `${pct(stats.majority, 1)} accurate at least most of the time`
      : tier.key === "some" || tier.key === "never"
        ? `${pct(stats.anyTime, 1)} accurate at least once`
        : null;
  return (
    <>
      <TipValue>
        {pct(tier.share, 1)} · {tier.count} questions
      </TipValue>
      <TipKey color={TIER_COLORS[tier.key]}>
        {tier.label} ({tier.attempts})
      </TipKey>
      {running ? (
        <>
          <TipRule />
          <TipNote>{running}</TipNote>
        </>
      ) : null}
    </>
  );
}

export function Hero({
  page,
  trend,
  methodologyHref,
}: {
  readonly page: BenchmarkPage;
  readonly trend: readonly TrendPoint[];
  readonly methodologyHref: string;
}) {
  const { summary, benchmark } = page;
  const { draft } = page.run;
  const tiers = tiersOf(summary);
  const hover = useChartHover<TierKey>();
  return (
    <section
      id="headline"
      aria-label="Reliable AI accuracy on priority use cases"
      className="grid grid-cols-1 items-start gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12"
    >
      <div className="min-w-0">
        <Eyebrow>Reliable AI accuracy on priority use cases</Eyebrow>
        <p className="mt-3 text-6xl font-semibold leading-none tracking-[-0.02em] tabular-nums md:text-7xl">
          {pct(summary.everyTime, 1).replace("%", "")}
          <span className="ml-1 text-[0.45em] text-muted-foreground">%</span>
        </p>
        <p className="mt-3 max-w-[34ch] text-lg">
          For {pct(summary.everyTime, 1)} of questions across priority use
          cases, users can expect an accurate answer every time they ask.
        </p>

        <div
          className="mt-6"
          role="group"
          aria-label="How often answers were accurate"
        >
          <TierSegments
            stats={summary}
            height="14px"
            hover={hover}
            tip={(t) => <TierTip tier={t} stats={summary} />}
          />
          {hover.tooltip}
          <ul className="mt-3 grid list-none gap-1.5 ps-0">
            {tiers.map((t) => (
              <li
                key={t.key}
                className={cn(
                  "-mx-1.5 grid grid-cols-[12px_52px_minmax(0,1fr)] items-baseline gap-2.5 rounded-sm px-1.5 py-0.5 text-sm text-muted-foreground",
                  hover.active === t.key && "bg-muted",
                  MOTION_SAFE_CLASS
                )}
                style={{
                  opacity: hover.dimmed(t.key) ? 0.45 : 1,
                  transition: `${FADE}, background 140ms`,
                }}
                {...hover.target(t.key)}
              >
                <span
                  className="mt-[3px] h-3 w-3 self-start rounded-[3px]"
                  style={tierSwatchStyle(t.key)}
                />
                <span className="text-right font-semibold text-foreground tabular-nums">
                  {pct(t.share, 1)}
                </span>
                <span>
                  <b className="text-foreground">{t.label}</b>{" "}
                  <span className="block text-xs text-muted-foreground/70">
                    {t.attempts} · {t.count} questions
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Together, {pct(summary.majority, 1)} of questions get an accurate
            answer at least most of the time.
          </p>
        </div>

        <p className="mt-5 max-w-[60ch] text-sm text-muted-foreground">
          We ask Horizon each question 3 times. An answer is accurate only if it
          passes every check; one miss and it counts as wrong.{" "}
          <Link href={methodologyHref} className="text-primary hover:underline">
            How we score this →
          </Link>
        </p>

        <dl className="mt-6 flex flex-wrap gap-5 text-sm md:gap-8">
          <div>
            <dt className="text-xs text-muted-foreground/70">Benchmark Set</dt>
            <dd className="font-semibold">
              v{benchmark.set}{" "}
              {draft ? (
                <Badge size="sm" variant="warning">
                  Draft
                </Badge>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground/70">Questions</dt>
            <dd className="font-semibold">
              {benchmark.members}, asked {page.run.numTrials} times
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground/70">Last run</dt>
            <dd className="font-semibold">{formatDay(page.run.started)}</dd>
          </div>
        </dl>
      </div>

      <Panel className="min-w-0">
        <p className="mb-2 font-semibold">Accuracy over time</p>
        <TrendChart points={trend} />
        <div className="mt-2">
          <Legend
            items={[
              {
                key: "every",
                label: TIER_COPY.every.label,
                swatch: (
                  <span
                    className="inline-block h-[10px] w-[10px] rounded-full"
                    style={tierSwatchStyle("every")}
                  />
                ),
              },
              ...TIERS.filter((t) => t.key === "most" || t.key === "some").map(
                (t) => ({
                  key: t.key,
                  label: `+ ${t.label.toLowerCase()}`,
                  swatch: (
                    <span
                      className="inline-block h-[10px] w-[10px] rounded-[2px]"
                      style={tierSwatchStyle(t.key)}
                    />
                  ),
                })
              ),
            ]}
          />
        </div>
        {draft ? (
          <p className="mt-2 text-xs text-muted-foreground">
            <b>Draft run:</b> expected answers for new questions are still under
            review.
          </p>
        ) : null}
      </Panel>
    </section>
  );
}

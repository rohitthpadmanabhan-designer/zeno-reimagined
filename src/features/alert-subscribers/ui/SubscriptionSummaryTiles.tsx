import type { ReactNode } from "react";
import { countLabel, formatCount } from "@/src/shared/lib/number-format";
import type { WeeklyNew } from "../lib/new-per-week";
import {
  TOP_COUNTRIES,
  type SubscriptionSummary,
  type Tally,
} from "../lib/summary";
import { NewSubscriptionsChart } from "./NewSubscriptionsChart";

const formatAverage = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: 1 });

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-border px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      {children}
    </div>
  );
}

function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Tile label={label}>
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </Tile>
  );
}

function TallyTile({
  label,
  tallies,
  empty,
}: {
  label: string;
  tallies: Tally[];
  /** What the tile says when there is nothing to count. */
  empty?: string;
}) {
  return (
    <Tile label={label}>
      {tallies.length === 0 ? (
        <p className="mt-1 text-sm text-muted-foreground/70">{empty}</p>
      ) : (
        <ul className="mt-1 list-none text-sm">
          {tallies.map((t) => (
            <li key={t.value} className="flex justify-between gap-3">
              <span className="truncate" title={t.label}>
                {t.label}
              </span>
              <span className="tabular-nums text-muted-foreground">
                {formatCount(t.count)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Tile>
  );
}

/** The summary figures for the subscriptions the table lists. */
export function SubscriptionSummaryTiles({
  summary,
  weekly,
}: {
  summary: SubscriptionSummary;
  weekly: WeeklyNew;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile
          label="Subscriptions"
          value={formatCount(summary.subscriptions)}
          detail="One per dashboard and alert type"
        />
        <StatTile
          label="Subscribers"
          value={formatCount(summary.subscribers)}
          detail={`${formatCount(summary.internalSubscribers)} internal · ${formatCount(summary.externalSubscribers)} external`}
        />
        <StatTile
          label="Subscribed dashboards"
          value={formatCount(summary.dashboards)}
          detail="Dashboards with at least one subscription"
        />
        <StatTile
          label="Subscriptions per subscriber"
          value={formatAverage(summary.averagePerSubscriber)}
          detail={`Average · max ${formatCount(summary.maxPerSubscriber)}`}
        />
        <StatTile
          label="New in the last 7 days"
          value={formatCount(summary.newLast7Days)}
          detail={`${formatCount(summary.newLast30Days)} in the last 30 days`}
        />
        <StatTile
          label="Subscription age"
          value={countLabel(summary.medianAgeDays, "day")}
          detail={`Median · oldest ${countLabel(summary.oldestAgeDays, "day")}`}
        />
      </div>
      <Tile label="New subscriptions per week">
        <NewSubscriptionsChart weekly={weekly} />
      </Tile>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <TallyTile
          label="Subscriptions by dataset"
          tallies={summary.byDataset}
        />
        <TallyTile
          label="Subscriptions by area type"
          tallies={summary.byAoiType}
        />
        <TallyTile
          label={`Top ${TOP_COUNTRIES} countries (administrative areas only)`}
          tallies={summary.topCountries}
          empty="No administrative areas"
        />
      </div>
    </div>
  );
}

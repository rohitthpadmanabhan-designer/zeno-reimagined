import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { AUDIENCE_LABELS } from "@/src/entities/user";
import type { Sort } from "@/src/shared/lib/data-table";
import { Link } from "@/src/shared/lib/router";
import { Badge } from "@/src/shared/ui/coss/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { SortHeader } from "@/src/shared/ui/data-table";
import type { AlertSubscription } from "../model/alert-subscription";
import { formatDay, formatUtcTime } from "../lib/format-day";
import type { SortKey } from "../lib/sort-subscriptions";

const NONE = <span className="text-muted-foreground/70">—</span>;

// Enough of a UUID to tell dashboards apart; the full ID is on hover.
const SHORT_ID_LENGTH = 8;

export function SubscriptionsTable({
  subscriptions,
  sort,
  onSort,
}: {
  subscriptions: AlertSubscription[];
  sort: Sort<SortKey>;
  onSort: (key: SortKey) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table
        aria-label="Alert subscriptions"
        className="min-w-3xl text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
      >
        <TableHeader className="bg-muted/40">
          <TableRow>
            <SortHeader
              label="Email"
              sortKey="email"
              sort={sort}
              onSort={onSort}
            />
            <TableHead>Dashboard</TableHead>
            <SortHeader
              label="Area type"
              sortKey="aoiType"
              sort={sort}
              onSort={onSort}
            />
            <TableHead>Area ID</TableHead>
            <TableHead>Country</TableHead>
            <SortHeader
              label="Dataset"
              sortKey="dataset"
              sort={sort}
              onSort={onSort}
            />
            <SortHeader
              label="Subscribed"
              sortKey="subscribed"
              sort={sort}
              onSort={onSort}
            />
          </TableRow>
        </TableHeader>
        <TableBody>
          {subscriptions.map((s) => {
            const shortId = s.dashboardId.slice(0, SHORT_ID_LENGTH);
            return (
              <TableRow key={s.id}>
                {/* Takes the width the other columns leave, and truncates. */}
                <TableCell className="w-full max-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-medium" title={s.email}>
                      {s.email}
                    </span>
                    {s.audience === "internal" && (
                      <Badge size="sm" variant="secondary" className="shrink-0">
                        {AUDIENCE_LABELS.internal}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Link
                    href={`/dashboards/${s.dashboardId}`}
                    target="_blank"
                    title={s.dashboardId}
                    aria-label={`Dashboard ${shortId} (opens in a new tab)`}
                    className="font-mono text-primary hover:underline"
                  >
                    {shortId}
                    <ArrowSquareOutIcon
                      size={12}
                      aria-hidden
                      className="ml-1 inline"
                    />
                  </Link>
                </TableCell>
                <TableCell>{s.aoiType.label}</TableCell>
                <TableCell>
                  <span
                    className="block max-w-48 truncate font-mono"
                    title={s.aoiId}
                  >
                    {s.aoiId}
                  </span>
                </TableCell>
                <TableCell>{s.country?.value ?? NONE}</TableCell>
                <TableCell>{s.dataset.label}</TableCell>
                <TableCell
                  className="tabular-nums"
                  title={formatUtcTime(s.subscribedAt)}
                >
                  {formatDay(s.subscribedOn)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

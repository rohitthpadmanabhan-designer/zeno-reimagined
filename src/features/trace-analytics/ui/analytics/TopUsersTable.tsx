import { useMemo, useState } from "react";
import { cn } from "@/src/shared/lib/cn";
import { Link } from "@/src/shared/lib/router";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { tabHref } from "../links";
import type { UserActivity } from "../../lib/analytics/topUsers";
import { ChartCard } from "../charts/ChartCard";
import { formatCount, formatPercent } from "../../lib/format";

const PAGE_SIZE = 15;

interface TopUsersTableProps {
  readonly activity: readonly UserActivity[];
  /** id → email lookup from the users API (null until users are loaded). */
  readonly emailByUserId: ReadonlyMap<string, string> | null;
  /** id → first-seen date (all-time) from the users API. */
  readonly firstSeenByUser: ReadonlyMap<string, string> | null;
}

/** Most active users in the window, with drill-through to their conversations. */
export function TopUsersTable({
  activity,
  emailByUserId,
  firstSeenByUser,
}: TopUsersTableProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const visible = useMemo(() => activity.slice(0, limit), [activity, limit]);

  return (
    <ChartCard
      title="Top users"
      help="Most active users in the window, ranked by prompts sent."
      info="“Since” is the account's first-seen date (all-time when user data is
        loaded), so you can tell long-time heavy users from new arrivals. Success
        is the share of their prompts that produced an answer — a low rate for a
        heavy user is a support conversation waiting to happen. Click a user to
        open their conversations."
    >
      {activity.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No user activity in the window.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead className="font-normal text-muted-foreground/70">
                    User
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Prompts
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Sessions
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Active days
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Success
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Since
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((user, idx) => {
                  const email = emailByUserId?.get(user.userId);
                  const since =
                    firstSeenByUser?.get(user.userId) ?? user.firstActive;
                  return (
                    <TableRow
                      key={user.userId}
                      className={idx % 2 === 1 ? "bg-muted/20" : undefined}
                    >
                      <TableCell className="max-w-[260px]">
                        <Link
                          href={tabHref("conversations", {
                            user: user.userId,
                          })}
                          title={`Open conversations for ${email ?? user.userId}`}
                        >
                          <span
                            className={cn(
                              "line-clamp-1 text-sm text-primary hover:underline",
                              !email && "font-mono"
                            )}
                          >
                            {email ?? user.userId}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCount(user.prompts)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCount(user.sessions)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCount(user.activeDays)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPercent(user.successRate, 0)}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {since ?? ""}
                      </TableCell>
                      <TableCell>
                        {user.engaged ? (
                          <Badge
                            variant="success"
                            size="sm"
                            className="text-[10px]"
                          >
                            Engaged
                          </Badge>
                        ) : null}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          {activity.length > limit ? (
            <Button
              size="xs"
              variant="outline"
              className="self-center"
              onClick={() => setLimit(limit + PAGE_SIZE)}
            >
              Show more ({formatCount(activity.length - limit)} remaining)
            </Button>
          ) : null}
        </div>
      )}
    </ChartCard>
  );
}

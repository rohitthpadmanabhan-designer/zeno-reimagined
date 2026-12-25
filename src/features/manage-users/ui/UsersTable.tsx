import type { ReactNode } from "react";
import {
  CaretDownIcon,
  CaretUpDownIcon,
  CaretUpIcon,
  CheckIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import type { ProfileLabels } from "../api/profile-labels";
import { codeLabel } from "../lib/filter-users";
import { formatDay } from "../lib/format";
import { SIGNUP_SOURCE_COPY, type ManagedUser } from "../lib/managed-user";
import type { SortKey, UserSort } from "../lib/sort-users";

const NONE = <span className="text-muted-foreground/70">—</span>;

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  sort: UserSort;
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  const ascending = sort.direction === "asc";
  return (
    <TableHead
      aria-sort={active ? (ascending ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-1 font-inherit text-inherit hover:text-foreground focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={() => onSort(sortKey)}
      >
        {label}
        {active ? (
          ascending ? (
            <CaretUpIcon size={12} />
          ) : (
            <CaretDownIcon size={12} />
          )
        ) : (
          <span className="text-muted-foreground/70" aria-hidden="true">
            <CaretUpDownIcon size={12} />
          </span>
        )}
      </button>
    </TableHead>
  );
}

/** A profile code's label, cut short in the cell with the full text on hover. */
function CodeCell({
  labels,
  code,
}: {
  labels: Record<string, string> | undefined;
  code: string | null;
}) {
  if (code === null) return NONE;
  const label = codeLabel(labels, code);
  return (
    <span className="block max-w-32 truncate" title={label}>
      {label}
    </span>
  );
}

export function UsersTable({
  users,
  sort,
  onSort,
  labels,
  selfId,
  typeCell,
}: {
  users: ManagedUser[];
  sort: UserSort;
  onSort: (key: SortKey) => void;
  labels: ProfileLabels | undefined;
  selfId: string | null;
  typeCell: (user: ManagedUser) => ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <Table
        aria-label="Users"
        className="min-w-3xl text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
      >
        <TableHeader className="bg-muted/40">
          <TableRow>
            <SortHeader
              label="User"
              sortKey="email"
              sort={sort}
              onSort={onSort}
            />
            <TableHead>Country</TableHead>
            <TableHead>Sector</TableHead>
            <TableHead>Language</TableHead>
            <SortHeader
              label="Joined"
              sortKey="joined"
              sort={sort}
              onSort={onSort}
            />
            <TableHead>Profile</TableHead>
            <TableHead>Source</TableHead>
            <SortHeader
              label="Type"
              sortKey="type"
              sort={sort}
              onSort={onSort}
            />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const details = [user.name, user.organization]
              .filter(Boolean)
              .join(" · ");
            return (
              <TableRow key={user.id}>
                {/* Takes the width the other columns leave, and truncates. */}
                <TableCell className="w-full max-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-medium" title={user.email}>
                      {user.email}
                    </span>
                    {user.audience === "internal" && (
                      <Badge size="sm" variant="secondary" className="shrink-0">
                        Internal
                      </Badge>
                    )}
                    {user.id === selfId && (
                      <Badge size="sm" variant="outline" className="shrink-0">
                        You
                      </Badge>
                    )}
                  </div>
                  {details && (
                    <p className="truncate text-xs text-muted-foreground">
                      {details}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <CodeCell
                    labels={labels?.countries}
                    code={user.countryCode}
                  />
                </TableCell>
                <TableCell>
                  <CodeCell labels={labels?.sectors} code={user.sectorCode} />
                </TableCell>
                <TableCell>
                  <CodeCell
                    labels={labels?.languages}
                    code={user.languageCode}
                  />
                </TableCell>
                <TableCell className="tabular-nums">
                  {user.joinedOn ? formatDay(user.joinedOn) : NONE}
                </TableCell>
                <TableCell>
                  {user.hasProfile ? (
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                      <CheckIcon size={14} aria-hidden="true" />
                      Completed
                    </span>
                  ) : (
                    NONE
                  )}
                </TableCell>
                <TableCell>
                  {SIGNUP_SOURCE_COPY[user.signupSource].column ?? NONE}
                </TableCell>
                <TableCell>{typeCell(user)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

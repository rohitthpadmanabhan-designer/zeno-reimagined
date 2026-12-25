import { useMemo, useState } from "react";
import {
  ArrowClockwiseIcon,
  DownloadSimpleIcon,
  UserSwitchIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import useAuthStore from "@/app/store/authStore";
import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { toaster } from "@/src/shared/ui/toaster";
import { downloadCsv } from "@/src/shared/lib/csv";
import { useAdminUsersList } from "../api/admin-users-list";
import { useProfileLabels } from "../api/profile-labels";
import {
  NO_FILTERS,
  codeOptions,
  filterUsers,
  hasFilters,
  type UserFilters,
} from "../lib/filter-users";
import { formatCount, formatLoadedAt, usersLabel } from "../lib/format";
import { DEFAULT_PAGE_SIZE, pageOf, type PageSize } from "../lib/paging";
import {
  DEFAULT_SORT,
  nextSort,
  sortUsers,
  type SortKey,
} from "../lib/sort-users";
import { usersCsvFilename, usersToCsv } from "../lib/users-csv";
import { BulkTypeForm } from "./BulkTypeForm";
import { FormDialog } from "./FormDialog";
import { EmailListSummary } from "./EmailListSummary";
import { SuperuserConfirmDialog } from "./SuperuserConfirmDialog";
import { UserFiltersBar } from "./UserFiltersBar";
import { UserTypeCell } from "./UserTypeCell";
import { UsersPager } from "./UsersPager";
import { UsersTable } from "./UsersTable";
import { useUserTypeChange } from "./useUserTypeChange";

export function ManageUsersScreen() {
  const { userId } = useAuthStore();
  const [loadedSoFar, setLoadedSoFar] = useState(0);
  const list = useAdminUsersList(setLoadedSoFar);
  const { data: labels } = useProfileLabels();

  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const users = list.data;
  const matches = useMemo(
    () => (users ? sortUsers(filterUsers(users, filters), sort) : []),
    [users, filters, sort]
  );
  const countryOptions = useMemo(
    () =>
      codeOptions(users?.map((u) => u.countryCode) ?? [], labels?.countries),
    [users, labels]
  );
  const sectorOptions = useMemo(
    () => codeOptions(users?.map((u) => u.sectorCode) ?? [], labels?.sectors),
    [users, labels]
  );
  const shown = pageOf(matches, page, pageSize);
  const filtered = hasFilters(filters);

  const updateFilters = (patch: Partial<UserFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const clearFilters = () => updateFilters(NO_FILTERS);
  const sortBy = (key: SortKey) => {
    setSort((s) => nextSort(s, key));
    setPage(1);
  };
  const changePageSize = (size: PageSize) => {
    setPageSize(size);
    setPage(1);
  };

  const typeChange = useUserTypeChange();
  const [bulkOpen, setBulkOpen] = useState(false);
  const changeTypeLabel = `Change type for ${usersLabel(matches.length)}`;

  // Every matching row, in the table's order, not only the current page.
  const handleDownload = () => {
    const filename = usersCsvFilename(filtered);
    try {
      downloadCsv(usersToCsv(matches.map((u) => u.wire)), filename);
    } catch (err) {
      toaster.create({
        title: "Download failed",
        description: (err as Error).message || "Could not download CSV.",
        type: "error",
        duration: 5000,
      });
      return;
    }
    toaster.create({
      title: "Download started",
      description: `${usersLabel(matches.length)}, as loaded at ${formatLoadedAt(list.dataUpdatedAt)}.`,
      type: "success",
      duration: 3000,
    });
  };

  const loading = (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Spinner className="size-4" /> Loading users…
      {loadedSoFar > 0 && ` ${formatCount(loadedSoFar)} so far`}
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-full flex-col gap-6 px-4 py-12 md:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <UsersThreeIcon size={24} />
          <h1 className="text-2xl font-normal text-foreground">Manage Users</h1>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleDownload}
          disabled={list.isError || matches.length === 0}
        >
          <DownloadSimpleIcon />
          {filtered
            ? `Download ${usersLabel(matches.length)} (CSV)`
            : "Download CSV"}
        </Button>
      </div>

      <UserFiltersBar
        filters={filters}
        onChange={updateFilters}
        countryOptions={countryOptions}
        sectorOptions={sectorOptions}
      />

      {list.isPending || (list.isError && list.isFetching) ? (
        loading
      ) : list.isError ? (
        // A failed refetch keeps the old list; don't show it as current.
        <div className="flex items-center gap-3">
          <p className="text-destructive">
            {list.error.message || "Failed to load users."}
          </p>
          <Button size="xs" variant="outline" onClick={() => list.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filters.emails.length > 0 && (
            <EmailListSummary
              emails={filters.emails}
              users={list.data}
              onClear={() => updateFilters({ emails: [] })}
            />
          )}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p aria-live="polite">
              {filtered
                ? `${formatCount(matches.length)} of ${usersLabel(list.data.length)}`
                : usersLabel(list.data.length)}
            </p>
            {filtered && (
              <Button
                size="xs"
                variant="ghost"
                className="text-primary"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            )}
            {/* Only once filtered: one click must never change every user. */}
            {filtered && matches.length > 0 && (
              <Button
                size="xs"
                variant="outline"
                onClick={() => setBulkOpen(true)}
                disabled={typeChange.bulkRunning}
              >
                <UserSwitchIcon />
                {changeTypeLabel}
              </Button>
            )}
            <div className="ml-auto text-muted-foreground">
              {list.isFetching ? (
                loading
              ) : (
                <p>Loaded at {formatLoadedAt(list.dataUpdatedAt)}</p>
              )}
            </div>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => list.refetch()}
              disabled={list.isFetching}
            >
              <ArrowClockwiseIcon />
              Refresh
            </Button>
          </div>

          {matches.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-md border border-border py-10 text-muted-foreground">
              <p>No users match these filters.</p>
              <Button
                size="xs"
                variant="ghost"
                className="text-primary"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <>
              <UsersTable
                users={shown.rows}
                sort={sort}
                onSort={sortBy}
                labels={labels}
                selfId={userId}
                typeCell={(user) => (
                  <UserTypeCell
                    user={user}
                    shownType={typeChange.shownType(user)}
                    isSelf={user.id === userId}
                    isSaving={typeChange.isSaving(user)}
                    onChange={(from, to) =>
                      typeChange.request({ user, from, to })
                    }
                  />
                )}
              />
              <UsersPager
                first={shown.first}
                last={shown.last}
                total={matches.length}
                page={shown.page}
                lastPage={shown.lastPage}
                pageSize={pageSize}
                onPage={setPage}
                onPageSize={changePageSize}
              />
            </>
          )}
        </div>
      )}

      <SuperuserConfirmDialog
        change={typeChange.confirming}
        onConfirm={typeChange.confirm}
        onCancel={typeChange.cancel}
      />
      <FormDialog
        open={bulkOpen}
        title={changeTypeLabel}
        onClose={() => setBulkOpen(false)}
      >
        <BulkTypeForm
          users={matches}
          onConfirm={(changes) => {
            setBulkOpen(false);
            typeChange.requestBulk(changes);
          }}
        />
      </FormDialog>
    </div>
  );
}

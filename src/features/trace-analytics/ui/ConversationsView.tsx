/**
 * Conversation Browser — one row per thread from GET /api/traces/sessions,
 * with search, sorting, pagination and drill-through into the Trace Explorer.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowsClockwiseIcon,
  ArrowSquareOutIcon,
  CaretDownIcon,
  CaretUpIcon,
  DownloadSimpleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { Link, useRouter, useSearchParams } from "@/src/shared/lib/router";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { FiltersBar } from "./FiltersBar";
import { tabHref } from "./links";
import { InlineAlert } from "./primitives/InlineAlert";
import { PageHeader } from "./primitives/PageHeader";
import { useFiltersStore } from "../model/filtersStore";
import { useSessionsStore, useUsersStore } from "../model/dataStores";
import { fetchSessions } from "../api/zeno";
import { buildUserFirstSeenMap, fetchAllUsers } from "../api/users";
import { keepUserId } from "../lib/filters";
import { baseThreadUrl, type EnvironmentOption } from "../model/config";
import { downloadText, toCsv } from "../lib/csv";
import { formatCount, snippet } from "../lib/format";

const PAGE_SIZE = 50;
const AUTO_FETCH_DEBOUNCE_MS = 400;

type SortKey = "first" | "last" | "turns";

function formatTimestamp(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 16).replace("T", " ");
}

export function ConversationsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userFilter = searchParams?.get("user");

  const { startDate, endDate, environment, excludeInternal } =
    useFiltersStore();
  const store = useSessionsStore();
  const users = useUsersStore();
  const abortRef = useRef<AbortController | null>(null);

  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("last");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(0);

  const signature = `${startDate}|${endDate}|${environment}`;
  const validRange = Boolean(startDate && endDate && startDate <= endDate);

  async function runFetch(sig: string) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    store.start(sig);
    try {
      const sessions = await fetchSessions(
        {
          startDate,
          endDate,
          environment: environment === "all" ? undefined : environment,
        },
        {
          signal: controller.signal,
          onProgress: (fetched) => store.setProgress(fetched),
        }
      );
      if (controller.signal.aborted) return;
      store.succeed(sessions, sig);
    } catch (error) {
      if (controller.signal.aborted) return;
      store.fail(error instanceof Error ? error.message : String(error));
    }
  }

  useEffect(() => {
    if (!validRange) return;
    if (store.signature === signature && store.status !== "idle") return;
    const timer = setTimeout(
      () => void runFetch(signature),
      AUTO_FETCH_DEBOUNCE_MS
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, validRange]);

  // Load user emails once so rows show people, not opaque ids.
  useEffect(() => {
    if (users.status !== "idle") return;
    users.start();
    fetchAllUsers()
      .then((all) => users.succeed(all, buildUserFirstSeenMap(all)))
      .catch((error) =>
        users.fail(error instanceof Error ? error.message : String(error))
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Link each row to the threads UI for *its own* environment: with the filter
  // set to "all" a single baseThreadUrl(environment) would send every staging
  // session to production. Fall back to the filter env when a row's is null.
  const threadUrlFor = (rowEnv: string | null): string =>
    baseThreadUrl((rowEnv as EnvironmentOption) || environment);

  const rows = useMemo(() => {
    const searchLower = search.trim().toLowerCase();
    const filtered = store.sessions.filter((s) => {
      if (!keepUserId(s.userId, { excludeInternal })) return false;
      if (environment !== "all" && s.environment !== environment) return false;
      if (userFilter && s.userId !== userFilter) return false;
      if (searchLower && !s.firstPrompt.toLowerCase().includes(searchLower))
        return false;
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "turns") {
        cmp = a.turnCount - b.turnCount;
      } else if (sortKey === "first") {
        cmp = String(a.firstTimestamp ?? "").localeCompare(
          String(b.firstTimestamp ?? "")
        );
      } else {
        cmp = String(a.lastTimestamp ?? "").localeCompare(
          String(b.lastTimestamp ?? "")
        );
      }
      return sortAsc ? cmp : -cmp;
    });
    return sorted;
  }, [
    store.sessions,
    excludeInternal,
    environment,
    userFilter,
    search,
    sortKey,
    sortAsc,
  ]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = rows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
    setPage(0);
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return null;
    return sortAsc ? <CaretUpIcon /> : <CaretDownIcon />;
  }

  function handleDownloadCsv() {
    downloadText(
      toCsv(
        rows.map((s) => ({
          first_timestamp: s.firstTimestamp,
          last_timestamp: s.lastTimestamp,
          turn_count: s.turnCount,
          user_id: s.userId,
          user_email: users.emailByUserId?.get(s.userId) ?? "",
          prompt_snippet: snippet(s.firstPrompt, 120),
          url: `${threadUrlFor(s.environment)}/${s.sessionId}`,
        }))
      ),
      "gnw_session_urls.csv"
    );
  }

  const filterEmail = userFilter ? users.emailByUserId?.get(userFilter) : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Zeno API · session threads"
        title="Conversation Browser"
        description="Every conversation thread in the window (deduped server-side by the
          Zeno API) with its first prompt and turn count. Click through to the GNW
          Threads UI or straight into the Trace Explorer."
      />

      <div className="rounded-sm border border-border bg-card p-4">
        <FiltersBar />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Input
            size="sm"
            className="w-[280px]"
            placeholder="Search first prompts…"
            value={search}
            onChange={(e) => {
              setSearch(e.currentTarget.value);
              setPage(0);
            }}
          />
          {userFilter ? (
            <Badge variant="info" className="gap-1.5">
              <span>User: {filterEmail ?? userFilter}</span>
              <button
                type="button"
                aria-label="Clear user filter"
                onClick={() => router.replace(tabHref("conversations"))}
                className="cursor-pointer rounded-xs hover:opacity-75"
              >
                <XIcon size={12} />
              </button>
            </Badge>
          ) : null}
          {rows.length ? (
            <Button size="sm" variant="outline" onClick={handleDownloadCsv}>
              <DownloadSimpleIcon />
              CSV ({formatCount(rows.length)})
            </Button>
          ) : null}
          <div className="flex-1" />
          {store.status === "loading" ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Spinner className="size-3.5 text-primary" />
              <span>Fetching… {formatCount(store.progress)} sessions</span>
            </div>
          ) : store.fetchedAt ? (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>
                Data as of {new Date(store.fetchedAt).toLocaleTimeString()}
              </span>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => void runFetch(signature)}
              >
                <ArrowsClockwiseIcon />
                Refresh
              </Button>
            </div>
          ) : null}
        </div>
      </div>

      {store.status === "error" && store.error ? (
        <InlineAlert
          status="error"
          title="Session fetch failed"
          message={store.error}
        />
      ) : null}

      {store.status === "loaded" && rows.length === 0 ? (
        <InlineAlert
          status="warning"
          message="No sessions found for the selected window/filters."
        />
      ) : rows.length > 0 ? (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-semibold">
              {formatCount(rows.length)} conversation threads
            </p>
            {pageCount > 1 ? (
              <div className="flex items-center gap-2 text-sm">
                <Button
                  size="xs"
                  variant="outline"
                  disabled={safePage === 0}
                  onClick={() => setPage(safePage - 1)}
                >
                  Prev
                </Button>
                <span className="text-muted-foreground">
                  Page {safePage + 1} / {pageCount}
                </span>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={safePage >= pageCount - 1}
                  onClick={() => setPage(safePage + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </div>
          <div className="overflow-x-auto rounded-sm border border-border bg-card">
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer font-normal text-muted-foreground/70"
                    onClick={() => toggleSort("first")}
                  >
                    <div className="flex items-center gap-1">
                      Started {sortIndicator("first")}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer font-normal text-muted-foreground/70"
                    onClick={() => toggleSort("last")}
                  >
                    <div className="flex items-center gap-1">
                      Last activity {sortIndicator("last")}
                    </div>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer text-right font-normal text-muted-foreground/70"
                    onClick={() => toggleSort("turns")}
                  >
                    <div className="flex items-center justify-end gap-1">
                      Turns {sortIndicator("turns")}
                    </div>
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    User
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    First prompt
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Open
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.map((row, idx) => {
                  const email = users.emailByUserId?.get(row.userId);
                  return (
                    <TableRow
                      key={row.sessionId}
                      className={idx % 2 === 1 ? "bg-muted/20" : undefined}
                    >
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {formatTimestamp(row.firstTimestamp)}
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {formatTimestamp(row.lastTimestamp)}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.turnCount}
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <Link
                          href={tabHref("conversations", { user: row.userId })}
                          title={email ?? row.userId}
                        >
                          <span
                            className={cn(
                              "line-clamp-1 text-xs text-primary hover:underline",
                              !email && "font-mono"
                            )}
                          >
                            {email ?? row.userId}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-[420px]">
                        <p className="line-clamp-2 text-sm">
                          {snippet(row.firstPrompt, 160)}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex gap-3 text-sm">
                          <a
                            href={`${threadUrlFor(row.environment)}/${row.sessionId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            GNW <ArrowSquareOutIcon />
                          </a>
                          <Link
                            href={tabHref("traces", { session: row.sessionId })}
                            className="text-primary hover:underline"
                          >
                            Traces
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : store.status === "loading" ? null : (
        <InlineAlert
          status="info"
          message="Sessions load automatically for the selected window — adjust the filters above."
        />
      )}
    </div>
  );
}

import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import type { DateRange } from "@/src/shared/lib/iso-date";

import { FailureNotice, type AlertsFailure } from "./alertsListParts";
import { ListPager } from "./ListPager";

/**
 * What a live alert list's pane has to show, settled once by its container:
 * what the frame needs, plus for rows the period they cover and the first and
 * last day a custom range may reach.
 */
export type AlertsListView =
  | { kind: "loading" }
  | { kind: "error"; failure: AlertsFailure }
  | {
      kind: "ready";
      /** The period the rows cover. */
      range: DateRange;
      /** The first and last day a custom range may cover. */
      bounds: DateRange;
      failure?: AlertsFailure;
    };

/**
 * The white card both live alert lists draw (the integrated alerts list
 * and the fire alerts list): the caption, the headline, the filter
 * toolbar, an explainer and a failure above the rows, then the table with
 * its footer beside the map pane (under it when the card is single or the
 * grid narrow), and the actions row. Each list brings its own pieces as
 * slots; the frame owns the layout and the loading, failure and empty
 * states. Presentational: nothing here fetches.
 */
export default function AlertsListFrame({
  state,
  caption,
  headline,
  toolbar,
  explainer,
  isFetching,
  isEmpty,
  emptyText,
  loadingLabel,
  table,
  footer,
  mapPane,
  sideBySide,
  actions,
  onRetry,
}: {
  state: AlertsListView;
  caption: React.ReactNode;
  /** The figures over the list, once a list has arrived; a skeleton stands in while the first loads. */
  headline?: React.ReactNode;
  /** The filter controls, in one wrapping row. */
  toolbar: React.ReactNode;
  /** The line under the toolbar: the period on show and how to read the table. */
  explainer?: string;
  /** A refetch in flight behind rows already on show: the table dims. */
  isFetching: boolean;
  /** No rows to show for a ready list: `emptyText` replaces the table. */
  isEmpty: boolean;
  emptyText: string;
  /** Names the loading skeleton for screen readers. */
  loadingLabel: string;
  table: React.ReactNode;
  /** The footer under a ready list: its summary, and a pager when `paging` has more than one page. */
  footer?: {
    summary: React.ReactNode;
    paging?: {
      page: number;
      totalPages: number;
      onPage: (page: number) => void;
    };
  };
  /** The map pane, placed beside the table. */
  mapPane: React.ReactNode;
  /** Whether the map may sit beside the table (a full-width card); it still stacks in a narrow grid. */
  sideBySide: boolean;
  /** The actions under a ready list, such as a download menu. */
  actions?: React.ReactNode;
  onRetry: () => void;
}) {
  const ready = state.kind === "ready";
  return (
    <div className="flex flex-col gap-[12px] p-[12px] bg-white border border-[#DDE2F5] rounded-sm min-w-0">
      {caption}

      {headline ??
        (state.kind === "loading" && (
          <div className="py-[4px] flex gap-[24px]" aria-hidden>
            <Skeleton className="h-[50px] w-[180px]" />
            <Skeleton className="h-[50px] w-[260px]" />
          </div>
        ))}

      <div className="flex gap-[6px] items-center flex-wrap">{toolbar}</div>

      {explainer && (
        <p className="text-[12px] leading-[16px] text-[#565E7B]">{explainer}</p>
      )}

      {state.kind === "ready" && state.failure && (
        <FailureNotice failure={state.failure} onRetry={onRetry} />
      )}

      {/* The table and the map: side by side across a full-width card in a
          two-column grid, stacked otherwise. The map column takes the
          table's height beside it and a height of its own beneath it. */}
      <div
        className={`flex flex-col gap-[16px] items-stretch ${
          sideBySide ? "@min-[700px]/widgets-grid:flex-row" : ""
        }`}
      >
        <div className="flex flex-col gap-[12px] flex-1 basis-0 min-w-0">
          {state.kind === "loading" ? (
            <div className="flex flex-col gap-[8px]" aria-label={loadingLabel}>
              <Skeleton className="h-[14px] w-[60%]" />
              <Skeleton className="h-[14px] w-[90%]" />
              <Skeleton className="h-[14px] w-[80%]" />
            </div>
          ) : state.kind === "error" ? (
            <FailureNotice failure={state.failure} onRetry={onRetry} />
          ) : isEmpty ? (
            <p className="text-[14px] text-muted-foreground py-[8px]">
              {emptyText}
            </p>
          ) : (
            <div
              className={`overflow-x-auto transition-opacity duration-150 ease-in-out ${
                isFetching ? "opacity-60" : "opacity-100"
              }`}
              aria-busy={isFetching}
            >
              {table}
            </div>
          )}

          {ready && footer && (
            <div className="flex items-center justify-between gap-[8px] flex-wrap">
              <p className="text-[12px] leading-[16px] text-[#565E7B]">
                {footer.summary}
              </p>
              {footer.paging && footer.paging.totalPages > 1 && (
                <ListPager {...footer.paging} />
              )}
            </div>
          )}
        </div>

        <div
          className={`flex-1 basis-0 min-w-0 h-[280px] md:h-[360px] ${
            sideBySide ? "@min-[700px]/widgets-grid:h-auto" : ""
          }`}
        >
          {mapPane}
        </div>
      </div>

      {ready && actions && (
        <div className="flex gap-[8px] items-center">{actions}</div>
      )}
    </div>
  );
}

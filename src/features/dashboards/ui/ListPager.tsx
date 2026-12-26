import { useState } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { useTranslation } from "@/src/shared/lib/i18n";
import { pageNumbers } from "../lib/pagination";

/** Days per page in the alert lists' tables. */
export const PAGE_SIZE = 10;

/**
 * The page of a paged list, back to 1 whenever `key` changes: the key names
 * what the page indexes (a period, a tier, a filter). Reconciled during
 * render, not in an effect, so the list never paints a stale page first.
 */
export function usePageFor(key: string): [number, (page: number) => void] {
  const [paging, setPaging] = useState({ key, page: 1 });
  const page = paging.key === key ? paging.page : 1;
  return [page, (next) => setPaging({ key, page: next })];
}

/** The pager's ‹ › arrows: plain text buttons in the footer's grey. */
const pagerArrowClass =
  "px-0 min-w-0 h-[18px] text-[13px] text-[#565E7B] hover:text-[#131619] bg-transparent hover:bg-transparent shadow-none border-0";

/**
 * The numbered pager of the alert lists' footers: the arrows, the page
 * numbers with gaps, and the current page marked. Render it only when there
 * is more than one page.
 */
export function ListPager({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (page: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <div
      className="flex items-center gap-[10px]"
      aria-label={t("dashboards.alertsList.pages")}
    >
      <Button
        size="xs"
        variant="ghost"
        className={pagerArrowClass}
        aria-label={t("dashboards.list.pagination.previous")}
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        ‹
      </Button>
      {pageNumbers(page, totalPages).map((entry, index) =>
        entry === "…" ? (
          <span
            key={`gap-${index}`}
            className="text-[12px] text-[#565E7B]"
            aria-hidden
          >
            …
          </span>
        ) : (
          <Button
            key={entry}
            size="xs"
            variant="ghost"
            className={`px-0 min-w-0 h-[17px] text-[12px] bg-transparent hover:bg-transparent shadow-none border-0 ${
              entry === page
                ? "font-medium text-[#0049AA]"
                : "font-normal text-[#565E7B]"
            }`}
            aria-label={t("dashboards.list.pagination.page", {
              page: entry,
            })}
            aria-current={entry === page ? "page" : undefined}
            onClick={() => onPage(entry)}
          >
            {entry}
          </Button>
        )
      )}
      <Button
        size="xs"
        variant="ghost"
        className={pagerArrowClass}
        aria-label={t("dashboards.list.pagination.next")}
        disabled={page === totalPages}
        onClick={() => onPage(page + 1)}
      >
        ›
      </Button>
    </div>
  );
}

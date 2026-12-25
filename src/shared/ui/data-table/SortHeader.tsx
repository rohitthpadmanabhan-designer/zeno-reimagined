import {
  CaretDownIcon,
  CaretUpDownIcon,
  CaretUpIcon,
} from "@phosphor-icons/react";
import type { Sort } from "@/src/shared/lib/data-table";

/** A column header that sorts the table by `sortKey` when clicked. */
export function SortHeader<K extends string>({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: K;
  sort: Sort<K>;
  onSort: (key: K) => void;
}) {
  const active = sort.key === sortKey;
  const ascending = sort.direction === "asc";
  return (
    <th
      className="h-10 px-2.5 text-left align-middle font-medium whitespace-nowrap text-muted-foreground"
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
          <span className="text-muted-foreground/60" aria-hidden="true">
            <CaretUpDownIcon size={12} />
          </span>
        )}
      </button>
    </th>
  );
}

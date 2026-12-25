import { AUDIENCE_OPTIONS } from "@/src/entities/user";
import type { Option } from "@/src/shared/lib/data-table";
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import { FilterSelect } from "@/src/shared/ui/data-table";
import type { SubscriptionFilters } from "../lib/filter-subscriptions";

export function SubscriptionFiltersBar({
  filters,
  onChange,
  aoiTypeOptions,
  datasetOptions,
  countryOptions,
}: {
  filters: SubscriptionFilters;
  onChange: (patch: Partial<SubscriptionFilters>) => void;
  aoiTypeOptions: Option[];
  datasetOptions: Option[];
  countryOptions: Option[];
}) {
  return (
    <div className="flex flex-wrap items-end gap-3" role="search">
      <Field className="w-64">
        <FieldLabel htmlFor="subscription-search" className="text-xs">
          Search
        </FieldLabel>
        <Input
          id="subscription-search"
          size="sm"
          type="search"
          placeholder="Email, user ID, area ID or dashboard ID"
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
        />
      </Field>
      <FilterSelect
        id="subscription-audience"
        label="Internal or external"
        anyLabel="All subscribers"
        options={AUDIENCE_OPTIONS}
        value={filters.audience}
        onChange={(audience) => onChange({ audience })}
      />
      <FilterSelect
        id="subscription-area-type"
        label="Area type"
        anyLabel="All area types"
        options={aoiTypeOptions}
        value={filters.aoiType}
        onChange={(aoiType) => onChange({ aoiType })}
      />
      <FilterSelect
        id="subscription-country"
        label="Country"
        anyLabel="All countries"
        options={countryOptions}
        value={filters.country}
        onChange={(country) => onChange({ country })}
      />
      <FilterSelect
        id="subscription-dataset"
        label="Dataset"
        anyLabel="All datasets"
        options={datasetOptions}
        value={filters.dataset}
        onChange={(dataset) => onChange({ dataset })}
      />
      <Field className="w-auto">
        <FieldLabel htmlFor="subscribed-from" className="text-xs">
          Subscribed from
        </FieldLabel>
        <Input
          id="subscribed-from"
          size="sm"
          type="date"
          max={filters.subscribedTo ?? undefined}
          value={filters.subscribedFrom ?? ""}
          onChange={(e) => onChange({ subscribedFrom: e.target.value || null })}
        />
      </Field>
      <Field className="w-auto">
        <FieldLabel htmlFor="subscribed-to" className="text-xs">
          Subscribed to
        </FieldLabel>
        <Input
          id="subscribed-to"
          size="sm"
          type="date"
          min={filters.subscribedFrom ?? undefined}
          value={filters.subscribedTo ?? ""}
          onChange={(e) => onChange({ subscribedTo: e.target.value || null })}
        />
      </Field>
    </div>
  );
}

import { useState } from "react";
import { ListChecksIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/src/shared/ui/coss/select";
import {
  AUDIENCE_OPTIONS,
  PROFILE_OPTIONS,
  SIGNUP_SOURCE_OPTIONS,
  USER_TYPE_OPTIONS,
  type Option,
  type UserFilters,
} from "../lib/filter-users";
import { countLabel } from "../lib/format";
import { EmailListForm } from "./EmailListForm";
import { FormDialog } from "./FormDialog";

function FilterSelect<T extends string>({
  id,
  label,
  anyLabel,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  anyLabel: string;
  options: Option<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <Field className="w-auto">
      <FieldLabel htmlFor={id} className="text-xs">
        {label}
      </FieldLabel>
      <select
        id={id}
        className="h-8 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
        value={value ?? ""}
        onChange={(e) =>
          onChange(
            options.find((o) => o.value === e.target.value)?.value ?? null
          )
        }
      >
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function UserFiltersBar({
  filters,
  onChange,
  countryOptions,
  sectorOptions,
}: {
  filters: UserFilters;
  onChange: (patch: Partial<UserFilters>) => void;
  countryOptions: Option[];
  sectorOptions: Option[];
}) {
  const byJoinDate = filters.joinedFrom !== null || filters.joinedTo !== null;
  const [listOpen, setListOpen] = useState(false);
  const listed = filters.emails.length;

  return (
    <div className="flex flex-col gap-3" role="search">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-64">
          <FieldLabel htmlFor="search" className="text-xs">
            Search
          </FieldLabel>
          <Input
            id="search"
            size="sm"
            type="search"
            placeholder="Email, name or organization"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
          />
        </Field>
        {/* Plain text, not FieldLabel: a label would name the button
            "Email list" and hide its count from screen readers. */}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium">Email list</span>
          <Button
            size="sm"
            variant={listed > 0 ? "secondary" : "outline"}
            onClick={() => setListOpen(true)}
          >
            <ListChecksIcon />
            {listed > 0 ? countLabel(listed, "email") : "Paste emails"}
          </Button>
        </div>
        <div className="flex w-44 flex-col gap-1">
          <span className="text-xs font-medium">User type</span>
          <Select
            multiple
            value={filters.userTypes}
            onValueChange={(value) =>
              onChange({
                userTypes: Array.isArray(value)
                  ? (value as UserFilters["userTypes"])
                  : [],
              })
            }
          >
            <SelectTrigger size="sm" aria-label="User type">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectPopup>
              {USER_TYPE_OPTIONS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
        <FilterSelect
          id="audience"
          label="Internal or external"
          anyLabel="All users"
          options={AUDIENCE_OPTIONS}
          value={filters.audience}
          onChange={(audience) => onChange({ audience })}
        />
        <FilterSelect
          id="country"
          label="Country"
          anyLabel="All countries"
          options={countryOptions}
          value={filters.country}
          onChange={(country) => onChange({ country })}
        />
        <FilterSelect
          id="sector"
          label="Sector"
          anyLabel="All sectors"
          options={sectorOptions}
          value={filters.sector}
          onChange={(sector) => onChange({ sector })}
        />
        <FilterSelect
          id="profile"
          label="Profile"
          anyLabel="Any"
          options={PROFILE_OPTIONS}
          value={filters.profile}
          onChange={(profile) => onChange({ profile })}
        />
        <FilterSelect
          id="signup-source"
          label="Signup source"
          anyLabel="Any source"
          options={SIGNUP_SOURCE_OPTIONS}
          value={filters.signupSource}
          onChange={(signupSource) => onChange({ signupSource })}
        />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-auto">
          <FieldLabel htmlFor="joined-from" className="text-xs">
            Joined from
          </FieldLabel>
          <Input
            id="joined-from"
            size="sm"
            type="date"
            max={filters.joinedTo ?? undefined}
            value={filters.joinedFrom ?? ""}
            onChange={(e) => onChange({ joinedFrom: e.target.value || null })}
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="joined-to" className="text-xs">
            Joined to
          </FieldLabel>
          <Input
            id="joined-to"
            size="sm"
            type="date"
            min={filters.joinedFrom ?? undefined}
            value={filters.joinedTo ?? ""}
            onChange={(e) => onChange({ joinedTo: e.target.value || null })}
          />
        </Field>
        {byJoinDate && (
          // Level with the inputs, beside the dates it explains.
          <p className="flex h-9 items-center text-xs text-muted-foreground">
            Users with no join date are left out while a join date is set.
          </p>
        )}
      </div>
      <FormDialog
        open={listOpen}
        title="Find users by email"
        onClose={() => setListOpen(false)}
      >
        <EmailListForm
          emails={filters.emails}
          onApply={(emails) => {
            onChange({ emails });
            setListOpen(false);
          }}
        />
      </FormDialog>
    </div>
  );
}

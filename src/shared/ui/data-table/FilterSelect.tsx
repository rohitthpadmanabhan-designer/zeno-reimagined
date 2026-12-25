import { Label } from "@/src/shared/ui/coss/label";
import type { Option } from "@/src/shared/lib/data-table";

/** A labelled single-choice filter; `anyLabel` is its off state (null). */
export function FilterSelect<T extends string>({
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
  options: readonly Option<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <div className="flex w-auto flex-col gap-1">
      <Label htmlFor={id} className="text-xs sm:text-xs">
        {label}
      </Label>
      <select
        id={id}
        value={value ?? ""}
        onChange={(e) =>
          onChange(
            options.find((o) => o.value === e.target.value)?.value ?? null
          )
        }
        className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">{anyLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

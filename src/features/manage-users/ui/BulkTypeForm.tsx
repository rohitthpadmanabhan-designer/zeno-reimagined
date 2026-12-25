import { useState } from "react";
import { toSentenceCase } from "@/src/shared/lib/format-text/format-text";
import { Button } from "@/src/shared/ui/coss/button";
import {
  DialogClose,
  DialogFooter,
  DialogPanel,
} from "@/src/shared/ui/coss/dialog";
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Select } from "@/src/shared/ui/coss/select";
import { cn } from "@/src/shared/lib/cn";
import { countLabel, formatCount, usersLabel } from "../lib/format";
import type { ManagedUser } from "../lib/managed-user";
import {
  BULK_USER_TYPES,
  changeGroups,
  planBulkChange,
  type BulkUserType,
  type TypeChange,
} from "../lib/type-changes";

/** The body of the change-type dialog; it mounts on each open, so no type starts chosen. */
export function BulkTypeForm({
  users,
  onConfirm,
}: {
  users: readonly ManagedUser[];
  onConfirm: (changes: TypeChange[]) => void;
}) {
  const [to, setTo] = useState<BulkUserType | null>(null);
  const plan = to ? planBulkChange(users, to) : null;
  const n = plan?.changes.length ?? 0;

  return (
    <>
      <DialogPanel className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="bulk-user-type">New type</FieldLabel>
          <select
            id="bulk-user-type"
            aria-label="New type"
            className="h-8 w-44 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
            value={to ?? ""}
            onChange={(e) =>
              setTo(BULK_USER_TYPES.find((t) => t === e.target.value) ?? null)
            }
          >
            <option value="" disabled>
              Choose a type
            </option>
            {BULK_USER_TYPES.map((t) => (
              <option key={t} value={t}>
                {toSentenceCase(t)}
              </option>
            ))}
          </select>
        </Field>
        {plan && (
          <div className="flex flex-col gap-1 text-sm" aria-live="polite">
            {changeGroups(plan).map(({ from, count, demotes }) => (
              <p
                key={from}
                className={cn(demotes && "text-amber-600 dark:text-amber-400")}
              >
                {formatCount(count)} {toSentenceCase(from)} →{" "}
                {toSentenceCase(plan.to)}
                {demotes && ` (loses ${from} access)`}
              </p>
            ))}
            {n === 0 && <p>Nobody here needs this change.</p>}
            {plan.unchanged > 0 && (
              <p className="text-muted-foreground">
                {formatCount(plan.unchanged)} already {toSentenceCase(plan.to)},
                left as they are.
              </p>
            )}
            {plan.leftOut.superuser > 0 && (
              <p className="text-muted-foreground">
                {countLabel(plan.leftOut.superuser, "superuser")} left out:
                change superusers one at a time.
              </p>
            )}
            {plan.leftOut.machine > 0 && (
              <p className="text-muted-foreground">
                {countLabel(plan.leftOut.machine, "machine account")} left out:
                they can&apos;t be changed here.
              </p>
            )}
          </div>
        )}
      </DialogPanel>
      <DialogFooter>
        <DialogClose render={<Button variant="outline">Cancel</Button>} />
        <Button
          variant="default"
          disabled={n === 0}
          onClick={() => plan && onConfirm(plan.changes)}
        >
          {n > 0 ? `Change ${usersLabel(n)}` : "Change users"}
        </Button>
      </DialogFooter>
    </>
  );
}

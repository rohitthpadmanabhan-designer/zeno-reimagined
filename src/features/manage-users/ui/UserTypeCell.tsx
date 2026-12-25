import type { AssignableUserType } from "@/app/schemas/api/admin/users/patch";
import { toSentenceCase } from "@/src/shared/lib/format-text/format-text";
import { Badge } from "@/src/shared/ui/coss/badge";
import type { ManagedUser } from "../lib/managed-user";
import { ASSIGNABLE_USER_TYPES } from "../lib/user-types";

export function UserTypeCell({
  user,
  shownType,
  isSelf,
  isSaving,
  onChange,
}: {
  user: ManagedUser;
  /** Differs from the user's type while a change is confirmed or saved. */
  shownType: string;
  isSelf: boolean;
  isSaving: boolean;
  onChange: (from: AssignableUserType, to: AssignableUserType) => void;
}) {
  // Machine accounts are set up by the backend, not changed here.
  if (user.userType === "machine")
    return (
      <Badge size="sm" variant="secondary">
        Machine
      </Badge>
    );
  const from = user.userType;

  return (
    <select
      aria-label={`User type for ${user.email}`}
      disabled={isSaving}
      className="h-7 w-28 rounded-md border border-input bg-background px-2 text-xs text-foreground shadow-xs focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
      value={shownType}
      onChange={(e) => {
        const to = ASSIGNABLE_USER_TYPES.find((t) => t === e.target.value);
        if (to) onChange(from, to);
      }}
    >
      {ASSIGNABLE_USER_TYPES.map((t) => (
        // Self-demote guard: the backend rejects it; disabled here too.
        <option key={t} value={t} disabled={isSelf && t !== "superuser"}>
          {toSentenceCase(t)}
        </option>
      ))}
    </select>
  );
}

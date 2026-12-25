import { useMemo } from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
import { Button } from "@/src/shared/ui/coss/button";
import { emailsWithoutAccount } from "../lib/email-list";
import { formatCount } from "../lib/format";
import type { ManagedUser } from "../lib/managed-user";

/**
 * How many listed emails have an account, and which do not. Counted against
 * `users`, every loaded user and not the filtered ones: "no account" means
 * none at all.
 */
export function EmailListSummary({
  emails,
  users,
  onClear,
}: {
  emails: string[];
  users: ManagedUser[];
  onClear: () => void;
}) {
  const withoutAccount = useMemo(
    () => emailsWithoutAccount(users, emails),
    [users, emails]
  );
  const found = emails.length - withoutAccount.length;

  const { copyToClipboard, isCopied } = useCopyToClipboard({ timeout: 2000 });

  return (
    <div className="flex flex-col gap-1 rounded-md border border-border bg-muted/40 p-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <p>
          Email list: {formatCount(found)} of {formatCount(emails.length)} have
          an account.
        </p>
        {withoutAccount.length > 0 && (
          <Button
            size="xs"
            variant="ghost"
            onClick={() => copyToClipboard(withoutAccount.join("\n"))}
          >
            {isCopied ? <CheckIcon /> : <CopyIcon />}
            {isCopied
              ? "Copied"
              : `Copy the ${formatCount(withoutAccount.length)} with no account`}
          </Button>
        )}
        <Button
          size="xs"
          variant="ghost"
          className="ml-auto text-primary"
          onClick={onClear}
        >
          Clear list
        </Button>
      </div>
      {withoutAccount.length > 0 && (
        <p className="break-all text-muted-foreground">
          No account: {withoutAccount.join(", ")}
        </p>
      )}
    </div>
  );
}

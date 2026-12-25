import { useState } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  DialogClose,
  DialogFooter,
  DialogPanel,
} from "@/src/shared/ui/coss/dialog";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/ui/coss/field";
import { Textarea } from "@/src/shared/ui/coss/textarea";
import { countLabel } from "../lib/format";
import { parseEmailList } from "../lib/email-list";

/** The body of the paste-emails dialog; it mounts on each open, so the text starts fresh. */
export function EmailListForm({
  emails,
  onApply,
}: {
  emails: string[];
  onApply: (emails: string[]) => void;
}) {
  const [text, setText] = useState(() => emails.join("\n"));
  const parsed = parseEmailList(text);
  const count = parsed.emails.length;

  return (
    <>
      <DialogPanel className="flex flex-col gap-3">
        <Field>
          <FieldLabel htmlFor="email-list-text">Emails</FieldLabel>
          <Textarea
            id="email-list-text"
            autoFocus
            rows={10}
            className="font-mono text-sm"
            placeholder={"ana@example.org\nbo@example.org"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <FieldDescription>
            One per line, or separated by commas, semicolons or spaces.
          </FieldDescription>
        </Field>
        <p className="text-sm" aria-live="polite">
          {countLabel(count, "email")} found
        </p>
        {parsed.glued.length > 0 && (
          <p className="text-sm text-amber-600 dark:text-amber-400">
            {countLabel(parsed.glued.length, "piece has", "pieces have")}{" "}
            several emails run together. Put each email on its own line:{" "}
            <span className="font-mono break-all">{parsed.glued[0]}</span>
          </p>
        )}
      </DialogPanel>
      <DialogFooter>
        {emails.length > 0 && (
          <Button
            variant="ghost"
            className="mr-auto"
            onClick={() => onApply([])}
          >
            Clear list
          </Button>
        )}
        <DialogClose render={<Button variant="outline">Cancel</Button>} />
        <Button
          variant="default"
          disabled={count === 0}
          onClick={() => onApply(parsed.emails)}
        >
          Filter by {countLabel(count, "email")}
        </Button>
      </DialogFooter>
    </>
  );
}

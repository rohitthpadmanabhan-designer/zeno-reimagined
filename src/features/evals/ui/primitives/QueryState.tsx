import { Spinner } from "@/src/shared/ui/coss/spinner";
import { InlineAlert } from "./InlineAlert";

/** Shared loading/error rendering for the data queries; renders null when
 * the query has data (the caller then renders the real content). */
export function QueryState({
  isLoading,
  error,
  what,
}: {
  readonly isLoading: boolean;
  readonly error: Error | null;
  readonly what: string;
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12">
        <Spinner className="size-4" />
        <p className="text-sm text-muted-foreground/70">Loading {what}…</p>
      </div>
    );
  }
  if (error) {
    return (
      <InlineAlert
        status="error"
        title={`Could not load ${what}`}
        message={error.message}
      />
    );
  }
  return null;
}

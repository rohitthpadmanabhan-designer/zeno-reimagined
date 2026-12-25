import { Button } from "@/src/shared/ui/coss/button";

/** A bordered message for a list with nothing to show, with an optional way to clear filters. */
export function EmptyState({
  message,
  onClearFilters,
}: {
  message: string;
  onClearFilters?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md border border-border py-10 text-muted-foreground">
      <p>{message}</p>
      {onClearFilters && (
        <Button
          size="xs"
          variant="ghost"
          className="text-primary"
          onClick={onClearFilters}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

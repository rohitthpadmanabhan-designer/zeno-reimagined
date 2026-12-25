import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/ui/coss/alert";
import { Spinner } from "@/src/shared/ui/coss/spinner";

/** Loading and error rendering for the page's queries; null once loaded. */
export function QueryState({
  isLoading,
  error,
}: {
  readonly isLoading: boolean;
  readonly error: Error | null;
}) {
  if (error) {
    return (
      <Alert variant="error" className="my-6 rounded-md">
        <AlertTitle>Could not load the benchmark results</AlertTitle>
        <AlertDescription className="whitespace-pre-wrap">
          {error.message}
        </AlertDescription>
      </Alert>
    );
  }
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16">
        <Spinner className="size-4" />
        <p className="text-sm text-muted-foreground">
          Loading the benchmark results…
        </p>
      </div>
    );
  }
  return null;
}

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/src/shared/ui/coss/alert";

interface InlineAlertProps {
  readonly status: "info" | "warning" | "error" | "success";
  readonly title?: string;
  readonly message: string;
}

/** Thin wrapper over Coss Alert for fetch status / error messaging. */
export function InlineAlert({ status, title, message }: InlineAlertProps) {
  return (
    <Alert variant={status} className="rounded-md">
      {title ? <AlertTitle>{title}</AlertTitle> : null}
      <AlertDescription className="whitespace-pre-wrap">
        {message}
      </AlertDescription>
    </Alert>
  );
}

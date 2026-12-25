interface JsonBlockProps {
  readonly value: unknown;
  readonly maxHeight?: string;
}

/** Pretty-printed JSON in a scrollable monospace block. */
export function JsonBlock({ value, maxHeight = "400px" }: JsonBlockProps) {
  let text: string;
  try {
    text = JSON.stringify(value, null, 2) ?? "null";
  } catch {
    text = String(value);
  }
  return (
    <pre
      className="overflow-auto rounded-md bg-muted/40 p-3 font-mono text-xs break-words whitespace-pre-wrap"
      style={{ maxHeight }}
    >
      {text}
    </pre>
  );
}

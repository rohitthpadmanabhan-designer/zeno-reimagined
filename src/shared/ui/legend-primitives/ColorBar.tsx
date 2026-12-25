import { cn } from "@/src/shared/lib/cn";

/**
 * ColorBar component rendering a horizontal color bar (gradient or solid).
 * @param props.color - CSS color or gradient string.
 */
export function ColorBar(props: { color: string; borderRadius?: string }) {
  const { color, borderRadius = "full" } = props;

  return (
    <div
      aria-hidden
      className={cn(
        "h-2 w-full shadow-[inset_0_0_0_1px_#f4f4f5]",
        borderRadius === "full" ? "rounded-full" : undefined
      )}
      style={{
        background: color,
        borderRadius: borderRadius !== "full" ? borderRadius : undefined,
      }}
    />
  );
}

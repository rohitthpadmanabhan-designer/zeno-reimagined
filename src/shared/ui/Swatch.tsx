import { isPaintReference } from "@/src/shared/lib/paint";

/**
 * Series swatch — an SVG rect when the fill is a hatch pattern (see
 * `isPaintReference`), else a box. Defaults to the legend's 14×10; the
 * tooltip shares it at its own smaller size.
 */
export function Swatch({
  color,
  width = 14,
  height = 10,
}: {
  color: string;
  width?: number;
  height?: number;
}) {
  if (isPaintReference(color)) {
    return (
      <span
        className="inline-block shrink-0 leading-none"
        style={{ width: `${width}px`, height: `${height}px` }}
      >
        <svg width={width} height={height} aria-hidden focusable="false">
          <rect width={width} height={height} rx="2" fill={color} />
        </svg>
      </span>
    );
  }
  return (
    <div
      className="shrink-0 rounded-[2px]"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: color,
      }}
    />
  );
}

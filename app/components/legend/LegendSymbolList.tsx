import { ReactNode } from "react";

import { SymbolColorValue } from "@/src/shared/ui/legend-primitives/types";

export type LegendSymbolItem = SymbolColorValue &
  (
    | {
        type: "line" | "dashed";
        icon?: never;
      }
    | {
        type?: never;
        icon?: never;
      }
    | {
        type: "icon";
        icon: ReactNode;
      }
  );

/**
 * LegendSymbolList component rendering a vertical list of color swatches with
 * labels.
 */
export function LegendSymbolList(props: {
  items: LegendSymbolItem[];
  unit?: string;
}) {
  const { unit, items } = props;

  return (
    <ul className="m-0 flex w-full list-none flex-col gap-2 p-0">
      {items.map((item) => (
        <li className="flex items-center gap-2" key={item.color}>
          {item.type === "line" ? (
            <div
              className="mt-px w-4 border-b-2 border-solid"
              style={{ borderColor: item.color }}
            />
          ) : item.type === "dashed" ? (
            <div
              className="mt-px w-4 border-b-2 border-dashed"
              style={{ borderColor: item.color }}
            />
          ) : item.type === "icon" ? (
            <div className="flex size-4 items-center justify-center">
              {item.icon}
            </div>
          ) : (
            <span
              aria-hidden
              className="inline-block size-3 shrink-0 rounded-xs border border-black/10"
              style={{ backgroundColor: item.color }}
            />
          )}{" "}
          {item.label}
          {unit && ` (${unit})`}
        </li>
      ))}
    </ul>
  );
}

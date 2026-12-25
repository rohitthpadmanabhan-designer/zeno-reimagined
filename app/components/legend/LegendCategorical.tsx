import { Tooltip } from "@/src/shared/ui/tooltip";
import { SymbolColorValue } from "@/src/shared/ui/legend-primitives/types";
import { ColorBar } from "@/src/shared/ui/legend-primitives/ColorBar";

/**
 * LegendCategorical component rendering a grid of categorical color blocks with
 * labels.
 * @param props.items - Array of color/value pairs to display.
 */
export function LegendCategorical(props: { items: SymbolColorValue[] }) {
  const { items } = props;

  return (
    <ul className="m-0 grid w-full list-none grid-cols-[repeat(auto-fit,minmax(3rem,1fr))] gap-1 p-0">
      {items.map((item) => (
        <li key={item.color} className="flex max-w-full flex-col">
          <Tooltip
            content={item.value}
            positioning={{ placement: "top" }}
            openDelay={50}
            showArrow
          >
            <div className="w-full">
              <ColorBar color={item.color} borderRadius="3px" />
              <p className="overflow-hidden text-ellipsis whitespace-nowrap">
                {item.value}
              </p>
            </div>
          </Tooltip>
        </li>
      ))}
    </ul>
  );
}

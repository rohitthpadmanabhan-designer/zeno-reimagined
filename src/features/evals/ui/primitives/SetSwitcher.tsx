import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import type { EvalSet } from "../../model/types";

const LABELS: Record<EvalSet, string> = {
  gold: "GOLD",
  challenge: "CHALLENGE",
};

/** Segmented GOLD/CHALLENGE switcher, synced to `?set=` by the caller. */
export function SetSwitcher({
  value,
  onChange,
}: {
  readonly value: EvalSet;
  readonly onChange: (set: EvalSet) => void;
}) {
  const keys = Object.keys(LABELS) as EvalSet[];
  return (
    <div className="inline-flex -space-x-px">
      {keys.map((set, idx) => (
        <Button
          key={set}
          size="xs"
          variant="outline"
          onClick={() => onChange(set)}
          className={cn(
            idx === 0 ? "rounded-r-none" : "rounded-l-none",
            value === set ? "bg-muted font-semibold" : "font-normal"
          )}
        >
          {LABELS[set]}
        </Button>
      ))}
    </div>
  );
}

import { Badge } from "@/src/shared/ui/coss/badge";

/** Grey "VIEW ONLY" chip for contextual-only datasets (no analytics endpoint). */
export function ViewOnlyBadge() {
  return (
    <Badge
      variant="secondary"
      size="sm"
      className="h-auto shrink-0 rounded-[4px] bg-[#F4F5F6] px-[5px] py-[2px] font-mono text-[9px] font-normal leading-[12px] text-[#3A4048]"
    >
      VIEW ONLY
    </Badge>
  );
}

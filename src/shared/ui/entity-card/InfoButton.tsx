import { InfoIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Tooltip } from "@/src/shared/ui/tooltip";

/**
 * The (i) button on a card. Stops propagation so it never also triggers the
 * card's own click (a row toggle, a link).
 */
export function InfoButton({
  title,
  label,
  onClick,
}: {
  /** The item the button is about; completes the accessible name. */
  title: string;
  /** Tooltip and the start of the accessible name: "{label}: {title}". */
  label: string;
  onClick: () => void;
}) {
  return (
    <Tooltip
      content={label}
      positioning={{ placement: "top" }}
      showArrow
      variant="dark"
    >
      <Button
        aria-label={`${label}: ${title}`}
        size="icon-xs"
        variant="ghost"
        className="shrink-0 text-[#656E7B]"
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <InfoIcon size={16} />
      </Button>
    </Tooltip>
  );
}

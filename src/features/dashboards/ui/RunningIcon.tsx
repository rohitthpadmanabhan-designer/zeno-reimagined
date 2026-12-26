import { SpinnerGapIcon } from "@phosphor-icons/react";

/** The stepped spinner a dashboard card shows while its request runs. */
export default function RunningIcon({ size }: { size: number }) {
  return (
    <span
      className="flex items-center animate-[spin_1s_steps(8,end)_infinite]"
      aria-hidden
    >
      <SpinnerGapIcon size={size} />
    </span>
  );
}

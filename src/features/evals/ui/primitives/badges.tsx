import {
  CheckCircleIcon,
  CircleDashedIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { isCanonicalChallenge, isOfficialGold } from "../../lib/comparability";
import type { RunHeader, Verdict } from "../../model/types";

/**
 * Canonical/diagnostic badge for a run. CHALLENGE doctrine: only prod,
 * default profile, 3 trials publishes rates — everything else is
 * directional. GOLD: 3 trials is the official tier, 1 trial is smoke.
 */
export function RunTierBadge({ run }: { readonly run: RunHeader }) {
  if (run.caseset === "challenge") {
    return isCanonicalChallenge(run) ? (
      <Badge variant="success">
        Canonical (prod · default · {run.numTrials} trials)
      </Badge>
    ) : (
      <Badge variant="warning">
        Diagnostic · {run.numTrials} {run.numTrials === 1 ? "trial" : "trials"}{" "}
        · not canonical
      </Badge>
    );
  }
  return isOfficialGold(run) ? (
    <Badge variant="success">Official ({run.numTrials} trials)</Badge>
  ) : (
    <Badge variant="secondary">
      Smoke ({run.numTrials} {run.numTrials === 1 ? "trial" : "trials"})
    </Badge>
  );
}

const VERDICT_STYLE: Record<
  Verdict,
  {
    variant: "success" | "error" | "warning" | "secondary";
    label: string;
    icon: React.ReactNode;
  }
> = {
  pass: { variant: "success", label: "pass", icon: <CheckCircleIcon /> },
  fail: { variant: "error", label: "fail", icon: <XCircleIcon /> },
  error: { variant: "warning", label: "error", icon: <WarningCircleIcon /> },
  uncovered: {
    variant: "secondary",
    label: "uncovered",
    icon: <CircleDashedIcon />,
  },
};

export function VerdictChip({ verdict }: { readonly verdict: Verdict }) {
  const style = VERDICT_STYLE[verdict];
  return (
    <Badge variant={style.variant}>
      {style.icon}
      {style.label}
    </Badge>
  );
}

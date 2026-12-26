import { useState } from "react";
import { CheckIcon, SquaresFourIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { useTranslation } from "@/src/shared/lib/i18n";

import RemoveAnalysisDialog from "./RemoveAnalysisDialog";
import { useAddInsightToDashboard } from "./useAddInsightToDashboard";

/**
 * Chat-side "Add to dashboard" toggle. The target dashboard, ownership check,
 * toggle state and add/remove behaviour all come from
 * `useAddInsightToDashboard`; this component only renders the button, and only
 * when the analysis is actually addable (a dashboard the viewer owns).
 *
 * Removal confirms first when the dashboard module carries hand-arranged
 * config, which the delete would discard — see `RemoveAnalysisDialog`.
 */
export default function AddToDashboardToggle({
  insightId,
}: {
  insightId: string;
}) {
  const { t } = useTranslation();
  const { addable, added, removeNeedsConfirm, pending, toggle } =
    useAddInsightToDashboard(insightId);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!addable) return null;

  return (
    <>
      <Button
        size="xs"
        variant={added ? "default" : "outline"}
        onClick={() => (removeNeedsConfirm ? setConfirmOpen(true) : toggle())}
        disabled={pending}
        className={`h-6 rounded-sm ${added ? "" : "text-neutral-500"}`}
        aria-pressed={added}
        title={
          added
            ? t("dashboards.addAnalysis.remove.tooltip")
            : t("dashboards.addAnalysis.add.tooltip")
        }
      >
        {pending ? (
          <Spinner className="size-3" />
        ) : added ? (
          <CheckIcon size={12} />
        ) : (
          <SquaresFourIcon size={12} />
        )}
        {added
          ? t("dashboards.modules.onDashboard")
          : t("dashboards.addAnalysis.add")}
      </Button>
      <RemoveAnalysisDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        customized
        onConfirm={toggle}
      />
    </>
  );
}

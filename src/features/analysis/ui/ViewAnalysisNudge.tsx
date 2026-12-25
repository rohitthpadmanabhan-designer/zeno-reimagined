import { CheckIcon, ChartLineIcon } from "@phosphor-icons/react";

import useChatStore from "@/app/store/chatStore";
import { trackEvent } from "@/src/shared/lib/analytics/track-event";
import type { ViewAnalysisSuggestion } from "@/src/entities/chat";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

import { analysisErrorKey } from "../model/analysis-error";
import { useAnalysis } from "./use-analysis";

/**
 * Direct-analysis "View Analysis" nudge — the in-chat replacement for the old
 * map popup (AnalysisCTA). Accepting it runs the analysis straight against the
 * analytics API (useAnalysis) and renders the result in the insight workspace,
 * rather than sending a generative prompt to the agent like AnalyseNudge.
 */
export default function ViewAnalysisNudge({
  messageId,
  suggestion,
}: {
  messageId: string;
  suggestion: ViewAnalysisSuggestion;
}) {
  const { t } = useTranslation();
  const { status, error, run } = useAnalysis();
  const accepted = suggestion.accepted ?? false;
  const running = status === "running";

  const handleViewAnalysis = () => {
    if (accepted) return;
    trackEvent({
      event: "nudge_click",
      nudge_type: "view_analysis",
      dataset_name: suggestion.datasetName,
      dataset_id: suggestion.datasetId,
      area_name: suggestion.area.name,
    });
    useChatStore.getState().acceptViewAnalysisNudge(messageId);
    run({
      area: suggestion.area,
      dataset: { id: suggestion.datasetId, name: suggestion.datasetName },
      startDate: suggestion.startDate,
      endDate: suggestion.endDate,
    });
  };

  const label = t("analysis.nudge.view", {
    dataset: suggestion.datasetName,
    area: suggestion.area.name,
  });

  return (
    <>
      <Button
        variant="outline"
        className={cn(
          "h-auto min-h-10 w-full justify-start gap-2 rounded-lg px-3 py-2 text-left text-xs font-light whitespace-normal",
          accepted
            ? "border-[var(--zeno-primary-500)]"
            : "border-border hover:border-primary/50 hover:bg-[var(--zeno-primary-50)]"
        )}
        onClick={handleViewAnalysis}
        disabled={accepted}
      >
        {accepted ? (
          <CheckIcon weight="bold" className="text-primary" />
        ) : (
          <ChartLineIcon weight="regular" className="text-primary" />
        )}
        {running
          ? t("analysis.nudge.loading", { area: suggestion.area.name })
          : label}
      </Button>
      {status === "error" && error && (
        <p className="mt-1 text-xs text-red-500">
          {t(analysisErrorKey(error))}
        </p>
      )}
    </>
  );
}

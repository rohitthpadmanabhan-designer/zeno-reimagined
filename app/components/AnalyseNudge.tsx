import { CheckIcon, SparkleIcon } from "@phosphor-icons/react";
import { AnalyseSuggestion } from "@/src/entities/chat";
import useChatStore from "@/app/store/chatStore";
import { cn } from "@/src/shared/lib/cn";
import { trackEvent } from "@/src/shared/lib/analytics/track-event";
import { runAnalysis } from "@/app/lib/analysis/runAnalysis";
import { analyseNudgeLabel } from "@/src/shared/config/ui-labels";
import { Button } from "@/src/shared/ui/coss/button";

export default function AnalyseNudge({
  messageId,
  suggestion,
}: {
  messageId: string;
  suggestion: AnalyseSuggestion;
}) {
  // Accepted state lives on the message so the card survives re-mounts and
  // accepted nudges persist in the thread when a new selection is made.
  const accepted = suggestion.accepted ?? false;

  const handleAnalyse = () => {
    if (accepted) return;
    trackEvent({
      event: "nudge_click",
      nudge_type: "generate_insight",
      dataset_name: suggestion.datasetName,
      area_name: suggestion.areaName,
    });
    useChatStore.getState().acceptAnalyseNudge(messageId);
    runAnalysis(suggestion);
  };

  // Matches the agent prompt wording (buildAnalysisPrompt) so the message the
  // user sends on accept reads identically to the button they clicked.
  const label = analyseNudgeLabel(suggestion.datasetName, suggestion.areaName);

  return (
    <Button
      variant="outline"
      className={cn(
        "h-auto min-h-10 w-full justify-start gap-2 rounded-lg px-3 py-2 text-left text-xs font-light whitespace-normal",
        accepted
          ? "border-[var(--zeno-primary-500)]"
          : "border-border hover:border-primary hover:bg-[var(--zeno-primary-50)]"
      )}
      onClick={handleAnalyse}
      disabled={accepted}
    >
      {accepted ? (
        <CheckIcon weight="bold" color="var(--primary)" />
      ) : (
        <SparkleIcon weight="thin" color="var(--primary)" />
      )}
      {label}
    </Button>
  );
}

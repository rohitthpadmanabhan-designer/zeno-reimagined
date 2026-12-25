import { useState } from "react";
import { CheckIcon } from "@phosphor-icons/react";
import { Nudge } from "@/src/entities/chat";
import useChatStore from "@/app/store/chatStore";
import { cn } from "@/src/shared/lib/cn";
import { trackEvent } from "@/src/shared/lib/analytics/track-event";
import {
  addSuggestedDatasetToMap,
  datasetChoiceEntry,
  recommendedOptionIndex,
} from "@/app/utils/nudgeDataset";

/**
 * Renders a nudge — the agent asking the user to pick one of several options.
 */
export default function ChatNudge({ nudge }: { nudge: Nudge }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const recommendedIndex = recommendedOptionIndex(nudge);

  const handlePick = (index: number) => {
    if (selectedIndex !== null) return;
    setSelectedIndex(index);

    const dataset = datasetChoiceEntry(nudge, index);
    trackEvent({
      event: "nudge_click",
      nudge_type: "dataset_choice",
      dataset_name: dataset?.dataset_name ?? nudge.options[index],
      dataset_id: dataset?.dataset_id,
    });
    if (dataset) addSuggestedDatasetToMap(dataset);

    useChatStore.getState().sendMessage(nudge.options[index], "human_input");
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {nudge.type === "dataset_choice" && (
        <p className="text-xs leading-[18px] text-muted-foreground">
          Pick one to continue and I&apos;ll run the analysis:
        </p>
      )}
      <div className="flex flex-col gap-3">
        {nudge.options.map((option, index) => {
          const dataset = datasetChoiceEntry(nudge, index);
          const isRecommended = !!dataset && index === recommendedIndex;
          const isPicked = selectedIndex === index;
          const isDisabled = selectedIndex !== null && !isPicked;
          return (
            <div
              key={`${index}-${option}`}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border px-3 py-2 transition-[border-color] duration-150 ease-in-out",
                isPicked
                  ? "border-[var(--zeno-primary-500)] bg-[var(--zeno-primary-500)]"
                  : isRecommended
                    ? "border-primary bg-card"
                    : "border-neutral-400 bg-card",
                isDisabled
                  ? "pointer-events-none cursor-default opacity-40"
                  : "cursor-pointer",
                !isDisabled && !isPicked && "hover:border-primary"
              )}
              onClick={() => handlePick(index)}
            >
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p
                  className={cn(
                    "text-xs leading-4 font-semibold",
                    isPicked ? "text-primary-foreground" : "text-foreground"
                  )}
                >
                  {option}
                </p>
                {dataset?.reason && (
                  <p
                    className={cn(
                      "text-xs leading-4",
                      isPicked ? "text-primary-foreground" : "text-foreground"
                    )}
                  >
                    {dataset.reason}
                  </p>
                )}
              </div>
              {isPicked && (
                <CheckIcon
                  size={16}
                  weight="bold"
                  className="shrink-0 text-primary-foreground"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

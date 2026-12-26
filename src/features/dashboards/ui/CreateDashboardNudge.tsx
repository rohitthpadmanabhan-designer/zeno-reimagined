import { useRouter } from "@/src/shared/lib/router";
import { SquaresFourIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import type { CreateDashboardSuggestion } from "@/src/entities/chat";
import { trackEvent } from "@/src/shared/lib/analytics/track-event";

import { useCreateDashboardForArea } from "./useCreateDashboardForArea";

/**
 * In-chat "Create Dashboard" nudge — presentational sibling of AnalyseNudge /
 * ViewAnalysisNudge.
 *
 * The label is derived, not stored: it asks the dashboards list whether this
 * area already has a dashboard on every render. So after a create, the same
 * card relabels itself from "Create …" to "Open …" as soon as the list
 * invalidation lands — no accepted state to track, and the card stays correct
 * if the user makes (or deletes) the dashboard by some other route.
 */
export default function CreateDashboardNudge({
  suggestion,
}: {
  suggestion: CreateDashboardSuggestion;
}) {
  const router = useRouter();
  const { existing, isResolving, isCreating, create } =
    useCreateDashboardForArea(suggestion);

  const label = existing
    ? `Open ${suggestion.areaName} Dashboard`
    : `Create Dashboard for ${suggestion.areaName}`;

  const handleClick = () => {
    trackEvent({
      event: "nudge_click",
      nudge_type: existing ? "open_dashboard" : "create_dashboard",
      area_name: suggestion.areaName,
    });
    if (existing) {
      router.push(`/dashboards/${existing.id}`);
      return;
    }
    void create();
  };

  return (
    <Button
      variant="outline"
      className="w-full justify-start gap-2 px-3 py-2 h-auto min-h-10 text-xs font-light text-left whitespace-normal rounded-lg border-border hover:bg-primary/5 hover:border-primary/40"
      onClick={handleClick}
      // Disabled until the dashboards list resolves: until then we can't tell
      // "create" from "open", and a click would make a second dashboard for an
      // area that already has one.
      disabled={isResolving || isCreating}
    >
      <SquaresFourIcon weight="regular" className="text-primary shrink-0" />
      {isCreating ? `Creating ${suggestion.areaName} Dashboard…` : label}
    </Button>
  );
}

import { useState } from "react";
import {
  ArrowsOutIcon,
  ArrowsOutLineHorizontalIcon,
  ChatTeardropDotsIcon,
  DotsSixVerticalIcon,
  PencilSimpleIcon,
  XIcon,
} from "@phosphor-icons/react";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/src/shared/ui/coss/alert-dialog";
import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { useTranslation } from "@/src/shared/lib/i18n";

import AnalysisParametersToggle, {
  AnalysisInputsChips,
  AnalysisParamsChips,
} from "@/app/components/widgets/AnalysisParameters";
import type { ParamChipData } from "@/app/components/widgets/analysis-params-utils";
import { toaster } from "@/src/shared/ui/toaster";
import type { InsightWidget } from "@/src/entities/insight";
import type { MapAreaAoi, MapWidgetLayer } from "../lib/mapWidgets";
import DashboardMapFullscreenDialog from "./DashboardMapFullscreenDialog";
import DashboardWidgetBody from "./DashboardWidgetBody";

/** The 14px widget title, shared with the export's document. */
export const WIDGET_TITLE_CLASS =
  "text-[14px] font-medium leading-[16px] text-[#172B7A] break-words";

/**
 * One dashboard card — the Figma "Analysis" container: a light-blue shell
 * with a header row (drag handle · insight title · owner actions), a
 * "What was analyzed" row, and the white chart card (`WidgetMessage`) — or the
 * map body (`DashboardMapWidget`) for map widgets — inside. Every widget on
 * the page is one of these, so the blue shell is the only box a dashboard
 * widget ever draws.
 *
 * The content is one of four kinds, in precedence order: a `placeholder`
 * line, a `map` layer, an insight `card`, or a caller's own `body`. A call
 * site passes the one it has and omits the rest.
 *
 * `card` is a single insight card, never a list: an insight with several
 * charts pages through them inside one shell (`DashboardInsightModule` owns
 * the pager and passes the chart on show). The `intro`, `footer` and
 * `headerActions` slots are what it hangs off the shell; `onRequestRemove`
 * lets it confirm removal with its own copy. A widget that is neither a
 * chart nor a map brings its whole body as `body` (the alerts widget's list
 * and map panes).
 */
export default function DashboardWidgetCard({
  title,
  card,
  map,
  aoi,
  viewportBbox,
  placeholder,
  removeMode,
  isOwner,
  isDouble,
  headerActions,
  intro,
  body,
  footer,
  paramChips,
  paramsAside,
  onArmDrag,
  onToggleSize,
  onRename,
  onRemove,
  onRequestRemove,
}: {
  title: string;
  /** The insight card to render. */
  card?: InsightWidget;
  /**
   * The params row's chips for a card with no insight to derive them from
   * (the alerts widget names its area, dataset and confidence tier this
   * way); an insight `card` brings its own.
   */
  paramChips?: ParamChipData[];
  /**
   * Rendered at the right of the params row, level with "What was analyzed" (the
   * alerts widget's latest alert date).
   */
  paramsAside?: React.ReactNode;
  /** The map layer to render for `widget_type: "map"` cells. */
  map?: MapWidgetLayer;
  /** The dashboard's area — outline, label + viewport fit for map cells. */
  aoi?: MapAreaAoi;
  /** Reserved `config.viewport` bbox override for map cells. */
  viewportBbox?: [number, number, number, number];
  /** Placeholder copy instead of any content (unsupported type / hidden insight). */
  placeholder?: string;
  /**
   * What `onRemove` actually does, which the confirm dialog explains:
   * `"widget"` deletes the widget from the dashboard, `"chart"` only hides
   * this chart within its analysis module (recoverable from Customize).
   */
  removeMode: "widget" | "chart";
  isOwner: boolean;
  isDouble: boolean;
  /** Owner actions rendered before the built-in ones (the analysis Customize menu). */
  headerActions?: React.ReactNode;
  /**
   * Rendered inside the shell above the body — the analysis narrative. Carries
   * its own padding, so a call site can align it with whatever it introduces.
   */
  intro?: React.ReactNode;
  /**
   * The body itself, for a card that has neither a chart (`card`) nor a map
   * (`map`) and is not a placeholder: rendered exactly where those would be.
   * Carries its own padding. The alerts widget renders its list and map
   * panes this way, inside the one shell every other widget draws.
   */
  body?: React.ReactNode;
  /** Rendered inside the shell below the body — the analysis chart pager. */
  footer?: React.ReactNode;
  /** Pointer down on the drag handle — arms the grid item's HTML5 drag. */
  onArmDrag: (event: React.PointerEvent) => void;
  onToggleSize: () => void;
  /** Persist a manual title (blank reverts to default); omitted disables rename. */
  onRename?: (name: string) => void;
  onRemove: () => void;
  /**
   * Takes over the X instead of the card's own confirm dialog, for a call site
   * whose removal needs different copy. `onRemove` is then the caller's to
   * fire once its own dialog is confirmed.
   */
  onRequestRemove?: () => void;
}) {
  const { t } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [paramsExpanded, setParamsExpanded] = useState(false);
  // null = not editing; a string is the in-progress title draft.
  const [draft, setDraft] = useState<string | null>(null);
  const editing = draft !== null;
  // The value just committed by a rename. The optimistic update lands a tick
  // after we leave edit mode, so without this the label would paint one frame
  // of the stale `title` prop — a visible flash. Held until the prop catches
  // up, then dropped during render (below).
  const [pending, setPending] = useState<string | null>(null);

  // Render-phase reconciliation: once the prop reflects the saved name (or a
  // fresh server value arrives, e.g. an error rollback), drop the override so
  // the prop is authoritative again. Runs before paint — no flash, no effect.
  if (pending !== null && title.trim() === pending) setPending(null);
  const displayTitle = pending ?? title;
  // An insight card shows its recorded inputs (or the not-recorded note);
  // a widget with no insight, such as alerts, its caller's chips.
  const inputsBody = card?.analysisInputs ? (
    <AnalysisInputsChips inputs={card.analysisInputs} />
  ) : paramChips?.length ? (
    <AnalysisParamsChips chips={paramChips} />
  ) : null;

  const commitRename = () => {
    const next = (draft ?? "").trim();
    setDraft(null);
    // Blank clears the override (revert to default); skip a no-op rename.
    if (next === title.trim()) return;
    // Blank reverts to a default this component can't compute, so only hold a
    // concrete new name to bridge the optimistic-update gap.
    if (next) setPending(next);
    onRename?.(next);
  };

  const addToConversation = () => {
    // False door — measure interest before building the real flow.
    toaster.create({
      title: t("dashboards.header.comingSoon"),
      description: t("dashboards.widget.addToChat.unavailable"),
      type: "info",
      duration: 3000,
    });
  };

  return (
    <div className="flex flex-col bg-[#F7F9FF] border border-[#DDE2F5] rounded-sm overflow-hidden">
      {/* Header — drag handle · title · actions (per the Figma LegendItemHeader) */}
      <div className="flex items-center gap-[4px] pl-[4px] pr-[12px] pt-[12px] pb-[8px]">
        {isOwner && (
          <span
            className="inline-flex items-center justify-center size-[16px] text-muted-foreground cursor-grab shrink-0"
            aria-label={t("dashboards.widget.drag")}
            onPointerDown={onArmDrag}
          >
            <DotsSixVerticalIcon size={16} />
          </span>
        )}
        {editing ? (
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setDraft(null);
            }}
            autoFocus
            aria-label={t("dashboards.widget.titleInput")}
            className={`flex-1 min-w-0 h-7 text-[14px] font-medium text-[#172B7A] border-0 border-b border-input rounded-none shadow-none focus-visible:ring-0 pr-0 ${
              isOwner ? "pl-0" : "pl-[8px]"
            }`}
          />
        ) : (
          <p
            className={`flex-1 min-w-0 ${WIDGET_TITLE_CLASS} ${
              isOwner ? "pl-0" : "pl-[8px]"
            }`}
          >
            {displayTitle}
          </p>
        )}
        {/* Viewers get full screen too, so it sits outside the owner cluster. */}
        {map && (
          <Button
            aria-label={t("dashboards.widget.fullscreen")}
            title={t("dashboards.widget.fullscreen")}
            size="icon-xs"
            variant="ghost"
            className="size-[20px] text-muted-foreground shrink-0"
            onClick={() => setFullscreen(true)}
          >
            <ArrowsOutIcon size={16} />
          </Button>
        )}
        {isOwner && (
          <div className="flex items-center gap-[4px] shrink-0">
            {headerActions}
            {onRename && !editing && (
              <Button
                aria-label={t("dashboards.widget.rename")}
                title={t("dashboards.widget.rename")}
                size="icon-xs"
                variant="ghost"
                className="size-[20px] text-muted-foreground"
                onClick={() => setDraft(displayTitle)}
              >
                <PencilSimpleIcon size={16} />
              </Button>
            )}
            <Button
              aria-label={t("dashboards.widget.addToChat")}
              title={t("dashboards.widget.addToChat")}
              size="icon-xs"
              variant="ghost"
              className="size-[20px] text-muted-foreground"
              onClick={addToConversation}
            >
              <ChatTeardropDotsIcon size={16} />
            </Button>
            <Button
              aria-label={t(
                isDouble
                  ? "dashboards.widget.shrink"
                  : "dashboards.widget.expand"
              )}
              title={t(
                isDouble
                  ? "dashboards.widget.shrink"
                  : "dashboards.widget.expand"
              )}
              size="icon-xs"
              variant="ghost"
              className="size-[20px] text-muted-foreground"
              onClick={onToggleSize}
            >
              <ArrowsOutLineHorizontalIcon size={16} />
            </Button>
            <Button
              aria-label={t("dashboards.widget.remove")}
              title={t("dashboards.widget.remove")}
              size="icon-xs"
              variant="ghost"
              className="size-[20px] text-muted-foreground"
              onClick={() =>
                onRequestRemove ? onRequestRemove() : setConfirmOpen(true)
              }
            >
              <XIcon size={16} />
            </Button>
          </div>
        )}
      </div>

      {/* Params row — the "What was analyzed" toggle over the input chips */}
      {inputsBody && (
        <div className="px-[8px] pb-[8px]">
          <div className="border-t border-[rgba(19,22,25,0.05)] pt-[4px] flex items-center gap-[8px] flex-wrap">
            <AnalysisParametersToggle
              expanded={paramsExpanded}
              onToggle={() => setParamsExpanded((v) => !v)}
            />
            {paramsAside && <div className="ml-auto">{paramsAside}</div>}
          </div>
          {paramsExpanded && <div className="pt-[8px]">{inputsBody}</div>}
        </div>
      )}

      {intro}

      {placeholder || map || card ? (
        <DashboardWidgetBody
          card={card}
          map={map}
          aoi={aoi}
          viewportBbox={viewportBbox}
          placeholder={placeholder}
          isDouble={isDouble}
        />
      ) : (
        body
      )}

      {footer}

      {/* A second map mounts only while the dialog is open — the same MapLibre
          instance is never rendered in two places. */}
      {map && (
        <DashboardMapFullscreenDialog
          open={fullscreen}
          onOpenChange={setFullscreen}
          title={displayTitle}
          layer={map}
          aoi={aoi}
          bboxOverride={viewportBbox}
        />
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogPopup className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                removeMode === "chart"
                  ? "dashboards.widget.removeChart.title"
                  : "dashboards.widget.removeWidget.title"
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                removeMode === "chart"
                  ? "dashboards.widget.removeChart.body"
                  : "dashboards.widget.removeWidget.body"
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="outline" size="sm" />}>
              {t("dashboards.action.cancel")}
            </AlertDialogClose>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                setConfirmOpen(false);
                onRemove();
              }}
            >
              {t("dashboards.action.remove")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}

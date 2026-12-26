import { useState, type CSSProperties } from "react";
import {
  CaretDownIcon,
  DotsSixVerticalIcon,
  PencilSimpleIcon,
  ShapesIcon,
  XIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import InsightCaption from "@/app/components/InsightCaption";
import { useTranslation } from "@/src/shared/lib/i18n";
import type {
  DashboardSectionTemplate,
  DashboardSection as Section,
} from "../api/schemas";
import { templateLabelKey } from "../lib/analysis-templates";
import { useAnalysisTemplates } from "./dashboardQueries";
import DeleteSectionDialog from "./DeleteSectionDialog";
import { TEMPLATE_FILL, TEMPLATE_OUTLINE } from "./templateColors";
import { DROP_ZONE_ATTR } from "./useDrag";

// The rule a printed section opens with, drawn on its first element (the
// template banner, else the heading block) so it always travels with the
// heading and can never be stranded at the foot of a page.
const PRINT_RULE: CSSProperties = {
  borderTop: "1px solid #131619",
};
// Never the last thing on a page, parted from its widgets.
const PRINT_HEADING_CSS: CSSProperties = { breakAfter: "avoid" };

/**
 * The lime strip that names the template a section was built from. Its own
 * component so the template registry is only fetched on a dashboard that
 * holds a templated section. A template the cards know reads in the app's
 * language from the catalog; another takes the registry's label (in the
 * profile's language) and, until that arrives or for a template the
 * registry no longer lists, the raw template name.
 */
function TemplateBanner({
  template,
  print,
}: {
  template: DashboardSectionTemplate;
  print: boolean;
}) {
  const { t } = useTranslation();
  const labelKey = templateLabelKey(template.name);
  const { data: templates } = useAnalysisTemplates(!labelKey);
  const label = labelKey
    ? t(labelKey)
    : (templates?.find((entry) => entry.name === template.name)?.label ??
      template.name);

  return (
    <div
      className={`flex items-center gap-[1px] px-[24px] py-[4px] border-b ${
        print ? "rounded-t-none" : "rounded-t-[7px]"
      }`}
      style={{
        backgroundColor: TEMPLATE_FILL,
        borderBottomColor: TEMPLATE_OUTLINE,
        ...(print ? PRINT_RULE : undefined),
        ...(print ? PRINT_HEADING_CSS : undefined),
      }}
    >
      <ShapesIcon size={16} color="rgba(19, 22, 25, 0.8)" aria-hidden />
      <span className="px-[4px] font-mono text-[10px] leading-[16px] text-[rgba(19,22,25,0.8)] uppercase whitespace-nowrap overflow-hidden text-ellipsis">
        {t("dashboards.section.templateBanner")}{" "}
        <span className="font-medium">{label}</span>
      </span>
    </div>
  );
}

/**
 * The white panel one container of the dashboard renders in — a section, or
 * (with no `section`) the ungrouped top-level list. The page's grey is the
 * gutter between panels, never the ground a card floats on: that contrast is
 * what makes a section read as one band.
 *
 * A section adds a heading block — drag handle, collapse toggle, title,
 * provenance caption, then the agent's description as a subtitle — closed by
 * a full-width rule. The handle is a button, and the arrow keys on it move the
 * section one place up or down, so repositioning is not pointer-only.
 * Collapsing is view-only state, never persisted, so it can't race the agent's
 * own edits to the section.
 *
 * The owner can rename a section (the pencil, inline like a widget title)
 * and delete it (the X). Deleting a section that holds modules asks whether
 * they go with it or stay on the dashboard; an empty one goes at once.
 *
 * A section an analysis template built wears a lime outline and a banner
 * naming the template. The banner is its provenance, so it replaces the
 * agent's caption on the title row.
 *
 * In the export (`print`) there is no panel: the grey gutter that bands the
 * page on screen is white on paper, and a box is cut open wherever a page
 * breaks. A section opens with a rule above its heading (above its banner,
 * for a template) instead, its content flush with the document, and it is
 * always expanded: collapsing it would drop content from the document.
 */
export default function DashboardSection({
  section,
  /** Highlighted as the drop target of a drag in flight. */
  isDropTarget = false,
  /** The drop-zone identity the grid's drag hit-testing looks for. */
  dropZoneKey,
  isOwner = false,
  /** Pointer down on the drag handle — starts the grid's section drag. */
  onArmDrag,
  /**
   * Move the section one place up (`-1`) or down (`1`) — the keyboard route to
   * the same reorder the drag performs. At either end it is a no-op.
   */
  onMove,
  /** How many modules the section holds; decides whether a delete asks. */
  moduleCount = 0,
  onRename,
  onDelete,
  print = false,
  children,
}: {
  section: Section | null;
  isDropTarget?: boolean;
  dropZoneKey?: string;
  isOwner?: boolean;
  onArmDrag?: (event: React.PointerEvent) => void;
  onMove?: (delta: -1 | 1) => void;
  moduleCount?: number;
  onRename?: (title: string) => void;
  /** `deleteWidgets`: the section's modules go with it. */
  onDelete?: (deleteWidgets: boolean) => void;
  /** The export rendering (see `DashboardWidgetsGrid`). */
  print?: boolean;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  // null = not editing; a string is the in-progress title draft.
  const [draft, setDraft] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const template = section?.template ?? null;
  const outline = template && !print ? TEMPLATE_OUTLINE : undefined;

  const commitRename = () => {
    const title = draft?.trim();
    setDraft(null);
    // The backend requires a title, so a blank draft keeps the old one.
    if (!title || title === section?.title) return;
    onRename?.(title);
  };

  return (
    <div
      className={`flex flex-col rounded-[8px] transition-[background] duration-150 ease-in-out ${
        isDropTarget ? "bg-[#F0F4FF]" : "bg-white"
      } ${outline ? "border" : ""}`}
      style={outline ? { borderColor: outline } : undefined}
      {...{ [DROP_ZONE_ATTR]: dropZoneKey }}
    >
      {template && <TemplateBanner template={template} print={print} />}
      <div
        className={`flex flex-col gap-[16px] ${
          print
            ? "px-0 pt-0 pb-0"
            : `px-[24px] pb-[24px] ${section ? "pt-[16px]" : "pt-[24px]"}`
        }`}
      >
        {section && (
          <div
            className={`flex flex-col gap-[12px] border-[#E0E2E5] ${
              collapsed ? "border-b-0 pb-0" : "border-b pb-[12px]"
            } ${print ? (template ? "pt-[12px]" : "pt-[16px]") : ""}`}
            style={{
              ...(print && !template ? PRINT_RULE : undefined),
              ...(print ? PRINT_HEADING_CSS : undefined),
            }}
          >
            <div className="flex items-center gap-[4px] min-w-0">
              {isOwner && onArmDrag && (
                <Button
                  // A button, not a bare icon: the drag needs a pointer, so the
                  // arrow keys on this control are the only way to reposition a
                  // section from the keyboard.
                  aria-label={t("dashboards.section.reposition.label")}
                  title={t("dashboards.section.reposition.title")}
                  size="icon-xs"
                  variant="ghost"
                  className="min-w-[20px] size-[20px] text-muted-foreground cursor-grab shrink-0"
                  onPointerDown={onArmDrag}
                  onKeyDown={(event) => {
                    const delta =
                      event.key === "ArrowUp"
                        ? -1
                        : event.key === "ArrowDown"
                          ? 1
                          : 0;
                    if (delta === 0 || !onMove) return;
                    // The arrows would scroll the page otherwise, and the
                    // section moving under a held key reads as the scroll.
                    event.preventDefault();
                    onMove(delta);
                  }}
                >
                  <DotsSixVerticalIcon size={16} />
                </Button>
              )}
              {!print && (
                <Button
                  aria-label={t(
                    collapsed
                      ? "dashboards.section.expand"
                      : "dashboards.section.collapse"
                  )}
                  title={t(
                    collapsed
                      ? "dashboards.section.expand"
                      : "dashboards.section.collapse"
                  )}
                  aria-expanded={!collapsed}
                  size="icon-xs"
                  variant="ghost"
                  className="min-w-[20px] size-[20px] text-muted-foreground shrink-0"
                  onClick={() => setCollapsed((value) => !value)}
                >
                  <CaretDownIcon
                    size={12}
                    style={{
                      transform: collapsed ? "rotate(-90deg)" : undefined,
                      transition: "transform 0.15s",
                    }}
                  />
                </Button>
              )}
              {draft !== null ? (
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitRename();
                    if (e.key === "Escape") setDraft(null);
                  }}
                  autoFocus
                  aria-label={t("dashboards.section.titleInput")}
                  // The backend caps a section title at 100 characters.
                  maxLength={100}
                  className="flex-1 min-w-0 text-[20px] leading-[28px] h-[28px] border-0 border-b border-input rounded-none px-0 shadow-none focus-visible:ring-0"
                />
              ) : (
                <h2 className="flex-1 min-w-0 text-[20px] leading-[28px] font-normal text-foreground mb-0 break-words">
                  {section.title}
                </h2>
              )}
              {/* The section is the agent's, so it carries the same provenance
                caption an analysis does — parked at the end of the title row
                so it labels the block without interrupting the reading order
                from the title into the description. */}
              {!template && (
                <div className="shrink-0">
                  <InsightCaption />
                </div>
              )}
              {isOwner && (onRename || onDelete) && (
                <div className="flex items-center gap-[4px] shrink-0 ml-[8px]">
                  {onRename && draft === null && (
                    <Button
                      aria-label={t("dashboards.section.rename")}
                      title={t("dashboards.section.rename")}
                      size="icon-xs"
                      variant="ghost"
                      className="size-[20px] text-muted-foreground"
                      onClick={() => setDraft(section.title)}
                    >
                      <PencilSimpleIcon size={16} />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      aria-label={t("dashboards.section.delete")}
                      title={t("dashboards.section.delete")}
                      size="icon-xs"
                      variant="ghost"
                      className="size-[20px] text-muted-foreground"
                      onClick={() =>
                        moduleCount > 0 ? setConfirmOpen(true) : onDelete(false)
                      }
                    >
                      <XIcon size={16} />
                    </Button>
                  )}
                </div>
              )}
            </div>
            {section.description?.trim() && (
              /* The description sits under the title as the section's subtitle. */
              <p
                className="text-[16px] leading-[24px] text-foreground break-words"
                hidden={collapsed}
              >
                {section.description}
              </p>
            )}
          </div>
        )}
        {/* The whole panel is the drop zone, heading included: dropping on a
          section's title reads as "into this section". */}
        <div hidden={collapsed}>{children}</div>
      </div>
      {section && onDelete && (
        <DeleteSectionDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title={section.title}
          moduleCount={moduleCount}
          onConfirm={onDelete}
        />
      )}
    </div>
  );
}

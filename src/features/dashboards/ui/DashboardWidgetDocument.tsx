import { AnalysisParamsChips } from "@/app/components/widgets/AnalysisParameters";
import { buildChips } from "@/app/components/widgets/analysis-params-utils";
import type { InsightWidget } from "@/src/entities/insight";
import { useLocale } from "@/src/shared/lib/i18n";
import type { MapAreaAoi, MapWidgetLayer } from "../lib/mapWidgets";
import type { NoteSource } from "../lib/widgets";
import DashboardTextWidget from "./DashboardTextWidget";
import DashboardWidgetBody from "./DashboardWidgetBody";
import { WIDGET_TITLE_CLASS } from "./DashboardWidgetCard";
import NoteCaption from "./NoteCaption";

// A widget is never split across pages. A card taller than a page still is:
// the browser treats this as a preference.
const UNBROKEN = { breakInside: "avoid" } as const;

/**
 * An analysis chart or map widget as the export prints it — the read-only
 * counterpart of `DashboardWidgetCard`. No shell (fill, edge, inset) and no
 * controls, so the widget reads as part of the section it sits in; its recorded
 * inputs show outright, since paper has no "What was analyzed" toggle to
 * click. Unrecorded inputs print nothing: the report header names the area.
 */
export default function DashboardWidgetDocument({
  title,
  card,
  map,
  aoi,
  viewportBbox,
  placeholder,
  isDouble,
  intro,
}: {
  title: string;
  card?: InsightWidget;
  map?: MapWidgetLayer;
  aoi?: MapAreaAoi;
  viewportBbox?: [number, number, number, number];
  placeholder?: string;
  isDouble: boolean;
  /** Rendered above the body — the analysis narrative and chart pills. */
  intro?: React.ReactNode;
}) {
  // Re-renders on a locale change, so buildChips words the labels anew.
  useLocale();
  const inputs = card?.analysisInputs;
  // Every area, not a "+N": paper has no tooltip to reveal the rest.
  const chips = inputs?.recorded ? buildChips(inputs, Infinity) : [];

  return (
    <div className="flex flex-col" style={UNBROKEN}>
      <p className={`pb-[8px] ${WIDGET_TITLE_CLASS}`}>{title}</p>
      {chips.length > 0 && (
        <div className="pb-[8px]">
          {/* Full values: paper has no tooltip to reveal a truncated one. */}
          <AnalysisParamsChips chips={chips} maxValueWidth="none" />
        </div>
      )}
      {intro}
      <DashboardWidgetBody
        card={card}
        map={map}
        aoi={aoi}
        viewportBbox={viewportBbox}
        placeholder={placeholder}
        isDouble={isDouble}
        print
      />
    </div>
  );
}

/**
 * A note as the export prints it — the read-only counterpart of
 * `DashboardTextWidgetCard`: the provenance caption over the whole note, with
 * no edge, height cap or internal scroll.
 */
export function DashboardNoteDocument({
  text,
  source,
  placeholder,
}: {
  text: string | null;
  /** Who wrote the note, which picks its caption. */
  source: NoteSource;
  /** Copy shown when the note is empty; the grid sets it whenever `text` is null. */
  placeholder: string | null;
}) {
  return (
    <div style={UNBROKEN}>
      <div className="flex items-center min-h-[36px] py-[8px] border-b border-[#E0E2E5]">
        <NoteCaption source={source} />
      </div>
      {text ? (
        <DashboardTextWidget text={text} print />
      ) : (
        <p className="py-[12px] text-sm text-muted-foreground">{placeholder}</p>
      )}
    </div>
  );
}

import { Fragment, type CSSProperties } from "react";
import { ShapesIcon } from "@phosphor-icons/react";

import { useTranslation } from "@/src/shared/lib/i18n";
import type { Dashboard } from "../api/schemas";
import {
  ANALYSIS_TEMPLATES_BLURB,
  templateStatus,
  type AnalysisTemplateCard,
  type TemplateStatus,
} from "../lib/analysis-templates";
import DashboardFooterHeading from "./DashboardFooterHeading";
import { useAnalysisTemplates } from "./dashboardQueries";
import RunningIcon from "./RunningIcon";
import {
  useApplyAnalysisTemplate,
  useOfferedTemplateCards,
  usePendingAnalysisTemplates,
} from "./useApplyAnalysisTemplate";

// The footer grid's narrowest card: the thumbnail and gutters take 132px, and
// the rest has to hold a label's first words ("Near real-time") on one line.
// Four still fit across the design's 1180px row.
const MIN_CARD_WIDTH_PX = 270;

/**
 * A label that wraps only between words, never at a hyphen inside one:
 * "real-time" stays whole.
 */
function WordWrapped({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="whitespace-nowrap">{word}</span>
    </Fragment>
  ));
}

function TemplateCard({
  card,
  status,
  compact,
  onClick,
}: {
  card: AnalysisTemplateCard;
  status: TemplateStatus;
  /** The Analyses pane's shorter card (Figma node 3938:12065). */
  compact: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const building = status === "building";
  const idle = status === "idle";
  return (
    <button
      type="button"
      // The label alone names the control; the caption changes with the state.
      aria-label={t(card.labelKey)}
      aria-disabled={!idle}
      aria-busy={building}
      title={building ? t("dashboards.templates.building.title") : undefined}
      onClick={idle ? onClick : undefined}
      className={`flex items-center gap-[20px] bg-[#E8F49C] border border-[#D0E35B] text-left transition-[background,box-shadow] duration-150 ease-in-out ${
        compact
          ? "h-[80px] px-[12px] py-[8px] rounded-[8px]"
          : "h-[120px] px-[16px] py-[20px] rounded-[12px]"
      } ${status === "disabled" ? "opacity-50" : "opacity-100"} ${
        idle
          ? "cursor-pointer hover:bg-[#D0E35B] hover:border-[#C3D16F] hover:shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]"
          : building
            ? "cursor-progress"
            : "cursor-not-allowed"
      }`}
    >
      <img
        src={card.image}
        alt=""
        className={`w-[80px] shrink-0 object-cover rounded-[8px] ${
          compact ? "h-full" : "h-[80px]"
        }`}
        // The footer sits below every section, so the thumbnail can wait.
        loading="lazy"
      />
      <div className="flex flex-col gap-[4px] flex-1 min-w-0 items-start">
        <div className="flex items-center gap-[4px] text-[rgba(19,22,25,0.7)] max-w-full">
          {building ? (
            <RunningIcon size={16} />
          ) : (
            <ShapesIcon size={16} aria-hidden />
          )}
          <span className="font-mono text-[10px] leading-[16px] uppercase truncate">
            {building
              ? t("dashboards.templates.building")
              : t("dashboards.templates.caption")}
          </span>
        </div>
        <span
          className={`leading-[1.25] text-[#393E29] ${
            compact ? "text-[16px]" : "text-[18px]"
          }`}
        >
          <WordWrapped text={t(card.labelKey)} />
        </span>
      </div>
    </button>
  );
}

/**
 * The cards to show on `dashboard`: those offered there (their `?ff=` flag
 * on, its area one their data covers, `isTemplateCardOffered`), and of those
 * the ones whose template the registry lists. While the registry loads, or
 * if it fails, every offered card shows, since the apply call does not need
 * the registry. The label is the design's copy, like the rest of the
 * dashboard's card copy, not the registry's ("Near-real-time monitoring").
 * `enabled: false` skips the registry fetch for a viewer who will not see the
 * cards.
 */
export function useTemplateCards(
  dashboard: Dashboard | null,
  enabled = true
): AnalysisTemplateCard[] {
  const { data: registry } = useAnalysisTemplates(enabled);
  const offered = useOfferedTemplateCards(dashboard);
  if (!registry) return offered;
  return offered.filter((card) => registry.some((t) => t.name === card.name));
}

/**
 * The template cards, shared by the dashboard footer and the Analyses pane's
 * Templates tab; the grid layout is the caller's. A card applies its template
 * with the template's default arguments: one request that pulls the data,
 * builds the widgets and writes one new section (`useApplyAnalysisTemplate`
 * handles what follows). The request is synchronous and slow, so the card
 * reads as building and every card, on either surface, stays inert until it
 * returns. The caller checks ownership: applying writes to the dashboard.
 */
export function AnalysisTemplateCards({
  dashboard,
  cards,
  compact = false,
  className,
  style,
}: {
  dashboard: Dashboard;
  cards: readonly AnalysisTemplateCard[];
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const apply = useApplyAnalysisTemplate(dashboard.id);
  const pending = usePendingAnalysisTemplates(dashboard.id);
  // The template uses the dashboard's first area; without one the backend
  // answers 422, so the cards stay inert.
  const hasArea = dashboard.aois.length > 0;
  const cardStatus = (name: string): TemplateStatus => {
    const status = templateStatus(name, pending);
    return hasArea || status === "building" ? status : "disabled";
  };

  return (
    <div className={`grid ${className ?? ""}`} style={style}>
      {cards.map((card) => (
        <TemplateCard
          key={card.name}
          card={card}
          compact={compact}
          status={cardStatus(card.name)}
          onClick={() => apply.mutate(card.name)}
        />
      ))}
    </div>
  );
}

/**
 * The "Add an analysis template" block of the dashboard footer (Figma nodes
 * 3938:11841–3938:12209): a heading, the design's subtitle, then the cards.
 * Hidden when the registry lists none of them.
 */
export default function DashboardAnalysisTemplates({
  dashboard,
}: {
  dashboard: Dashboard;
}) {
  const { t } = useTranslation();
  const cards = useTemplateCards(dashboard);

  if (cards.length === 0) return null;

  return (
    <div className="flex flex-col gap-[16px]">
      <DashboardFooterHeading>
        {t("dashboards.templates.heading")}
      </DashboardFooterHeading>
      <p className="text-[14px] leading-[1.5] text-[#565E7B]">
        {t(ANALYSIS_TEMPLATES_BLURB)}
      </p>
      <AnalysisTemplateCards
        dashboard={dashboard}
        cards={cards}
        className="mt-[28px] gap-x-[22px] gap-y-[30px]"
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${MIN_CARD_WIDTH_PX}px), 1fr))`,
        }}
      />
    </div>
  );
}

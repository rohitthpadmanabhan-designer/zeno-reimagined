import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CaretDownIcon, StackPlusIcon, XIcon } from "@phosphor-icons/react";
import { useShallow } from "zustand/react/shallow";

import {
  ORDERED_DATASET_CARDS,
  DATASET_CATEGORIES,
  DATASET_CATEGORY_LABELS,
  type DatasetCardConfig,
  type DatasetCardLayer,
  type DatasetCategoryId,
} from "@/app/constants/datasets";
import {
  getCatalogColumnMotionStyle,
  getCatalogColumnPanelClassName,
} from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import { getCatalogLeftPx } from "@/src/shared/lib/exploration-layout/exploration-layout";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import {
  datasetCardInfo,
  supportingLayersOf,
} from "@/app/utils/datasetCardInfo";
import {
  datasetCardLayers,
  selectDatasetCardLayer,
} from "@/app/utils/datasetCardLayerContext";
import { datasetLayerId } from "@/app/utils/datasetLayerContext";
import { filterDatasetsByCategory } from "@/app/utils/filterDatasetsByCategory";
import { filterDatasetsByFeatureFlag } from "@/app/utils/filterDatasetsByFeatureFlag";
import { searchDatasets } from "@/app/utils/searchDatasets";
import { useEnabledFlags } from "@/src/shared/lib/feature-flags";
import { catalogCardAnchor } from "@/src/shared/lib/tour-anchors";
import { Button } from "@/src/shared/ui/coss/button";

import { DatasetRow } from "./DatasetRow";
import {
  PanelEmpty,
  PanelList,
  PanelPills,
  PanelSection,
} from "@/src/shared/ui/panel-list/PanelList";
import { PanelSearchInput } from "@/src/shared/ui/PanelSearchInput";
import { DATA_CATALOG_LABEL } from "@/src/shared/config/ui-labels";

/** Matches ChatPanel compact/full-size enter & exit (slide from the left). */
const catalogPanelSlideTransition = {
  duration: 0.2,
  ease: "easeInOut",
} as const;

/**
 * Slide-out panel that lets users browse the dataset catalogue and add or
 * remove layers from the map directly — without going through the chat agent.
 */
export default function DataCatalogPanel() {
  const {
    dataCatalogOpen,
    setDataCatalogOpen,
    isChatFullSize,
    catalogCategory: category,
    setCatalogCategory: setCategory,
  } = useSidebarStore();
  const leftPx = getCatalogLeftPx(isChatFullSize);

  const compactSlide = !isChatFullSize;

  return (
    <AnimatePresence>
      {dataCatalogOpen && (
        <motion.div
          key="data-catalog-panel"
          initial={compactSlide ? { opacity: 0, x: -16 } : false}
          animate={{ opacity: 1, x: 0 }}
          exit={compactSlide ? { opacity: 0, x: -16 } : { opacity: 0 }}
          transition={catalogPanelSlideTransition}
          style={getCatalogColumnMotionStyle(leftPx)}
        >
          <div className={getCatalogColumnPanelClassName(isChatFullSize)}>
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#E0E2E5] px-3 py-1">
              <div className="flex min-w-0 items-center gap-2">
                <StackPlusIcon size={16} color="#0049AA" />
                <span className="m-0 font-mono text-[10px] leading-4 font-normal tracking-[0.03em] text-[#656E7B] uppercase">
                  {DATA_CATALOG_LABEL}
                </span>
              </div>
              <Button
                aria-label="Close data catalog"
                variant="ghost"
                size="icon-xs"
                className="h-4 w-4 min-w-4 p-0 text-[#656E7B]"
                onClick={() => setDataCatalogOpen(false)}
              >
                <XIcon size={12} />
              </Button>
            </div>
            <CatalogBody
              category={category}
              onCategoryChange={setCategory}
              onClose={() => setDataCatalogOpen(false)}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Search, category chips and the dataset list. Mounted only while the panel is
 * open, so the search query resets each time it opens (the chip persists).
 */
function CatalogBody({
  category,
  onCategoryChange,
  onClose,
}: {
  category: DatasetCategoryId;
  onCategoryChange: (category: DatasetCategoryId) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const pending = useRef<{ datasetId: number; index: number } | null>(null);
  const refocus = useMemo<FocusHandoff>(
    () => ({
      hold: (datasetId, index) => {
        pending.current = { datasetId, index };
      },
      take: (datasetId) => {
        const target = pending.current;
        if (target?.datasetId !== datasetId) return null;
        pending.current = null;
        return target.index;
      },
    }),
    []
  );
  // A move is taken in the remounted row's layout effect, which runs before
  // this one; clearing after every commit drops a hold whose row never
  // remounted, so it cannot fire on some later, unrelated remount.
  useLayoutEffect(() => {
    pending.current = null;
  });

  // Datasets with a layer on the map — the layer manager is the source of
  // truth. `useShallow` keeps re-renders stable across unrelated layer changes
  // (e.g. AOI edits).
  const activeDatasetIds = useMapStore(
    useShallow((s) =>
      s.layers
        .filter((l) => typeof l.datasetId === "number" && !l.parentLayerId)
        .map((l) => l.datasetId as number)
    )
  );

  // Flag-gated cards are hidden from the catalogue until their flag is on.
  // Safe to branch on here: the panel only renders once the user opens it, so
  // the flagged list never differs between the server render and hydration.
  const enabledFlags = useEnabledFlags();
  const searched = useMemo(
    () =>
      searchDatasets(
        filterDatasetsByFeatureFlag(ORDERED_DATASET_CARDS, enabledFlags),
        query
      ),
    [enabledFlags, query]
  );
  const visible = filterDatasetsByCategory(searched, category);
  const active = new Set(activeDatasetIds);
  const onMap = visible.filter((c) => active.has(c.dataset_id));
  const rest = visible.filter((c) => !active.has(c.dataset_id));
  const categoryLabel = DATASET_CATEGORY_LABELS[category];

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-hidden px-3 pt-4 pb-6">
      <PanelSearchInput
        label="Search datasets"
        placeholder="Search datasets, e.g. alerts or land cover"
        autoFocusOnDesktop
        value={query}
        onChange={setQuery}
        onEscapeEmpty={onClose}
      />
      <PanelPills
        options={DATASET_CATEGORIES}
        value={category}
        onChange={onCategoryChange}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {visible.length === 0 ? (
          <CatalogEmptyState
            query={query.trim()}
            categoryLabel={categoryLabel}
            hitsInAll={category === "all" ? 0 : searched.length}
            onShowAll={() => onCategoryChange("all")}
          />
        ) : onMap.length === 0 ? (
          <CardList cards={rest} refocus={refocus} />
        ) : (
          <>
            <PanelSection label="On map">
              <CardList cards={onMap} onMap refocus={refocus} />
            </PanelSection>
            {rest.length > 0 && (
              <PanelSection label={categoryLabel}>
                <CardList cards={rest} refocus={refocus} />
              </PanelSection>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Hands keyboard focus from a row toggled into the other list to its remounted
 * copy. `index` is the switch's position among the row's switches (0 is the
 * dataset's own; supporting layers follow).
 */
interface FocusHandoff {
  hold: (datasetId: number, index: number) => void;
  /** The held switch index for this dataset, once; null if none is held. */
  take: (datasetId: number) => number | null;
}

function CardList({
  cards,
  onMap = false,
  refocus,
}: {
  cards: DatasetCardConfig[];
  onMap?: boolean;
  refocus: FocusHandoff;
}) {
  return (
    <PanelList>
      {cards.map((card) => (
        <CatalogDatasetRow
          key={card.dataset_id}
          card={card}
          onMap={onMap}
          refocus={refocus}
        />
      ))}
    </PanelList>
  );
}

const rowSwitches = (group: HTMLElement | null): HTMLElement[] =>
  Array.from(group?.querySelectorAll<HTMLElement>('[role="switch"]') ?? []);

function CatalogEmptyState({
  query,
  categoryLabel,
  hitsInAll,
  onShowAll,
}: {
  query: string;
  categoryLabel: string;
  /** Matches outside the selected category; 0 hides the "show all" offer. */
  hitsInAll: number;
  onShowAll: () => void;
}) {
  if (hitsInAll > 0) {
    return (
      <div className="mt-4 flex flex-col items-start gap-1">
        <p className="text-sm text-muted-foreground">
          No matches in {categoryLabel}.
        </p>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-[var(--zeno-fg-link)]"
          onClick={onShowAll}
        >
          Show {hitsInAll} result{hitsInAll === 1 ? "" : "s"} in All datasets
        </Button>
      </div>
    );
  }
  return (
    <PanelEmpty>
      {query
        ? `No datasets match “${query}”.`
        : "No datasets in this category yet."}
    </PanelEmpty>
  );
}

/**
 * One dataset in the catalogue, with its supporting layers (if any) indented
 * beneath it.
 */
function CatalogDatasetRow({
  card,
  onMap,
  refocus,
}: {
  card: DatasetCardConfig;
  /** Decided once by the panel, which also files this row under On map. */
  onMap: boolean;
  refocus: FocusHandoff;
}) {
  const groupRef = useRef<HTMLDivElement>(null);

  // Turning the dataset on or off files this row under the other list, so
  // React mounts a new copy and the focused switch goes with the old one.
  function keepFocusAcrossMove() {
    const index = rowSwitches(groupRef.current).findIndex(
      (el) => el === document.activeElement
    );
    if (index >= 0) refocus.hold(card.dataset_id, index);
  }

  useLayoutEffect(() => {
    const index = refocus.take(card.dataset_id);
    if (index !== null) rowSwitches(groupRef.current)[index]?.focus();
  }, [card.dataset_id, refocus]);

  const layerIds = (
    card.layers?.length ? card.layers : [{ name: card.dataset_name }]
  ).map((l, index) => datasetLayerId(card.dataset_id, index, l.name));

  const activeLayerIds = useMapStore(
    useShallow((s) => {
      const ids = new Set(layerIds);
      return s.layers.filter((l) => ids.has(l.id)).map((l) => l.id);
    })
  );
  const addLayer = useMapStore((s) => s.addLayer);
  const removeDatasetLayers = useMapStore((s) => s.removeDatasetLayers);

  function handleToggle(checked: boolean) {
    keepFocusAcrossMove();
    if (!checked) {
      removeDatasetLayers(card.dataset_id);
      return;
    }
    datasetCardLayers(card).forEach(addLayer);
  }

  const supportingLayers = supportingLayersOf(card).map((layer, i) => ({
    layer,
    layerId: layerIds[i + 1],
  }));
  const [supportingOpen, setSupportingOpen] = useState(true);

  return (
    <div className="contents" ref={groupRef}>
      <DatasetRow
        {...datasetCardInfo(card)}
        viewOnly={card.viewOnly}
        interaction={{
          mode: "toggle",
          checked: onMap,
          onChange: handleToggle,
          dataPanel: "datasets",
        }}
        tourAnchorId={catalogCardAnchor(card.dataset_id)}
      />
      {supportingLayers.length > 0 && (
        <div className="flex flex-col gap-[6px] pl-4">
          <button
            type="button"
            onClick={() => setSupportingOpen((o) => !o)}
            aria-expanded={supportingOpen}
            className="flex cursor-pointer items-center gap-2 border-none bg-transparent py-0.5 text-left"
          >
            <span
              className="flex transition-transform duration-150"
              style={{
                transform: supportingOpen ? "rotate(180deg)" : undefined,
              }}
            >
              <CaretDownIcon size={12} color="#3A4048" />
            </span>
            <span className="font-sans text-xs font-medium text-[#3A4048]">
              {supportingLayers.length} supporting layer
              {supportingLayers.length === 1 ? "" : "s"}
            </span>
            <span className="font-mono text-[10px] text-[#656E7B]">
              — view only
            </span>
          </button>
          {supportingOpen &&
            supportingLayers.map(({ layer, layerId }) => (
              <SupportingLayerRow
                key={layer.name}
                card={card}
                layer={layer}
                isSelected={activeLayerIds.includes(layerId)}
                onBeforeToggle={(checked) => {
                  if (!checked || !onMap) keepFocusAcrossMove();
                }}
              />
            ))}
        </div>
      )}
    </div>
  );
}

/** One "supporting layer" row: its own thumbnail, info modal, and toggle. */
function SupportingLayerRow({
  card,
  layer,
  isSelected,
  onBeforeToggle,
}: {
  card: DatasetCardConfig;
  layer: DatasetCardLayer;
  isSelected: boolean;
  onBeforeToggle: (checked: boolean) => void;
}) {
  const addLayer = useMapStore((s) => s.addLayer);
  const removeDatasetLayers = useMapStore((s) => s.removeDatasetLayers);

  function handleToggle(checked: boolean) {
    onBeforeToggle(checked);
    removeDatasetLayers(card.dataset_id);
    if (checked) {
      selectDatasetCardLayer(card, layer.name).forEach(addLayer);
    }
  }

  return (
    <DatasetRow
      {...datasetCardInfo(card, layer.name)}
      viewOnly
      interaction={{
        mode: "toggle",
        checked: isSelected,
        onChange: handleToggle,
        dataPanel: "datasets",
      }}
    />
  );
}

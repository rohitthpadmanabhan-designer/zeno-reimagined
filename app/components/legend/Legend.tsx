import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  DotsSixVerticalIcon,
  StackIcon,
  CaretDownIcon,
  CaretUpIcon,
} from "@phosphor-icons/react";
import { Reorder, useDragControls } from "motion/react";

import { isImageryGroup, LayerActionHandler, LegendEntry } from "./types";
import type { LegendAoi, LegendBoundary } from "./useLegendHook";
import { LayerEntry } from "./LayerEntry";
import { ImageryLegendEntry } from "./ImageryLegendEntry";
import { LegendInfoButton } from "./LegendInfoButton";
import { ParamChip } from "@/src/shared/ui/ParamChip";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Collapsible,
  CollapsiblePanel,
} from "@/src/shared/ui/coss/collapsible";

/**
 * Props for the Legend component.
 */
interface LegendProps {
  layers: LegendEntry[];
  onLayerAction?: LayerActionHandler;
  aois?: LegendAoi[];
  onRemoveAoi?: (layerId: string) => void;
  /** Visible boundary layer: the first AREA pill, with its info button. */
  boundary?: LegendBoundary | null;
  onRemoveBoundary?: () => void;
  /** Rendered in the header beside the collapse caret (e.g. a Datasets button). */
  headerAction?: ReactNode;
}

/**
 * Legend component displaying a draggable, reorderable list of map layers with
 * accordion-style expand/collapse. Only one layer is expanded at a time.
 *
 * @param props.layers - Array of LegendLayer objects to display.
 */
export function Legend(props: LegendProps) {
  const {
    layers,
    onLayerAction,
    aois,
    onRemoveAoi,
    boundary,
    onRemoveBoundary,
    headerAction,
  } = props;
  const { t } = useTranslation();

  // Controls whether the whole legend body is collapsed to just the header.
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Track which layers are expanded (multiple can be open).
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const prevLayerIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const currentIds = new Set(layers.map((l) => l.id));
    const prevLayerIds = prevLayerIdsRef.current;

    // Detect newly added layers
    const newIds = [...currentIds].filter((id) => !prevLayerIds.has(id));
    if (newIds.length > 0) {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        // When adding a layer would result in ≥3 total layers, collapse
        // existing items so only the new one is expanded.
        if (currentIds.size >= 3) {
          next.clear();
        }
        // Expand each newly added layer
        for (const id of newIds) {
          next.add(id);
        }
        return next;
      });
    } else {
      // Remove expanded ids for layers that were removed
      setExpandedIds((prev) => {
        const next = new Set(prev);
        let changed = false;
        for (const id of prev) {
          if (!currentIds.has(id)) {
            next.delete(id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      // If nothing is expanded and there are layers, expand the last one
      setExpandedIds((prev) => {
        if (prev.size === 0 && layers.length > 0) {
          return new Set([layers[layers.length - 1].id]);
        }
        return prev;
      });
    }

    prevLayerIdsRef.current = currentIds;
  }, [layers]);

  const hasAois = !!aois && aois.length > 0;
  const hasAreaChips = hasAois || !!boundary;
  if (!layers.length && !hasAreaChips) return null;

  return (
    <div className="pointer-events-all flex max-h-[50vh] w-full shrink-0 flex-col overflow-hidden rounded-[4px] border border-[#D7D3D0] bg-[#F7F9FF] md:max-h-[60vh]">
      {/* Always-visible header — 28px section header per Figma */}
      <div className="flex h-7 shrink-0 items-center justify-between gap-2 border-b border-[#DDE2F5] px-4 py-1.5">
        {/* Icon + label group (matches Figma: width 83, height 16, gap 8px) */}
        <div className="flex h-4 items-center gap-2">
          <StackIcon size={12} color="#0049AA" />
          <span className="font-mono text-[10px] leading-4 font-normal tracking-[0.03em] text-[#656E7B] uppercase">
            {t("legend.title")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {headerAction}
          <Button
            variant="ghost"
            size="icon-xs"
            className="h-4 w-4 min-w-4 p-0 text-[#656E7B]"
            aria-label={t(isCollapsed ? "legend.expand" : "legend.collapse")}
            onClick={() => setIsCollapsed((prev) => !prev)}
          >
            {isCollapsed ? (
              <CaretDownIcon size={12} weight="bold" />
            ) : (
              <CaretUpIcon size={12} weight="bold" />
            )}
          </Button>
        </div>
      </div>

      {/* Collapsible body — animates height on open/close */}
      <Collapsible open={!isCollapsed}>
        <CollapsiblePanel>
          {layers.length > 0 && (
            <Reorder.Group
              axis="y"
              values={layers}
              onReorder={(reordered: LegendEntry[]) =>
                onLayerAction?.({
                  action: "reorder",
                  payload: { layers: reordered },
                })
              }
              className="m-0 max-h-[200px] w-full list-none overflow-y-auto p-0 text-xs"
            >
              {layers.map((item) => (
                <Item
                  key={item.id}
                  item={item}
                  expanded={expandedIds.has(item.id)}
                  onToggleExpand={() =>
                    setExpandedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(item.id)) {
                        next.delete(item.id);
                      } else {
                        next.add(item.id);
                      }
                      return next;
                    })
                  }
                  onLayerAction={(details) => onLayerAction?.(details)}
                />
              ))}
            </Reorder.Group>
          )}
          {hasAreaChips && (
            <>
              {layers.length > 0 && <div className="h-px bg-[#DDE2F5]" />}
              <div className="flex flex-wrap gap-2 bg-[#F7F9FF] pt-2 pr-0 pb-2 pl-6">
                {boundary && (
                  <div className="flex items-center gap-1">
                    <ParamChip
                      label={t("paramChip.area")}
                      value={boundary.title}
                      colorScheme="blue"
                      bg="white"
                      maxValueWidth="22ch"
                      onRemove={onRemoveBoundary}
                      removeLabel={t("legend.area.hide", {
                        name: boundary.title,
                      })}
                    />
                    <LegendInfoButton
                      entry={boundary}
                      variant="ghost"
                      size="xs"
                      h="5"
                      minW="5"
                    />
                  </div>
                )}
                {aois?.map((aoi) => (
                  <ParamChip
                    key={`${aoi.layerId}-${aoi.name}`}
                    label={t("paramChip.area")}
                    value={aoi.name}
                    colorScheme="blue"
                    bg="white"
                    onRemove={
                      onRemoveAoi ? () => onRemoveAoi(aoi.layerId) : undefined
                    }
                    removeLabel={t("legend.area.remove", { name: aoi.name })}
                  />
                ))}
              </div>
            </>
          )}
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

/**
 * Item component representing a single draggable/reorderable layer entry in the
 * legend.
 */
function Item(props: {
  item: LegendEntry;
  expanded: boolean;
  onToggleExpand: () => void;
  onLayerAction: LayerActionHandler;
}) {
  const { item, expanded, onToggleExpand, onLayerAction } = props;
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      id={item.id}
      dragListener={false}
      dragControls={dragControls}
      className="flex gap-1 border-b border-border bg-background p-2 pl-1 last:border-b-0"
    >
      <Button
        variant="ghost"
        size="icon-xs"
        className="mt-0.5 h-[18px] min-w-[18px] cursor-grab p-0"
        onPointerDown={(event) => dragControls.start(event)}
      >
        <DotsSixVerticalIcon />
      </Button>
      {isImageryGroup(item) ? (
        <ImageryLegendEntry
          {...item}
          expanded={expanded}
          onToggleExpand={onToggleExpand}
          onLayerAction={onLayerAction}
        />
      ) : (
        <LayerEntry
          {...item}
          expanded={expanded}
          onToggleExpand={onToggleExpand}
          onLayerAction={onLayerAction}
        />
      )}
    </Reorder.Item>
  );
}

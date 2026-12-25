import {
  XIcon,
  CircleHalfIcon,
  CaretDownIcon,
  ArrowBendDownRightIcon,
} from "@phosphor-icons/react";
import { LegendInfoButton } from "./LegendInfoButton";
import { OpacityControl } from "@/src/shared/ui/legend-primitives/OpacityControl";
import type {
  LegendLayer,
  LegendContextLayer,
  LayerActionHandler,
} from "./types";
import { ParamChip } from "@/src/shared/ui/ParamChip";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Collapsible,
  CollapsiblePanel,
} from "@/src/shared/ui/coss/collapsible";

/**
 * LayerEntry component displaying details, controls, and legend swatches for a
 * map layer. Accordion-style: collapsed shows title + controls, expanded shows
 * symbology and notes.
 *
 * @param props - LegendLayer properties and onLayerAction callback.
 */
export function LayerEntry(
  props: LegendLayer & {
    onLayerAction: LayerActionHandler;
    expanded?: boolean;
    onToggleExpand?: () => void;
  }
) {
  const {
    id,
    title,
    params,
    contextLayer,
    symbology,
    children,
    opacity,
    hideOpacityControl,
    onLayerAction,
    expanded = false,
    onToggleExpand,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="flex w-full min-w-0 flex-col font-sans leading-snug">
      {/* Header row — always visible */}
      <div className="flex items-center justify-between gap-1">
        {/* Clickable title area to toggle accordion */}
        <div
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1 text-sm"
          onClick={onToggleExpand}
        >
          <Button
            variant="ghost"
            size="icon-xs"
            className="pointer-events-none h-[14px] min-w-[14px] p-0 transition-transform duration-150"
            style={{
              transform: expanded ? "rotate(0deg)" : "rotate(-90deg)",
            }}
          >
            <CaretDownIcon size={12} />
          </Button>
          <h3 className="m-0 truncate text-sm font-semibold">{title}</h3>
        </div>
        <div className="flex shrink-0 items-center gap-0 [&>button]:h-6 [&>button]:min-w-6">
          <LegendInfoButton entry={props} />
          {!hideOpacityControl && (
            <OpacityControl
              value={opacity}
              onValueChange={(value) =>
                onLayerAction({
                  action: "opacity",
                  payload: { id: id, opacity: value },
                })
              }
            >
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={t("dashboards.map.contextOpacity", {
                  layer: title,
                })}
              >
                <CircleHalfIcon />
              </Button>
            </OpacityControl>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t("legend.layer.remove", { layer: title })}
            onClick={() =>
              onLayerAction({ action: "remove", payload: { id: id } })
            }
          >
            <XIcon />
          </Button>
        </div>
      </div>

      {/* Collapsible body — symbology → params → within → notes */}
      <Collapsible open={expanded}>
        <CollapsiblePanel>
          <div className="flex flex-col gap-2 pt-2 pr-4">
            {symbology}
            {params && params.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                {params.map((p) => (
                  <ParamChip
                    key={p.label}
                    label={p.label}
                    value={p.value}
                    colorScheme="purple"
                    maxValueWidth={p.maxValueWidth}
                  />
                ))}
              </div>
            )}
            {contextLayer && (
              <ContextLayerRow
                contextLayer={contextLayer}
                onLayerAction={onLayerAction}
              />
            )}
            {children}
          </div>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

/**
 * Indented "within" row shown inside an expanded layer card when a contextual
 * sub-layer is active. e.g. "↳ within ■ Primary Forests (2001)"
 */
function ContextLayerRow(props: {
  contextLayer: LegendContextLayer;
  onLayerAction: LayerActionHandler;
}) {
  const { contextLayer, onLayerAction } = props;
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-1">
      <div className="-mx-4 h-px bg-border" />
      <div className="flex items-center gap-1.5 pl-3">
        <ArrowBendDownRightIcon
          size={12}
          className="shrink-0 text-muted-foreground"
        />
        <span className="shrink-0 text-xs text-muted-foreground italic">
          {t("legend.layer.within")}
        </span>
        {/* Colour swatch — stands in for a single-class layer's symbology.
            Multi-class layers render the full list below instead, where the
            same colour already leads the first row. */}
        {!contextLayer.symbology && (
          <div
            className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
            style={{ backgroundColor: contextLayer.color }}
          />
        )}
        <span className="flex-1 truncate text-xs">{contextLayer.title}</span>
        <div className="flex shrink-0 items-center gap-0 [&>button]:h-5 [&>button]:min-w-5">
          <LegendInfoButton entry={contextLayer} />
          <OpacityControl
            value={contextLayer.opacity}
            onValueChange={(value) =>
              onLayerAction({
                action: "opacity",
                payload: { id: contextLayer.id, opacity: value },
              })
            }
          >
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t("dashboards.map.contextOpacity", {
                layer: contextLayer.title,
              })}
            >
              <CircleHalfIcon />
            </Button>
          </OpacityControl>
        </div>
      </div>
      {contextLayer.symbology && (
        <div className="pl-8 text-xs">{contextLayer.symbology}</div>
      )}
    </div>
  );
}

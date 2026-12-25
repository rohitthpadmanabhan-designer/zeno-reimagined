import { Fragment, useState } from "react";
import {
  ArrowBendDownRightIcon,
  CaretDownIcon,
  CircleHalfIcon,
  InfoIcon,
  PolygonIcon,
  XIcon,
} from "@phosphor-icons/react";
import { LayerInfoButton } from "@/src/shared/ui/LayerInfoButton";
import { OpacityControl } from "@/src/shared/ui/legend-primitives/OpacityControl";
import { ImageryInfoDialog } from "./ImageryInfoDialog";
import type {
  CaptureThumbnail,
  ImageryLegendCapture,
  ImageryLegendGroup,
  LayerActionHandler,
} from "./types";
import { ParamChip } from "@/src/shared/ui/ParamChip";
import {
  CAPTURE_STATUS_COPY,
  ImageryFilterPopover,
  PlanetMonthPopover,
  SceneThumbnail,
  type Sentinel2Request,
} from "@/src/features/imagery";
import { previewSentinel2 } from "@/app/store/sentinel2Captures";
import { i18n, useMessageText, useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Collapsible,
  CollapsiblePanel,
} from "@/src/shared/ui/coss/collapsible";
import { Radio, RadioGroup } from "@/src/shared/ui/coss/radio-group";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { cn } from "@/src/shared/lib/cn";

// The chip row's Edit link, the trigger of both imagery Edit popovers. A plain
// element, not a component: Popover.Trigger asChild clones it and merges its ref.
function editButton(ariaLabel: string) {
  return (
    <Button
      variant="link"
      size="xs"
      className="h-5 px-1 text-xs text-primary underline"
      aria-label={ariaLabel}
    >
      {i18n.t("legend.imagery.edit")}
    </Button>
  );
}

/**
 * The "Satellite Imagery" legend section: one entry grouping every Sentinel-2
 * capture on the map (Figma node 1473:8288). Header controls act on the whole
 * group; the collapsed-by-default captures list picks the one capture on the
 * map.
 * While the agent rebuilds a mosaic the body collapses to an updating state.
 */
export function ImageryLegendEntry(
  props: ImageryLegendGroup & {
    onLayerAction: LayerActionHandler;
    expanded?: boolean;
    onToggleExpand?: () => void;
  }
) {
  const {
    id,
    title,
    subtitle,
    opacity,
    params,
    info,
    note,
    metadata,
    imageDate,
    captures,
    areaCount,
    updating,
    thumbnailUrl,
    sentinel2,
    planet,
    onLayerAction,
    expanded = false,
    onToggleExpand,
  } = props;
  const { t } = useTranslation();

  const requestImagery = (request: Sentinel2Request) =>
    onLayerAction({ action: "imagery-request", payload: { request } });

  // "Collapse state as default" (Figma) — captures expand on demand.
  const [capturesOpen, setCapturesOpen] = useState(false);

  // Captures grouped by area, preserving capture order (newest first).
  const areaGroups: { areaLabel: string; captures: ImageryLegendCapture[] }[] =
    [];
  for (const capture of captures) {
    const group = areaGroups.find((g) => g.areaLabel === capture.areaLabel);
    if (group) {
      group.captures.push(capture);
    } else {
      areaGroups.push({ areaLabel: capture.areaLabel, captures: [capture] });
    }
  }

  return (
    <div className="flex w-full min-w-0 flex-col font-sans leading-snug">
      {/* Header row — always visible */}
      <div className="flex items-center justify-between gap-1">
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
          {/* IMAGERY badge — secondary/200 per Figma */}
          <div className="flex h-4 shrink-0 items-center rounded-[4px] bg-[#F0F9B9] px-[5px]">
            <span className="font-mono text-[9px] leading-4 text-[#23271A] uppercase">
              {t("legend.imagery.badge")}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0 [&>button]:h-6 [&>button]:min-w-6">
          {metadata ? (
            <ImageryInfoDialog metadata={metadata} imageDate={imageDate}>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={t("infoTooltip.about", { about: metadata.title })}
              >
                <InfoIcon />
              </Button>
            </ImageryInfoDialog>
          ) : (
            info && (
              <LayerInfoButton
                info={info}
                label={t("infoTooltip.about", { about: title })}
              />
            )
          )}
          <OpacityControl
            value={opacity}
            onValueChange={(value) =>
              onLayerAction({
                action: "opacity",
                payload: { id, opacity: value },
              })
            }
          >
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t("dashboards.map.contextOpacity", { layer: title })}
            >
              <CircleHalfIcon />
            </Button>
          </OpacityControl>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={t("legend.imagery.remove")}
            onClick={() => onLayerAction({ action: "remove", payload: { id } })}
          >
            <XIcon />
          </Button>
        </div>
      </div>

      {/* Collapsible body */}
      <Collapsible open={expanded}>
        <CollapsiblePanel>
          {updating ? (
            <UpdatingBody searching={!!sentinel2} />
          ) : (
            <div className="flex flex-col gap-2 pt-2 pr-4">
              {/* Summary row: thumbnail + source/rendering label */}
              <div className="flex items-center gap-2 pl-3">
                <ImageryThumbnail
                  src={thumbnailUrl}
                  thumbnail={props.thumbnail}
                  size={32}
                  captioned
                />
                <span className="truncate text-xs text-[#44505A]">
                  {subtitle}
                </span>
              </div>
              {(params.length > 0 || sentinel2 || planet) && (
                <div className="flex flex-wrap items-center gap-1">
                  {params.map((p) => (
                    <ParamChip
                      key={p.label}
                      label={p.label}
                      value={p.value}
                      colorScheme="purple"
                      bg="white"
                      maxValueWidth={p.maxValueWidth}
                    />
                  ))}
                  {sentinel2 && (
                    <ImageryFilterPopover
                      request={sentinel2.request}
                      onApply={requestImagery}
                      preview={previewSentinel2}
                    >
                      {editButton(t("legend.imagery.edit.sentinel2"))}
                    </ImageryFilterPopover>
                  )}
                  {planet && (
                    <PlanetMonthPopover
                      month={planet.month}
                      onApply={(month) =>
                        onLayerAction({
                          action: "imagery-planet-month",
                          payload: { id: planet.layerId, month },
                        })
                      }
                    >
                      {editButton(t("legend.imagery.edit.planet"))}
                    </PlanetMonthPopover>
                  )}
                </div>
              )}
              {note && <p className="text-xs">{note}</p>}
              {captures.length > 0 && (
                <>
                  <div className="-mx-4 h-px bg-border" />
                  {/* Captures summary row — toggles the captures list */}
                  <div
                    className="flex cursor-pointer items-center justify-between"
                    onClick={() => setCapturesOpen((prev) => !prev)}
                    role="button"
                    aria-expanded={capturesOpen}
                    aria-label={t(
                      capturesOpen
                        ? "legend.imagery.captures.collapse"
                        : "legend.imagery.captures.expand"
                    )}
                  >
                    <div className="flex items-center gap-1">
                      <ArrowBendDownRightIcon
                        size={12}
                        className="text-muted-foreground"
                      />
                      <span className="font-mono text-[10px] text-[#737C94]">
                        {t("legend.imagery.captures.summary", {
                          captures: captures.length,
                          areas: areaCount,
                        })}
                      </span>
                    </div>
                    <span
                      className="text-[#737C94] transition-transform duration-150"
                      style={{
                        transform: capturesOpen
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    >
                      <CaretDownIcon size={12} />
                    </span>
                  </div>
                  <Collapsible open={capturesOpen}>
                    <CollapsiblePanel>
                      <RadioGroup
                        value={captures.find((c) => c.live)?.layerId ?? null}
                        onValueChange={(value) => {
                          if (typeof value !== "string" || !value) return;
                          onLayerAction({
                            action: "imagery-select",
                            payload: { id: value },
                          });
                        }}
                        aria-label={t("legend.imagery.captures.shown")}
                        className="flex flex-col gap-[10px] pt-1 pb-1 pl-4"
                      >
                        {areaGroups.map((group, index) => (
                          <Fragment key={group.areaLabel}>
                            {index > 0 && <div className="h-px bg-border" />}
                            <div className="flex flex-col gap-[6px]">
                              <div className="flex items-center gap-1">
                                <PolygonIcon size={14} color="#3A4048" />
                                <span className="text-[10px] font-semibold text-[#3A4048]">
                                  {group.areaLabel}
                                </span>
                              </div>
                              {group.captures.map((capture) => (
                                <CaptureRow
                                  key={capture.layerId}
                                  capture={capture}
                                  onLayerAction={onLayerAction}
                                />
                              ))}
                            </div>
                          </Fragment>
                        ))}
                      </RadioGroup>
                    </CollapsiblePanel>
                  </Collapsible>
                </>
              )}
            </div>
          )}
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

/** One capture (mosaic) row in the captures radio group. */
function CaptureRow({
  capture,
  onLayerAction,
}: {
  capture: ImageryLegendCapture;
  onLayerAction: LayerActionHandler;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex w-full items-center gap-2 pl-2">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <ImageryThumbnail
            src={capture.thumbnailUrl}
            thumbnail={capture.thumbnail}
            size={24}
          />
          <div className="flex min-w-0 flex-col gap-[2px]">
            {/* Only the weight marks the capture on the map: the others are
                choices, not disabled, so they keep a 4.5:1 contrast. */}
            <span
              className={cn(
                "truncate text-xs text-[var(--zeno-neutral-600)]",
                capture.live ? "font-semibold" : "font-normal"
              )}
            >
              {capture.dateLabel}
            </span>
            <span className="truncate font-mono text-[10px] text-[var(--zeno-neutral-500)]">
              {capture.metaLabel}
            </span>
          </div>
        </div>
        <Radio value={capture.layerId} className="shrink-0" />
      </label>
      <Button
        variant="ghost"
        size="icon-xs"
        className="h-6 min-w-6 shrink-0 text-[var(--zeno-neutral-500)]"
        aria-label={t("legend.imagery.captures.remove", {
          date: capture.dateLabel,
        })}
        onClick={() =>
          onLayerAction({
            action: "imagery-remove",
            payload: { id: capture.layerId },
          })
        }
      >
        <XIcon size={14} />
      </Button>
    </div>
  );
}

/**
 * Imagery preview with the Figma "IMAGERY" caption strip on the 32px summary
 * variant: the best scene cropped to the area (client-rendered imagery), or
 * one tile of a tiler mosaic. Falls back to the imagery placeholder when
 * there is nothing to show (or the image fails to load).
 */
function ImageryThumbnail(props: {
  src?: string;
  thumbnail?: CaptureThumbnail;
  size: number;
  captioned?: boolean;
}) {
  const { src, thumbnail, size, captioned } = props;
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-[#E0E2E5]",
        captioned ? "rounded-[4px]" : "rounded-[6px]"
      )}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      <SceneThumbnail
        scenes={thumbnail?.scenes ?? []}
        bounds={thumbnail?.bounds}
        src={src}
        size={size}
      />
      {captioned && (
        <div className="absolute right-0 bottom-0 left-0 flex h-2 items-center justify-center bg-[rgba(15,27,36,0.8)]">
          <span className="font-mono text-[6px] tracking-[0.03px] text-white uppercase">
            {t("legend.imagery.badge")}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Body shown while the agent is rebuilding the mosaic (Figma 1473:8197), or
 * while the browser searches the scenes of a client-rendered capture.
 */
function UpdatingBody({ searching = false }: { searching?: boolean }) {
  const { t } = useTranslation();
  const text = useMessageText();
  return (
    <div className="flex flex-col gap-2 pt-2 pr-4">
      <div className="flex items-center gap-2 pl-3">
        <div className="h-8 w-8 shrink-0 rounded-[4px] border border-[#E0E2E5] bg-[#F4F5F6]" />
        <span className="text-xs text-[#737C94]">
          {searching
            ? text(CAPTURE_STATUS_COPY.searching.panel)
            : t("legend.imagery.updating")}
        </span>
      </div>
      <div className="flex items-center gap-2 rounded-[4px] bg-[#F4F5F6] px-2 py-[6px]">
        <Spinner className="size-3 text-[#737C94]" />
        <span className="text-[10px] text-[#3A4048]">
          {t("legend.imagery.fetching")}
        </span>
      </div>
    </div>
  );
}

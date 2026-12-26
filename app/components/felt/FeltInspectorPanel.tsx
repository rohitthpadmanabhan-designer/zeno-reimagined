import { useState, type ReactNode } from "react";
import {
  Box,
  Flex,
  IconButton,
  Input,
  Slider,
  Switch,
  Text,
} from "@chakra-ui/react";
import {
  CaretDownIcon,
  CrosshairIcon,
  CursorIcon,
  DotsThreeIcon,
  PlusIcon,
  StackIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import useFeltStore, {
  FELT_INSPECTOR_WIDTH_PX,
  FELT_INSET_PX,
  FELT_TOPBAR_HEIGHT_PX,
  feltSurface,
} from "./feltStore";
import { useFeltLayers } from "./useFeltLayers";
import "./felt-inspector.css";

type InspectorTab = "style" | "filter" | "components" | "data";

/**
 * Floating right panel: hosts either the Felt-style Layer Inspector
 * (Style / Filter / Components / Data) or the AI Assistant chat panel.
 */
export function FeltInspectorPanel() {
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const selectedLayerId = useFeltStore((s) => s.selectedLayerId);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const toggleDataCatalog = useSidebarStore((s) => s.toggleDataCatalog);
  const mapRef = useMapStore((s) => s.mapRef);

  const [activeTab, setActiveTab] = useState<InspectorTab>("style");
  const [caption, setCaption] = useState("");
  const { rows, onLayerAction, setVisible } = useFeltLayers();

  if (rightPanel !== "inspector") return null;

  const layer = rows.find((r) => r.id === selectedLayerId);
  if (!layer) return null;

  const opacityPct = Math.round(layer.opacity * 100);
  const startYear =
    layer.layer?.startDate?.slice(0, 4) ??
    String(layer.card?.defaultStartYear ?? 2001);
  const endYear =
    layer.layer?.endDate?.slice(0, 4) ??
    String(layer.card?.defaultEndYear ?? 2025);

  return (
    <Flex
      className="ax-inspector"
      direction="column"
      position="absolute"
      top={`${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`}
      right={`${FELT_INSET_PX}px`}
      bottom={`${FELT_INSET_PX}px`}
      w={`${FELT_INSPECTOR_WIDTH_PX}px`}
      zIndex={1090}
      pointerEvents="auto"
      {...feltSurface}
    >
      <div className="ax-inspector-head">
        <span className="ax-inspector-title">{layer.title}</span>
        <IconButton
          size="xs"
          variant="ghost"
          minW="24px"
          h="24px"
          color="var(--gui-muted)"
          aria-label="Close inspector"
          onClick={closeRightPanel}
        >
          <XIcon size={15} />
        </IconButton>
      </div>

      <div className="ax-inspector-tools">
        <div className="ax-inspector-tools-left">
          <IconButton
            size="xs"
            variant="ghost"
            minW="28px"
            h="28px"
            color="var(--gui-fg)"
            aria-label="Select"
          >
            <CursorIcon size={16} />
          </IconButton>
          <IconButton
            size="xs"
            variant="ghost"
            minW="28px"
            h="28px"
            color="var(--gui-fg)"
            aria-label="Add dataset"
            onClick={toggleDataCatalog}
          >
            <PlusIcon size={16} />
          </IconButton>
          <IconButton
            size="xs"
            variant="ghost"
            minW="28px"
            h="28px"
            color="var(--gui-fg)"
            aria-label="Symbology"
            onClick={() => setActiveTab("data")}
          >
            <StackIcon size={16} />
          </IconButton>
          <IconButton
            size="xs"
            variant="ghost"
            minW="28px"
            h="28px"
            color="var(--gui-fg)"
            aria-label="Reset view"
            onClick={() =>
              mapRef?.getMap().flyTo({ center: [-10, 15], zoom: 2 })
            }
          >
            <CrosshairIcon size={16} />
          </IconButton>
        </div>
        <IconButton
          size="xs"
          variant="ghost"
          minW="28px"
          h="28px"
          color="var(--gui-muted)"
          aria-label="Remove layer"
          onClick={() => {
            onLayerAction({ action: "remove", payload: { id: layer.id } });
            closeRightPanel();
          }}
        >
          {layer.canToggle ? (
            <TrashIcon size={15} />
          ) : (
            <DotsThreeIcon size={17} />
          )}
        </IconButton>
      </div>

      <div className="ax-inspector-tabs">
        {(["style", "filter", "components", "data"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={
              activeTab === tab
                ? "ax-inspector-tab is-active"
                : "ax-inspector-tab"
            }
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="ax-inspector-body">
        {activeTab === "style" && (
          <div className="ax-inspector-stack">
            <section className="ax-inspector-section">
              <h3 className="ax-inspector-section-title">General</h3>
              <InspectorRow label="Type">
                <SelectPill label="Simple" dot />
              </InspectorRow>
              <InspectorRow label="Colour">
                <SelectPill label="Simple" swatch={layer.color} />
              </InspectorRow>
              <InspectorRow label="Opacity">
                <div className="ax-inspector-opacity">
                  <Slider.Root
                    flex="1"
                    min={0}
                    max={100}
                    step={1}
                    value={[opacityPct]}
                    onValueChange={(details) =>
                      onLayerAction({
                        action: "opacity",
                        payload: { id: layer.id, opacity: details.value[0] },
                      })
                    }
                  >
                    <Slider.Control>
                      <Slider.Track h="3px" bg="var(--gui-line-strong)">
                        <Slider.Range bg="var(--gui-primary)" />
                      </Slider.Track>
                      <Slider.Thumb
                        index={0}
                        boxSize="12px"
                        bg="var(--gui-raised)"
                        borderWidth="1.5px"
                        borderColor="var(--gui-primary)"
                      />
                    </Slider.Control>
                  </Slider.Root>
                  <span className="ax-inspector-pct">{opacityPct}%</span>
                </div>
              </InspectorRow>
            </section>

            <section className="ax-inspector-section">
              <h3 className="ax-inspector-section-title">Legend</h3>
              <InspectorRow label="Show">
                <Switch.Root
                  size="sm"
                  checked={layer.visible}
                  disabled={!layer.canToggle}
                  onCheckedChange={(e) => setVisible(layer.id, e.checked)}
                >
                  <Switch.HiddenInput />
                  <Switch.Control
                    bg={
                      layer.visible
                        ? "var(--gui-primary)"
                        : "var(--gui-line-strong)"
                    }
                  >
                    <Switch.Thumb />
                  </Switch.Control>
                </Switch.Root>
              </InspectorRow>
              <InspectorRow label="Display">
                <span className="ax-inspector-value">
                  Standard
                  <CaretDownIcon
                    size={11}
                    color="var(--gui-subtle)"
                    style={{ marginLeft: 4, verticalAlign: "-1px" }}
                  />
                </span>
              </InspectorRow>
              <InspectorRow label="Caption">
                <Input
                  size="xs"
                  h="28px"
                  w="full"
                  borderRadius="7px"
                  borderColor="var(--gui-line-strong)"
                  fontSize="12px"
                  placeholder="Add a caption…"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                />
              </InspectorRow>
            </section>

            <section className="ax-inspector-section">
              <h3 className="ax-inspector-section-title">Interaction</h3>
              <InspectorRow label="Show">
                <span className="ax-inspector-value">On click</span>
              </InspectorRow>
              <InspectorRow label="Type">
                <span className="ax-inspector-value">Popup</span>
              </InspectorRow>
              <InspectorRow label="Contents">
                <span className="ax-inspector-value">Table</span>
              </InspectorRow>
            </section>

            <section className="ax-inspector-section">
              <h3 className="ax-inspector-section-title">Years</h3>
              <InspectorRow label="From – to">
                <div className="ax-inspector-years">
                  <Input
                    size="xs"
                    h="28px"
                    borderRadius="7px"
                    borderColor="var(--gui-line-strong)"
                    fontSize="12px"
                    fontFamily="mono"
                    defaultValue={startYear}
                    readOnly
                  />
                  <span className="ax-inspector-years-sep">–</span>
                  <Input
                    size="xs"
                    h="28px"
                    borderRadius="7px"
                    borderColor="var(--gui-line-strong)"
                    fontSize="12px"
                    fontFamily="mono"
                    defaultValue={endYear}
                    readOnly
                  />
                </div>
              </InspectorRow>
            </section>
          </div>
        )}

        {activeTab === "data" && (
          <div className="ax-inspector-stack">
            {layer.symbology && <Box>{layer.symbology}</Box>}
            {layer.card?.description && (
              <Text fontSize="12px" lineHeight="1.5" color="var(--gui-muted)">
                {layer.card.description}
              </Text>
            )}
            {layer.card?.provider && (
              <InspectorRow label="Provider">
                <span className="ax-inspector-value">
                  {layer.card.provider}
                </span>
              </InspectorRow>
            )}
            {layer.card?.resolution && (
              <InspectorRow label="Resolution">
                <span className="ax-inspector-value">
                  {layer.card.resolution}
                </span>
              </InspectorRow>
            )}
          </div>
        )}

        {(activeTab === "filter" || activeTab === "components") && (
          <div className="ax-inspector-stack">
            {layer.params.length > 0 ? (
              layer.params.map((p) => (
                <InspectorRow key={`${p.label}-${p.value}`} label={p.label}>
                  <span className="ax-inspector-value">{p.value}</span>
                </InspectorRow>
              ))
            ) : (
              <Text fontSize="12px" color="var(--gui-subtle)">
                No {activeTab} configured for this layer.
              </Text>
            )}
          </div>
        )}
      </div>
    </Flex>
  );
}

function InspectorRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="ax-inspector-row">
      <span className="ax-inspector-label">{label}</span>
      <div className="ax-inspector-control">{children}</div>
    </div>
  );
}

function SelectPill({
  label,
  swatch,
  dot,
}: {
  label: string;
  swatch?: string;
  dot?: boolean;
}) {
  return (
    <div className="ax-inspector-pill">
      <span className="ax-inspector-pill-lead">
        {swatch ? (
          <span
            className="ax-inspector-swatch"
            style={{ background: swatch }}
          />
        ) : null}
        {dot ? <span className="ax-inspector-dot" /> : null}
        <span className="ax-inspector-pill-label">{label}</span>
      </span>
      <CaretDownIcon size={12} color="var(--gui-subtle)" />
    </div>
  );
}

export default FeltInspectorPanel;

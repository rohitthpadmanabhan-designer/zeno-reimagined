import { useState } from "react";
import {
  Box,
  chakra,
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
      direction="column"
      position="absolute"
      top={`${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`}
      right={`${FELT_INSET_PX}px`}
      bottom={`${FELT_INSET_PX}px`}
      w={`${FELT_INSPECTOR_WIDTH_PX}px`}
      zIndex={1090}
      pointerEvents="auto"
      overflow="hidden"
      {...feltSurface}
    >
      {/* Header */}
      <Flex
        px="4"
        pt="3.5"
        pb="2"
        alignItems="center"
        justifyContent="space-between"
        gap="2"
      >
        <Text
          fontSize="15px"
          fontWeight="semibold"
          letterSpacing="-0.015em"
          color="var(--gui-fg)"
          truncate
        >
          {layer.title}
        </Text>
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
      </Flex>

      {/* Tool action row */}
      <Flex
        px="3.5"
        pb="2.5"
        alignItems="center"
        justifyContent="space-between"
      >
        <Flex alignItems="center" gap="1">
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
        </Flex>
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
      </Flex>

      {/* Tabs */}
      <Flex
        px="4"
        gap="4"
        borderBottom="1px solid var(--gui-line)"
        flexShrink={0}
      >
        {(["style", "filter", "components", "data"] as const).map((tab) => {
          const active = activeTab === tab;
          return (
            <chakra.button
              key={tab}
              type="button"
              pb="2.5"
              fontSize="12.5px"
              fontWeight={active ? "semibold" : "medium"}
              color={active ? "var(--gui-fg)" : "var(--gui-subtle)"}
              borderBottom="2px solid"
              borderColor={active ? "var(--gui-primary)" : "transparent"}
              textTransform="capitalize"
              cursor="pointer"
              WebkitTapHighlightColor="transparent"
              transition="color 140ms var(--gui-ease-out)"
              _hover={{ color: "var(--gui-fg)" }}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </chakra.button>
          );
        })}
      </Flex>

      {/* Body */}
      <Box
        flex="1"
        minH={0}
        overflowY="auto"
        overscrollBehavior="contain"
        p="4"
      >
        {activeTab === "style" && (
          <Flex direction="column" gap="5">
            {/* General */}
            <Box>
              <Text
                fontSize="12px"
                fontWeight="semibold"
                color="var(--gui-fg)"
                mb="3"
              >
                General
              </Text>
              <Flex direction="column" gap="3">
                <InspectorRow label="Type">
                  <SelectPill label="Simple" dot />
                </InspectorRow>
                <InspectorRow label="Colour">
                  <SelectPill label="Simple" swatch={layer.color} />
                </InspectorRow>
                <Flex
                  alignItems="center"
                  justifyContent="space-between"
                  gap="3"
                >
                  <Text
                    fontSize="12px"
                    color="var(--gui-muted)"
                    w="72px"
                    flexShrink={0}
                  >
                    Opacity
                  </Text>
                  <Flex alignItems="center" gap="2.5" flex="1" minW={0}>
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
                          boxSize="14px"
                          bg="var(--gui-raised)"
                          borderWidth="1.5px"
                          borderColor="var(--gui-primary)"
                          boxShadow="0 1px 2px rgb(0 0 0 / 0.14)"
                        />
                      </Slider.Control>
                    </Slider.Root>
                    <Text
                      fontSize="11.5px"
                      fontFamily="mono"
                      color="var(--gui-fg)"
                      w="34px"
                      textAlign="right"
                      fontVariantNumeric="tabular-nums"
                    >
                      {opacityPct}%
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </Box>

            {/* Legend */}
            <Box>
              <Text
                fontSize="12px"
                fontWeight="semibold"
                color="var(--gui-fg)"
                mb="3"
              >
                Legend
              </Text>
              <Flex direction="column" gap="3">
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
                  <Text
                    fontSize="12.5px"
                    color="var(--gui-fg)"
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                  >
                    Standard
                    <CaretDownIcon size={11} color="var(--gui-subtle)" />
                  </Text>
                </InspectorRow>
                <InspectorRow label="Caption">
                  <Input
                    size="xs"
                    h="30px"
                    borderRadius="7px"
                    borderColor="var(--gui-line-strong)"
                    fontSize="12px"
                    placeholder="Add a caption..."
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </InspectorRow>
              </Flex>
            </Box>

            {/* Interaction */}
            <Box>
              <Text
                fontSize="12px"
                fontWeight="semibold"
                color="var(--gui-fg)"
                mb="3"
              >
                Interaction
              </Text>
              <Flex direction="column" gap="2.5">
                <InspectorRow label="Show">
                  <Text fontSize="12.5px" color="var(--gui-fg)">
                    On click
                  </Text>
                </InspectorRow>
                <InspectorRow label="Type">
                  <Text fontSize="12.5px" color="var(--gui-fg)">
                    Popup
                  </Text>
                </InspectorRow>
                <InspectorRow label="Contents">
                  <Text fontSize="12.5px" color="var(--gui-fg)">
                    Table
                  </Text>
                </InspectorRow>
              </Flex>
            </Box>

            {/* Years */}
            <Box>
              <Text
                fontSize="12px"
                fontWeight="semibold"
                color="var(--gui-fg)"
                mb="3"
              >
                Years
              </Text>
              <InspectorRow label="From – to">
                <Flex alignItems="center" gap="2" w="full">
                  <Input
                    size="xs"
                    h="30px"
                    borderRadius="7px"
                    borderColor="var(--gui-line-strong)"
                    fontSize="12px"
                    fontFamily="mono"
                    defaultValue={startYear}
                    readOnly
                  />
                  <Text fontSize="12px" color="var(--gui-subtle)">
                    –
                  </Text>
                  <Input
                    size="xs"
                    h="30px"
                    borderRadius="7px"
                    borderColor="var(--gui-line-strong)"
                    fontSize="12px"
                    fontFamily="mono"
                    defaultValue={endYear}
                    readOnly
                  />
                </Flex>
              </InspectorRow>
            </Box>
          </Flex>
        )}

        {activeTab === "data" && (
          <Flex direction="column" gap="3">
            {layer.symbology && <Box>{layer.symbology}</Box>}
            {layer.card?.description && (
              <Text fontSize="12px" lineHeight="1.5" color="var(--gui-muted)">
                {layer.card.description}
              </Text>
            )}
            {layer.card?.provider && (
              <InspectorRow label="Provider">
                <Text fontSize="12px" color="var(--gui-fg)">
                  {layer.card.provider}
                </Text>
              </InspectorRow>
            )}
            {layer.card?.resolution && (
              <InspectorRow label="Resolution">
                <Text fontSize="12px" fontFamily="mono" color="var(--gui-fg)">
                  {layer.card.resolution}
                </Text>
              </InspectorRow>
            )}
          </Flex>
        )}

        {(activeTab === "filter" || activeTab === "components") && (
          <Flex direction="column" gap="2.5">
            {layer.params.length > 0 ? (
              layer.params.map((p) => (
                <InspectorRow key={`${p.label}-${p.value}`} label={p.label}>
                  <Text fontSize="12px" fontFamily="mono" color="var(--gui-fg)">
                    {p.value}
                  </Text>
                </InspectorRow>
              ))
            ) : (
              <Text fontSize="12px" color="var(--gui-subtle)">
                No {activeTab} configured for this layer.
              </Text>
            )}
          </Flex>
        )}
      </Box>
    </Flex>
  );
}

function InspectorRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Flex alignItems="center" justifyContent="space-between" gap="3">
      <Text fontSize="12px" color="var(--gui-muted)" w="72px" flexShrink={0}>
        {label}
      </Text>
      <Flex flex="1" minW={0} alignItems="center">
        {children}
      </Flex>
    </Flex>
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
    <Flex
      w="full"
      h="32px"
      px="2.5"
      borderRadius="7px"
      border="1px solid var(--gui-line-strong)"
      bg="var(--gui-raised)"
      alignItems="center"
      justifyContent="space-between"
      gap="2"
    >
      <Flex alignItems="center" gap="2" minW={0}>
        {swatch && (
          <Box boxSize="14px" borderRadius="4px" bg={swatch} flexShrink={0} />
        )}
        {dot && (
          <Box
            boxSize="12px"
            borderRadius="full"
            border="1.5px dashed var(--gui-accent-text)"
            flexShrink={0}
          />
        )}
        <Text fontSize="12.5px" color="var(--gui-fg)" truncate>
          {label}
        </Text>
      </Flex>
      <CaretDownIcon size={12} color="var(--gui-subtle)" />
    </Flex>
  );
}

export default FeltInspectorPanel;

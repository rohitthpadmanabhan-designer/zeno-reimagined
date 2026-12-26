import { Box, Flex, IconButton } from "@chakra-ui/react";
import {
  MinusIcon,
  NavigationArrowIcon,
  PlusIcon,
  SlidersHorizontalIcon,
} from "@phosphor-icons/react";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import useFeltStore, {
  FELT_INSET_PX,
  feltRightPanelWidth,
  feltSurface,
} from "./feltStore";

/**
 * Bottom-right map control stack. Tool actions live on the composer;
 * this stack stays zoom / view / catalog / help.
 */
export function FeltBottomToolbar() {
  const mapRef = useMapStore((s) => s.mapRef);
  const toggleDataCatalog = useSidebarStore((s) => s.toggleDataCatalog);
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const panelWidth = feltRightPanelWidth(rightPanel);
  const mapControlsRight =
    FELT_INSET_PX + panelWidth + (panelWidth > 0 ? 8 : 0);

  return (
    <Flex
      direction="column"
      position="absolute"
      bottom={`${FELT_INSET_PX + 18}px`}
      right={`${mapControlsRight}px`}
      gap="2"
      zIndex={1075}
      pointerEvents="auto"
    >
      <Flex
        direction="column"
        overflow="hidden"
        {...feltSurface}
        borderRadius="9px"
      >
        <IconButton
          size="xs"
          variant="ghost"
          w="32px"
          h="32px"
          minW="32px"
          borderRadius={0}
          color="var(--gui-fg)"
          _hover={{ bg: "var(--gui-hover)" }}
          aria-label="Zoom in"
          onClick={() => mapRef?.getMap().zoomIn()}
        >
          <PlusIcon size={14} />
        </IconButton>
        <Box h="1px" bg="var(--gui-line)" />
        <IconButton
          size="xs"
          variant="ghost"
          w="32px"
          h="32px"
          minW="32px"
          borderRadius={0}
          color="var(--gui-fg)"
          _hover={{ bg: "var(--gui-hover)" }}
          aria-label="Zoom out"
          onClick={() => mapRef?.getMap().zoomOut()}
        >
          <MinusIcon size={14} />
        </IconButton>
      </Flex>

      <IconButton
        size="xs"
        variant="ghost"
        w="32px"
        h="32px"
        minW="32px"
        color="var(--gui-fg)"
        _hover={{ bg: "var(--gui-hover)" }}
        aria-label="Reset view"
        onClick={() => mapRef?.getMap().flyTo({ center: [-10, 15], zoom: 2 })}
        {...feltSurface}
        borderRadius="9px"
      >
        <NavigationArrowIcon size={14} />
      </IconButton>

      <IconButton
        size="xs"
        variant="ghost"
        w="32px"
        h="32px"
        minW="32px"
        color="var(--gui-fg)"
        _hover={{ bg: "var(--gui-hover)" }}
        aria-label="Datasets"
        onClick={toggleDataCatalog}
        {...feltSurface}
        borderRadius="9px"
      >
        <SlidersHorizontalIcon size={14} />
      </IconButton>
    </Flex>
  );
}

export default FeltBottomToolbar;

import {
  Box,
  Grid,
  Drawer,
  Portal,
  IconButton,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";

import ChatPanel from "@/app/ChatPanel";
import UploadAreaDialog from "@/app/components/UploadAreaDialog";
import Map from "@/app/components/Map";
import CatalogPanel from "@/app/components/CatalogPanel";
import AreasPanel from "@/app/components/AreasPanel";
import { InsightsPanel } from "@/src/features/insights-history";
import { Sidebar } from "@/app/sidebar";
import PageHeader from "@/app/components/PageHeader";
import { FeltTopBar } from "@/app/components/felt/FeltTopBar";
import { FeltLayersPanel } from "@/app/components/felt/FeltLayersPanel";
import { FeltBottomToolbar } from "@/app/components/felt/FeltBottomToolbar";
import { AstryxFloatingChat } from "@/app/components/felt/AstryxFloatingChat";
import { FeltCommentsPanel } from "@/app/components/felt/FeltCommentsPanel";
import { FeltCanvasToolbar } from "@/app/components/felt/FeltCanvasToolbar";
import { FeltInspectorPanel } from "@/app/components/felt/FeltInspectorPanel";
import useFeltStore, {
  FELT_INSET_PX,
  FELT_TOPBAR_HEIGHT_PX,
  feltLeftChromeLeft,
} from "@/app/components/felt/feltStore";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import DraggableBottomSheet from "@/src/shared/ui/BottomSheet";
import { ListIcon } from "@phosphor-icons/react";
import useSidebarStore from "@/app/store/sidebarStore";
import useAgentProfileStore from "@/app/store/agentProfileStore";
import useViewContextStore from "@/app/store/viewContextStore";
import { AnalysisCtaTrigger } from "@/app/lib/analysis/AnalysisCtaTrigger";
import { CATALOG_COLUMN_Z_INDEX } from "@/src/shared/lib/exploration-layout/exploration-layout";
import { ViewAnalysisTrigger } from "@/src/features/analysis";
import { CreateDashboardTrigger } from "@/src/features/dashboards";
import { ProfileAskTrigger } from "@/src/features/front-door";
import { OnboardingTour } from "@/src/features/onboarding";
import { useFirstVisitOrder } from "./useFirstVisitOrder";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isReady = useAuthGuard();
  const [sheetHeight, setSheetHeight] = useState(400);
  const { toggleSidebar } = useSidebarStore();
  const leftPanelOpen = useFeltStore((s) => s.leftPanelOpen);
  const catalogColumnLeft = feltLeftChromeLeft(leftPanelOpen);
  const isMobile = useBreakpointValue({ base: true, md: false });
  const mobileHeight = "min(100dvh, 100vh)";
  const { holdWhatsNew, profileAskWaits } = useFirstVisitOrder();

  useEffect(() => {
    // Capture ?agent_profile once on mount. The chat replaces the URL with
    // /app/threads/:id after the first message, so the param must be persisted
    // rather than re-read from the live URL on each request.
    useAgentProfileStore.getState().initFromUrl();
    // Report this surface to the agent on every chat request from here on.
    useViewContextStore.getState().setViewContext({ page: "map" });
  }, []);

  const DesktopLayout = (
    <Box
      position="relative"
      w="100vw"
      h="100%"
      overflow="hidden"
      display={{ base: "none", md: "block" }}
    >
      <Map disableMapAreaControls hideDesktopLegend />
      <FeltLayersPanel />
      <FeltCanvasToolbar />
      <FeltInspectorPanel />
      <AstryxFloatingChat />
      <FeltCommentsPanel />
      <FeltBottomToolbar />
      <Box
        position="absolute"
        top={`${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`}
        bottom={`${FELT_INSET_PX}px`}
        left={`${catalogColumnLeft}px`}
        w="400px"
        zIndex={CATALOG_COLUMN_Z_INDEX}
        pointerEvents="none"
        display={{ base: "none", md: "block" }}
      >
        <CatalogPanel />
        <AreasPanel />
        <InsightsPanel />
      </Box>
    </Box>
  );

  const MobileLayout = (
    <Box
      position="relative"
      w="100vw"
      h={{ base: mobileHeight, md: 0 }}
      overflow="hidden"
      gridRow={{ base: 1, md: "none" }}
      display={{ base: "block", md: "none" }}
    >
      <Box
        w="100%"
        h={`calc(100% - ${sheetHeight}px + 12px)`}
        transition="height 0.05s linear"
      >
        <Drawer.Root placement="start">
          <Drawer.Trigger asChild>
            <IconButton
              variant="plain"
              bg="bg"
              position="absolute"
              top={3}
              left={3}
              rounded="sm"
              overflow="hidden"
              zIndex={100}
              onClick={toggleSidebar}
            >
              <ListIcon />
            </IconButton>
          </Drawer.Trigger>
          <Portal>
            <Drawer.Backdrop backdropFilter="blur(2px)" />
            <Drawer.Positioner>
              <Drawer.Content>
                <Sidebar />
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
        <Box
          position="absolute"
          top={3}
          left={"3.75rem"}
          maxW="calc(100% - 4.5rem)"
          rounded="sm"
          overflow="hidden"
          zIndex={100}
        >
          <PageHeader holdWhatsNew={holdWhatsNew} />
        </Box>
        <Map />
      </Box>
      <DraggableBottomSheet onHeightChange={setSheetHeight}>
        <ChatPanel />
      </DraggableBottomSheet>
    </Box>
  );

  if (!isReady) return null;

  return (
    <Grid
      maxH="min(100dvh, 100vh)"
      h="min(100dvh, 100vh)"
      templateRows="1fr"
      position="relative"
      overflow="hidden"
      bg="var(--gui-canvas)"
    >
      <UploadAreaDialog />
      <AnalysisCtaTrigger />
      <ViewAnalysisTrigger />
      <CreateDashboardTrigger />
      {!profileAskWaits && <ProfileAskTrigger />}

      {!isMobile && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          zIndex={1300}
          overflow="visible"
        >
          <FeltTopBar holdWhatsNew={holdWhatsNew} />
        </Box>
      )}
      {isMobile ? MobileLayout : DesktopLayout}
      {/* The guided tour is desktop-only: its steps target the side-by-side
          chat, catalog and map layout. */}
      {!isMobile && <OnboardingTour />}

      {children}
    </Grid>
  );
}

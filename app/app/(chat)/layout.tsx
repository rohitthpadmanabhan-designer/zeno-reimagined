import { useEffect, useState } from "react";
import { ListIcon } from "@phosphor-icons/react";

import ChatPanel from "@/app/ChatPanel";
import UploadAreaDialog from "@/app/components/UploadAreaDialog";
import Map from "@/app/components/Map";
import { LegendDatasetsButton } from "@/app/components/legend/LegendDatasetsButton";
import CatalogPanel from "@/app/components/CatalogPanel";
import AreasPanel from "@/app/components/AreasPanel";
import { InsightsPanel } from "@/src/features/insights-history";
import { Sidebar } from "@/app/sidebar";
import PageHeader from "@/app/components/PageHeader";
import SystemBanner from "@/app/components/SystemBanner";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import DraggableBottomSheet from "@/src/shared/ui/BottomSheet";
import useSidebarStore from "@/app/store/sidebarStore";
import useAgentProfileStore from "@/app/store/agentProfileStore";
import useViewContextStore from "@/app/store/viewContextStore";
import { AnalysisCtaTrigger } from "@/app/lib/analysis/AnalysisCtaTrigger";
import { CATALOG_COLUMN_Z_INDEX } from "@/src/shared/lib/exploration-layout/exploration-layout";
import { ViewAnalysisTrigger } from "@/src/features/analysis";
import { CreateDashboardTrigger } from "@/src/features/dashboards";
import { ProfileAskTrigger } from "@/src/features/front-door";
import { OnboardingTour } from "@/src/features/onboarding";
import { Button } from "@/src/shared/ui/coss/button";
import { Sheet, SheetPopup, SheetTrigger } from "@/src/shared/ui/coss/sheet";
import { useMediaQuery } from "@/src/shared/lib/hooks/use-media-query";
import { cn } from "@/src/shared/lib/cn";
import { useFirstVisitOrder } from "./useFirstVisitOrder";
import { HorizonFeltDesktopLayout } from "@/app/components/horizon/HorizonFeltDesktopLayout";
import { isHorizonFeltLayout } from "@/src/shared/lib/exploration-layout/is-horizon-felt-layout";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isReady = useAuthGuard();
  const [sheetHeight, setSheetHeight] = useState(400);
  const { toggleSidebar } = useSidebarStore();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isMobile = !isDesktop;
  const [mobileHeight, setMobileHeight] = useState("0");
  const { holdWhatsNew, profileAskWaits } = useFirstVisitOrder();

  useEffect(() => {
    // Set layout heights after mount to avoid flash of both layouts at once
    setMobileHeight("min(100dvh, 100vh)");
  }, []);

  useEffect(() => {
    // Capture ?agent_profile once on mount. The chat replaces the URL with
    // /app/threads/:id after the first message, so the param must be persisted
    // rather than re-read from the live URL on each request.
    useAgentProfileStore.getState().initFromUrl();
    // Report this surface to the agent on every chat request from here on.
    useViewContextStore.getState().setViewContext({ page: "map" });
  }, []);

  const classicDesktopLayout = (
    <div className="relative hidden h-full w-screen overflow-hidden md:block">
      {/* Desktop only: classic has no catalogue, and on mobile the composer
          opens the dataset picker dialog instead. */}
      <Map legendHeaderAction={<LegendDatasetsButton />} />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 hidden md:block"
        style={{ zIndex: CATALOG_COLUMN_Z_INDEX }}
      >
        <CatalogPanel />
        <AreasPanel />
        <InsightsPanel />
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-[1100] flex flex-col">
        <div className="pointer-events-none flex h-full min-h-0 flex-col">
          <ChatPanel />
        </div>
      </div>
    </div>
  );

  const MobileLayout = (
    <div
      className="relative row-1 block w-screen overflow-hidden md:row-auto md:hidden md:h-0"
      style={{ height: isMobile ? mobileHeight : undefined }}
    >
      <div
        className="w-full transition-[height] duration-50 ease-linear"
        style={{ height: `calc(100% - ${sheetHeight}px + 12px)` }}
      >
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 left-3 z-[100] overflow-hidden rounded-sm bg-background"
                onClick={toggleSidebar}
              />
            }
          >
            <ListIcon />
          </SheetTrigger>
          <SheetPopup side="left" showCloseButton={false} className="p-0">
            <Sidebar />
          </SheetPopup>
        </Sheet>
        <div className="absolute top-3 left-[3.75rem] z-[100] max-w-[calc(100%-4.5rem)] overflow-hidden rounded-sm">
          <PageHeader holdWhatsNew={holdWhatsNew} />
        </div>
        <Map />
      </div>
      <DraggableBottomSheet onHeightChange={setSheetHeight}>
        <ChatPanel />
      </DraggableBottomSheet>
    </div>
  );

  const feltDesktop = isHorizonFeltLayout();

  if (!isReady) return null;

  return (
    <div
      className={cn(
        "grid h-[min(100dvh,100vh)] max-h-[min(100dvh,100vh)] grid-rows-[1fr] bg-background",
        !isMobile && !feltDesktop && "md:grid-rows-[min-content_minmax(0px,1fr)]"
      )}
    >
      <UploadAreaDialog />
      <AnalysisCtaTrigger />
      <ViewAnalysisTrigger />
      <CreateDashboardTrigger />
      {!profileAskWaits && <ProfileAskTrigger />}

      {!isMobile && !feltDesktop && (
        <div>
          <PageHeader holdWhatsNew={holdWhatsNew} />
          {/* Rebrand announcement sits full-width directly below the header and
              supersedes the preview DisclaimerPanel while it is showing. */}
          <SystemBanner dismissible />
        </div>
      )}
      {isMobile
        ? MobileLayout
        : feltDesktop
          ? (
              <div className="relative hidden h-full w-screen overflow-hidden md:block">
                <HorizonFeltDesktopLayout holdWhatsNew={holdWhatsNew} />
              </div>
            )
          : classicDesktopLayout}
      {/* The guided tour is desktop-only: its steps target the side-by-side
          chat, catalog and map layout. */}
      {!isMobile && <OnboardingTour />}

      {children}
    </div>
  );
}

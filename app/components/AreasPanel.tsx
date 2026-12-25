import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PolygonIcon, XIcon } from "@phosphor-icons/react";

import {
  getCatalogColumnMotionStyle,
  getCatalogColumnPanelClassName,
} from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import { getCatalogLeftPx } from "@/src/shared/lib/exploration-layout/exploration-layout";
import { useCustomAreasCreate } from "@/app/hooks/useCustomAreasCreate";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore, {
  type AreasPanelFilter,
} from "@/app/store/sidebarStore";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import { ENTITY_KINDS } from "@/src/shared/ui/entity-card";
import { Button } from "@/src/shared/ui/coss/button";

import { AreaActionBar } from "./AreaActionBar";
import { ConversationAreasList, MonitoredAreasList } from "./AreaLists";
import { AreaSearchResults } from "./AreaSearchResults";
import { BoundariesList } from "./BoundariesList";
import { PanelEmpty, PanelPills } from "@/src/shared/ui/panel-list/PanelList";
import { PanelSearchInput } from "@/src/shared/ui/PanelSearchInput";
import { BOUNDARIES_TAB_LABEL } from "@/src/shared/config/ui-labels";
import { UserAoisBoundary } from "./UserAoisBoundary";

/** Matches CatalogPanel compact/full-size enter & exit (slide from the left). */
const areasPanelSlideTransition = {
  duration: 0.2,
  ease: "easeInOut",
} as const;

const AREA_FILTERS: { id: AreasPanelFilter; label: string }[] = [
  { id: "boundaries", label: BOUNDARIES_TAB_LABEL },
  { id: "conversation", label: "In this conversation" },
  { id: "mine", label: "My areas" },
];

/**
 * Slide-out panel for selecting and managing Areas of Interest (AOIs). Lives
 * in the same exploration-layout column as `CatalogPanel` (datasets) and is
 * mutually exclusive with it via `sidebarStore`.
 */
export default function AreasPanel() {
  const {
    areasPanelOpen,
    setAreasPanelOpen,
    isChatFullSize,
    areasPanelFilter: filter,
    setAreasPanelFilter: setFilter,
  } = useSidebarStore();
  const setCreateAreaFn = useMapStore((s) => s.setCreateAreaFn);
  const { createAreaAsync } = useCustomAreasCreate();

  useEffect(() => {
    setCreateAreaFn(createAreaAsync);
  }, [createAreaAsync, setCreateAreaFn]);

  const leftPx = getCatalogLeftPx(isChatFullSize);

  const compactSlide = !isChatFullSize;

  return (
    <AnimatePresence>
      {areasPanelOpen && (
        <motion.div
          key="areas-panel"
          initial={compactSlide ? { opacity: 0, x: -16 } : false}
          animate={{ opacity: 1, x: 0 }}
          exit={compactSlide ? { opacity: 0, x: -16 } : { opacity: 0 }}
          transition={areasPanelSlideTransition}
          style={getCatalogColumnMotionStyle(leftPx)}
        >
          <div
            className={getCatalogColumnPanelClassName(isChatFullSize)}
            {...tourAnchor(TOUR_ANCHORS.areasPanel)}
          >
            <AreasPanelHeader onClose={() => setAreasPanelOpen(false)} />
            <AreasPanelBody
              filter={filter}
              onFilterChange={setFilter}
              onClose={() => setAreasPanelOpen(false)}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Search, Draw / Upload, the tabs and the list. Mounted only while the panel is
 * open, so the search query resets each time it opens (the tab persists).
 * Typing switches to search results; clearing the box restores the tab.
 */
function AreasPanelBody({
  filter,
  onFilterChange,
  onClose,
}: {
  filter: AreasPanelFilter;
  onFilterChange: (filter: AreasPanelFilter) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden px-3 pt-4 pb-6">
      {/* One toolbar: find a place, or add your own (Draw / Upload). */}
      <div
        role="group"
        aria-label="Find or add an area"
        className="flex shrink-0 flex-col gap-[6px]"
      >
        <div {...tourAnchor(TOUR_ANCHORS.areasSearch)}>
          <PanelSearchInput
            label="Search areas"
            placeholder="Search places, e.g. Pará or Serengeti"
            value={query}
            onChange={setQuery}
            onEscapeEmpty={onClose}
          />
        </div>
        <AreaActionBar hideIdle={searching} />
      </div>
      {searching ? (
        <AreaSearchResults query={query} />
      ) : (
        <>
          <PanelPills
            options={AREA_FILTERS}
            value={filter}
            onChange={onFilterChange}
          />
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {filter === "boundaries" ? (
              <BoundariesList />
            ) : filter === "conversation" ? (
              <ConversationAreasList />
            ) : (
              <UserAoisBoundary
                loading={<PanelEmpty>Loading your areas…</PanelEmpty>}
              >
                <MonitoredAreasList />
              </UserAoisBoundary>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AreasPanelHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="relative z-10 flex h-10 min-w-0 shrink-0 items-center justify-between overflow-hidden border-b border-[#E0E2E5] px-3 py-1">
      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
        <PolygonIcon size={16} color={ENTITY_KINDS.area.color} />
        <span className="m-0 font-mono text-[10px] leading-4 font-normal tracking-[0.03em] text-[#656E7B] uppercase">
          Areas
        </span>
      </div>
      <Button
        aria-label="Close areas panel"
        variant="ghost"
        size="icon-xs"
        className="h-4 w-4 min-w-4 p-0 text-[#656E7B]"
        onClick={onClose}
      >
        <XIcon size={12} />
      </Button>
    </div>
  );
}

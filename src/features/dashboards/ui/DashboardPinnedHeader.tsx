import type { Dashboard } from "../api/schemas";
import {
  PINNED_HEADER_ATTR,
  PINNED_HEADER_TOP_OFFSET_PX,
} from "../hooks/usePinnedHeader";
import DashboardBreadcrumb from "./DashboardBreadcrumb";
import DashboardHeader from "./DashboardHeader";
import { HERO_BAND_STYLE } from "./heroGrid";

/**
 * Condensed header per the Figma "Dashboard default_Adaptative header banner"
 * frame: once the in-page header scrolls behind the global nav, a fixed strip
 * (page background + breadcrumb) and a 104px white bar — same blue top accent
 * and rounded top corners as the dashboard card, elevated with a shadow —
 * take over, keeping the title and Export/Share available while widgets
 * scroll underneath.
 *
 * Kept mounted and toggled with opacity/transform so the pin/unpin transition
 * is smooth; `visibility` removes it from the tab order and the accessibility
 * tree while hidden.
 */
export default function DashboardPinnedHeader({
  dashboard,
  isOwner,
  pinned,
  contentLeftPx,
}: {
  dashboard: Dashboard;
  isOwner: boolean;
  pinned: boolean;
  contentLeftPx: number;
}) {
  return (
    <div
      className={`fixed left-0 right-0 z-[1000] bg-[#F4F5F6] pt-6 pl-0 md:pl-[var(--content-left)] transition-[opacity,transform,visibility,padding-left] duration-200 ease-in-out motion-reduce:transition-none ${
        pinned
          ? "opacity-100 translate-y-0 visible pointer-events-auto"
          : "opacity-0 -translate-y-2 invisible pointer-events-none"
      }`}
      style={
        {
          top: `${PINNED_HEADER_TOP_OFFSET_PX}px`,
          "--content-left": `${contentLeftPx}px`,
        } as React.CSSProperties
      }
      aria-hidden={!pinned}
      {...{ [PINNED_HEADER_ATTR]: "" }}
    >
      <div className="mx-auto w-full max-w-[1232px] px-4 md:px-6">
        <div className="flex flex-col gap-[12px]">
          <DashboardBreadcrumb name={dashboard.name} />
          <div
            className="h-[104px] flex items-center bg-white border-t-2 border-t-[#0049AA] rounded-t-[8px] shadow-[0px_10px_15px_-3px_rgba(0,0,0,0.1),0px_4px_6px_-4px_rgba(0,0,0,0.1)] px-6 md:px-[46px]"
            style={HERO_BAND_STYLE}
          >
            <div className="flex-1 min-w-0">
              <DashboardHeader
                dashboard={dashboard}
                isOwner={isOwner}
                condensed
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

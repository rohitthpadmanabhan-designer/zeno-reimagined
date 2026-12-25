import { createPortal } from "react-dom";
import {
  ArrowSquareOutIcon,
  CaretDownIcon,
  CaretUpIcon,
  ShootingStarIcon,
  TreeIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { Button } from "@/src/shared/ui/coss/button";
import { usePromptQuota } from "@/app/hooks/usePromptQuota";
import {
  WHATS_NEW_OPEN_EVENT,
  isWhatsNewUnread,
  markWhatsNewRead,
} from "@/app/hooks/useWhatsNew";
import useChatStore from "@/app/store/chatStore";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { isAppRoute, mapTabHref } from "@/app/utils/threadNavigation";
import { usePathname, useRouter } from "@/src/shared/lib/router";
import { DATASET_IDS } from "@/app/constants/datasets";
import { pendingPrompt } from "@/src/features/front-door";
import {
  WHATS_NEW_FEATURES as FEATURES,
  type BoundaryAction,
  type WhatsNewAction,
} from "./whatsNewFeatures";

// Older keys cleaned up on mount. The active key lives in useWhatsNew; bump both
// in lockstep to re-surface "What's new" for everyone (see WHATS_NEW_STORAGE_KEY).
const LEGACY_STORAGE_KEYS = [
  "whats-new-v1-dismissed",
  "whats-new-v2-dismissed",
  "whats-new-v3-dismissed",
  "whats-new-v4-dismissed",
  "whats-new-v5-dismissed",
];

const ANNOUNCEMENT = {
  title: "Becoming Global Nature Watch Horizon",
  body: "The AI-driven platform preview you are exploring today is becoming Global Nature Watch Horizon. This change is part of a broader evolution underway as Global Forest Watch becomes Global Nature Watch, expanding beyond forests while integrating new technologies. Global Nature Watch Horizon will play an important role in this next chapter.",
  linkText: "Read this blog to learn more.",
  linkUrl:
    "https://www.globalforestwatch.org/blog/data-and-tools/gfw-now-global-nature-watch/?utm_medium=notification&utm_source=homepage&utm_campaign=gnwannoucement",
};

// Tree cover loss, the map's default dataset, fades to this under a boundary
// layer shown from here so the boundaries read over it.
const TREE_COVER_LOSS_OPACITY = 0.3;

/** Shows the action's boundary layer over faded tree cover loss, framed on its area. */
function applyBoundary(action: BoundaryAction) {
  const map = useMapStore.getState();
  map.setSelectAreaLayer(action.layerId);
  // The dataset's own layer, as its legend opacity slider sets it.
  map.layers
    .filter(
      (l) => l.datasetId === DATASET_IDS.treeCoverLoss && !l.parentLayerId
    )
    .forEach((l) => map.setLayerOpacity(l.id, TREE_COVER_LOSS_OPACITY));
  map.flyToBounds(action.bounds);
}

// Stops the boundary action waiting for a map to load, if any, so a newer
// click replaces it rather than both running.
let stopWaitingForMap = () => {};

/** Opens Boundaries and applies the action now on a loaded map, or once one loads. */
function showBoundary(action: BoundaryAction, onMap: boolean) {
  useSidebarStore.getState().openAreasPanel("boundaries");
  stopWaitingForMap();
  const { mapRef } = useMapStore.getState();
  // A map's ref isn't cleared when it unmounts, so just back on the map the
  // store can still hold the old one while the new map loads. Only a map
  // whose container is still on the page is the one on screen.
  if (onMap && mapRef?.getMap().getContainer().isConnected) {
    applyBoundary(action);
    return;
  }
  // Wait for the next map to load: framing needs it, and a new chat's map
  // resets the store and adds its default dataset first. Only a new ref
  // means a map has loaded.
  stopWaitingForMap = useMapStore.subscribe((state) => {
    if (!state.mapRef || state.mapRef === mapRef) return;
    stopWaitingForMap();
    applyBoundary(action);
  });
}

interface WhatsNewModalProps {
  /**
   * Asked once, as the panel mounts (in an effect, so it may read the window
   * and storage): true holds back the automatic open on this visit, and the
   * updates stay unread for a later one.
   */
  holdAutoOpen?: () => boolean;
}

const WhatsNewModal = ({ holdAutoOpen }: WhatsNewModalProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [announcementOpen, setAnnouncementOpen] = useState(true);
  const [expandedStep, setExpandedStep] = useState(1);
  const router = useRouter();
  const pathname = usePathname();
  const isStreaming = useChatStore((s) => s.isLoading);
  const { promptsExhausted } = usePromptQuota();
  // A prompt button sends its example, so it takes the chat input's guards.
  // While a turn streams, /app's new-thread page is already mounted and skips
  // the example, and elsewhere the live turn keeps writing into the new chat;
  // with no prompts left the send just fails.
  const promptsDisabled = isStreaming || promptsExhausted;

  useEffect(() => {
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    // A visit that runs a ?prompt= question waits for a later one: the panel
    // would cover the map that the answer draws on. So does a visit the
    // parent holds it back on.
    if (
      isWhatsNewUnread() &&
      !pendingPrompt(window.location.search) &&
      !holdAutoOpen?.()
    ) {
      setIsOpen(true);
    }
    // The hold is asked once, as the panel mounts: one that lifts later in
    // the visit does not open the panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener(WHATS_NEW_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(WHATS_NEW_OPEN_EVENT, handleOpen);
  }, []);

  // An auto-opened panel marks the updates as read when it closes, not when
  // it opens: the header that mounts this panel can remount just after the
  // first render (the map layout swaps its mobile header for the desktop
  // one), and the new panel must open again. A manual open (openWhatsNew)
  // marks them as read at once.
  const dismiss = () => {
    markWhatsNewRead();
    setIsOpen(false);
  };

  const runAction = (action: WhatsNewAction) => {
    dismiss();
    if (action.kind === "prompt") {
      // The new-thread page sends ?prompt= as its first message, so the
      // example runs in a chat of its own.
      router.push(`/app?${new URLSearchParams({ prompt: action.prompt })}`);
      return;
    }
    if (action.kind === "link") {
      router.push(action.href);
      return;
    }
    const onMap = isAppRoute(pathname);
    showBoundary(action, onMap);
    if (!onMap) {
      router.push(mapTabHref(useChatStore.getState().currentThreadId));
    }
  };

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed top-0 right-0 z-[1400] flex h-[min(100dvh,100vh)] w-[480px] max-w-[100vw] flex-col border-l border-[#e0e2e5] bg-white shadow-[0px_0px_1px_0px_rgba(24,24,27,0.3),0px_24px_40px_0px_rgba(24,24,27,0.16)]"
      role="dialog"
      aria-label="What's new"
    >
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#e0e2e5] bg-[#f4f5f6] px-6">
        <div className="flex items-center gap-2">
          <ShootingStarIcon size={20} color="#172b7a" />
          <span className="font-sans text-[18px] leading-none font-normal text-[#172b7a]">
            {"What's "}
            <span className="font-medium">new</span>
          </span>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="flex cursor-pointer items-center justify-center border-none bg-transparent p-0 text-[#131619] hover:opacity-70"
          aria-label="Close what's new"
        >
          <XIcon size={20} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Announcement — the rebrand, highlighted above the feature list */}
        <div className="border-b border-[#e0e2e5] bg-[#f7fbd9]">
          <button
            type="button"
            onClick={() => setAnnouncementOpen((v) => !v)}
            aria-expanded={announcementOpen}
            aria-label={
              announcementOpen
                ? `Collapse announcement: ${ANNOUNCEMENT.title}`
                : `Expand announcement: ${ANNOUNCEMENT.title}`
            }
            className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent px-6 py-4 text-left"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
              <div className="rounded-[4px] border-[0.5px] border-[#8e9954] bg-[#f0f9b9] px-1.5 py-0.5">
                <span className="font-mono text-[9px] leading-normal tracking-[0.06em] text-[#23271a]">
                  ANNOUNCEMENT
                </span>
              </div>
              <div className="flex items-center gap-2">
                <TreeIcon size={16} weight="fill" color="#8e9954" />
                <span className="font-sans text-[14px] leading-5 font-semibold text-[#131619]">
                  {ANNOUNCEMENT.title}
                </span>
              </div>
            </div>
            {announcementOpen ? (
              <CaretUpIcon size={16} color="#131619" />
            ) : (
              <CaretDownIcon size={16} color="#131619" />
            )}
          </button>
          {announcementOpen && (
            <div className="px-6 pb-2">
              <p className="mb-2 font-sans text-[14px] leading-[1.5] text-[#3a4048]">
                {ANNOUNCEMENT.body}
              </p>
              <a
                href={ANNOUNCEMENT.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-sans text-[14px] whitespace-nowrap text-[var(--zeno-fg-link)] underline"
              >
                {ANNOUNCEMENT.linkText}
                <ArrowSquareOutIcon size={14} />
              </a>
            </div>
          )}
        </div>

        {/* Feature accordion */}
        {FEATURES.map((feature) => {
          const isExpanded = expandedStep === feature.step;
          const { image, action } = feature;

          return (
            <div key={feature.step} className="border-b border-[#e0e2e5]">
              {/* Row */}
              <button
                type="button"
                onClick={() => setExpandedStep(isExpanded ? 0 : feature.step)}
                className="flex w-full cursor-pointer items-center justify-between border-none bg-transparent px-6 py-5 text-left hover:bg-[#f9fafb]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e3f37f]">
                    <span className="font-sans text-[12px] leading-none font-medium text-[#393e29]">
                      {feature.step}
                    </span>
                  </div>
                  <span className="font-sans text-[14px] leading-[1.5] font-medium text-[#131619]">
                    {feature.title}
                  </span>
                </div>
                {isExpanded ? (
                  <CaretUpIcon size={16} color="#131619" />
                ) : (
                  <CaretDownIcon size={16} color="#131619" />
                )}
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="px-6 pb-5">
                  {image && (
                    <div className="relative mb-4 h-[180px] w-full overflow-hidden rounded-[4px] bg-[#f4f5f6]">
                      <img
                        src={image}
                        alt={feature.title}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="font-sans text-[14px] leading-[1.5] text-[#656e7b]">
                    {feature.description}
                  </p>
                  {action && (
                    <Button
                      className="mt-4 font-sans"
                      size="sm"
                      variant="outline"
                      disabled={action.kind === "prompt" && promptsDisabled}
                      onClick={() => runAction(action)}
                    >
                      {action.label}
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-[#e0e2e5] p-5">
        <Tooltip
          content="We ship updates regularly — thanks for being part of the preview!"
          showArrow
        >
          <Button
            className="h-11 w-full rounded-[8px] bg-[#0049aa] font-sans text-[16px] font-medium text-white hover:bg-[#003a88]"
            onClick={dismiss}
          >
            {"Got it! Let's explore!"}
          </Button>
        </Tooltip>
      </div>
    </div>,
    document.body
  );
};

export default WhatsNewModal;

import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";

import ChatInput from "./components/ChatInput";
import ChatMessages from "./components/ChatMessages";
import ChatPanelHeader from "./ChatPanelHeader";
import ChatHistoryView from "./ChatHistoryView";
import AvailablePromptsCard from "./components/AvailablePromptsCard";
import ChatPanelDisclaimer from "./ChatPanelDisclaimer";
import PromptQuotaNotice from "./PromptQuotaNotice";
import { chatPanelCardClassName } from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import {
  COMPACT_CHAT_PANEL_WIDTH_PX,
  getCompactChatLeftPx,
} from "@/src/shared/lib/exploration-layout/exploration-layout";
import { usePromptQuota } from "./hooks/usePromptQuota";
import useSidebarStore from "./store/sidebarStore";
import { isAppRoute, isDashboardDetailRoute } from "./utils/threadNavigation";
import { usePathname } from "@/src/shared/lib/router";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import { cn } from "@/src/shared/lib/cn";

// Cap the scrollable message list at ~50vh per design (~440px on a 900px-tall
// viewport).
const MESSAGES_MAX_VH = 0.5;
const DISCLAIMER_CLEARANCE = 12; // px of breathing room below the disclaimer

interface ChatPanelCompactProps {
  onToggleSize: () => void;
}

function ChatPanelCompact({ onToggleSize }: ChatPanelCompactProps) {
  const { promptsExhausted } = usePromptQuota();
  const {
    dataCatalogOpen,
    areasPanelOpen,
    insightsPanelOpen,
    isChatCollapsed: isCollapsed,
    setChatCollapsed,
    chatHistoryOpen,
  } = useSidebarStore();
  const pathname = usePathname();
  const chatLeftPx = getCompactChatLeftPx(
    isAppRoute(pathname)
      ? dataCatalogOpen || areasPanelOpen || insightsPanelOpen
      : isDashboardDetailRoute(pathname) && insightsPanelOpen
  );

  const topCardRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputCardRef = useRef<HTMLDivElement>(null);
  const [messagesMaxH, setMessagesMaxH] = useState(
    `${MESSAGES_MAX_VH * 100}vh`
  );

  const recomputeMaxH = useCallback(() => {
    const messages = messagesRef.current;
    const topCard = topCardRef.current;
    if (!messages || !topCard) return;
    const cap = window.innerHeight * MESSAGES_MAX_VH;
    const messagesRect = messages.getBoundingClientRect();
    const headerOffset = messagesRect.top - topCard.getBoundingClientRect().top;
    const disclaimer = document.getElementById("gnw-disclaimer-panel");
    const disclaimerVisible = !!disclaimer && disclaimer.offsetParent !== null;
    const topLimit = disclaimerVisible
      ? disclaimer.getBoundingClientRect().bottom + DISCLAIMER_CLEARANCE
      : 0;
    const available = messagesRect.bottom - headerOffset - topLimit;
    setMessagesMaxH(`${Math.round(Math.max(0, Math.min(cap, available)))}px`);
  }, []);

  useEffect(() => {
    recomputeMaxH();
    const raf = requestAnimationFrame(recomputeMaxH);
    const observer = new ResizeObserver(recomputeMaxH);
    if (inputCardRef.current) observer.observe(inputCardRef.current);
    window.addEventListener("resize", recomputeMaxH);
    window.addEventListener("gnw-disclaimer-shown", recomputeMaxH);
    window.addEventListener("gnw-disclaimer-dismissed", recomputeMaxH);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", recomputeMaxH);
      window.removeEventListener("gnw-disclaimer-shown", recomputeMaxH);
      window.removeEventListener("gnw-disclaimer-dismissed", recomputeMaxH);
    };
  }, [recomputeMaxH, isCollapsed, chatHistoryOpen]);

  return (
    <div
      className="pointer-events-none flex h-full flex-col justify-end pt-2 pb-1 pl-0 transition-[padding-left] duration-200 ease-in-out md:pl-(--chat-left)"
      style={{ "--chat-left": `${chatLeftPx}px` } as React.CSSProperties}
    >
      <div
        className="pointer-events-auto flex min-h-0 w-full flex-col gap-0.5 md:w-(--chat-width)"
        style={
          {
            "--chat-width": `${COMPACT_CHAT_PANEL_WIDTH_PX}px`,
          } as React.CSSProperties
        }
        {...tourAnchor(TOUR_ANCHORS.chatPanel)}
      >
        <div
          ref={topCardRef}
          className={cn(
            "flex min-h-0 w-full flex-[0_1_auto] flex-col md:w-(--chat-width) md:flex-[0_0_auto]",
            chatPanelCardClassName
          )}
        >
          <ChatPanelHeader isFullSize={false} onToggleSize={onToggleSize} />
          {/* Animated collapse/expand of message content */}
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                key="messages"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                style={{
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                }}
              >
                <div
                  ref={messagesRef}
                  className={cn(
                    "min-h-0 overflow-y-auto pb-4 md:max-h-(--messages-max-h)",
                    chatHistoryOpen ? "px-0" : "px-4"
                  )}
                  style={
                    { "--messages-max-h": messagesMaxH } as React.CSSProperties
                  }
                >
                  {chatHistoryOpen ? (
                    <ChatHistoryView />
                  ) : (
                    <ChatMessages pt={4} />
                  )}
                </div>
                {chatHistoryOpen && (
                  <div className="shrink-0 px-4 pb-4">
                    <AvailablePromptsCard />
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!chatHistoryOpen && (
          <div
            ref={inputCardRef}
            className={cn(
              "flex w-full shrink-0 flex-col shadow-none md:w-(--chat-width)",
              chatPanelCardClassName
            )}
          >
            <PromptQuotaNotice className="px-3 pt-3" />
            <ChatInput
              isChatDisabled={promptsExhausted}
              onAfterSend={
                isCollapsed ? () => setChatCollapsed(false) : undefined
              }
            />
          </div>
        )}
      </div>
      {/* Frosted-glass disclaimer — sits just below the input card */}
      {!chatHistoryOpen && <ChatPanelDisclaimer variant="frosted" />}
    </div>
  );
}

export default ChatPanelCompact;

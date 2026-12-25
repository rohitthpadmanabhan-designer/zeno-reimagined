import ChatInput from "./components/ChatInput";
import ChatMessages from "./components/ChatMessages";
import ChatPanelHeader from "./ChatPanelHeader";
import ChatHistoryView from "./ChatHistoryView";
import AvailablePromptsCard from "./components/AvailablePromptsCard";
import ChatPanelDisclaimer from "./ChatPanelDisclaimer";
import PromptQuotaNotice from "./PromptQuotaNotice";
import { chatPanelCardClassName } from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import { FULLSIZE_CHAT_PANEL_WIDTH_PX } from "@/src/shared/lib/exploration-layout/exploration-layout";
import { usePromptQuota } from "./hooks/usePromptQuota";
import useSidebarStore from "./store/sidebarStore";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import { cn } from "@/src/shared/lib/cn";

interface ChatPanelFullSizeProps {
  onToggleSize: () => void;
}

function ChatPanelFullSize({ onToggleSize }: ChatPanelFullSizeProps) {
  const { promptsExhausted } = usePromptQuota();
  const chatHistoryOpen = useSidebarStore((s) => s.chatHistoryOpen);

  return (
    <div
      {...tourAnchor(TOUR_ANCHORS.chatPanel)}
      className={cn(
        "pointer-events-auto flex h-full min-h-0 w-full flex-1 shrink-0 flex-col md:w-(--full-chat-w) md:min-w-(--full-chat-w) md:max-w-(--full-chat-w)",
        chatPanelCardClassName
      )}
      style={
        {
          "--full-chat-w": `${FULLSIZE_CHAT_PANEL_WIDTH_PX}px`,
        } as React.CSSProperties
      }
    >
      <ChatPanelHeader isFullSize={true} onToggleSize={onToggleSize} />

      {chatHistoryOpen ? (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <ChatHistoryView />
          </div>
          <div className="shrink-0 px-3 pb-3">
            <AvailablePromptsCard />
          </div>
        </>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-0">
            <ChatMessages pt={3} />
          </div>

          <div className="flex shrink-0 flex-col px-3 pb-1">
            <PromptQuotaNotice className="pb-2" />
            <ChatInput isChatDisabled={promptsExhausted} bordered />
          </div>

          <ChatPanelDisclaimer variant="inline" />
        </>
      )}
    </div>
  );
}

export default ChatPanelFullSize;

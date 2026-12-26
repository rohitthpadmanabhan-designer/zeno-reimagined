import { XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/astryx/Button";
import PromptQuotaNotice from "@/app/PromptQuotaNotice";
import useChatStore from "@/app/store/chatStore";
import useFeltStore, {
  FELT_ASSISTANT_WIDTH_PX,
  FELT_INSET_PX,
  FELT_TOPBAR_HEIGHT_PX,
} from "./feltStore";
import { AgentThread } from "./AgentThread";
import { AstryxComposer } from "./AstryxComposer";
import { ZenoRuntimeProvider } from "./ZenoRuntimeProvider";
import "./astryx-chat.css";

/**
 * Right-docked agent column: assistant-ui thread over live Zeno streaming.
 */
export function AstryxFloatingChat() {
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);
  const isLoading = useChatStore((s) => s.isLoading);

  if (rightPanel !== "assistant") {
    return null;
  }

  return (
    <section
      className="ax-chat"
      style={{
        top: FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX,
        right: FELT_INSET_PX,
        bottom: FELT_INSET_PX,
        width: FELT_ASSISTANT_WIDTH_PX,
        maxWidth: `calc(100vw - ${FELT_INSET_PX * 2}px)`,
      }}
      aria-label="Agent"
      data-agent-ui="inspo"
    >
      <header className="ax-chat-header">
        <div className="ax-chat-header-id">
          <span className="ax-chat-title">Ask Horizon</span>
          {isLoading ? <span className="ax-chat-status">Working</span> : null}
        </div>
        <Button
          variant="ghost"
          size="xs"
          className="ax-btn--icon"
          aria-label="Close assistant"
          onClick={closeRightPanel}
        >
          <XIcon size={15} weight="bold" />
        </Button>
      </header>

      <ZenoRuntimeProvider>
        <div className="ax-chat-thread">
          <AgentThread />
        </div>
      </ZenoRuntimeProvider>

      <div className="ax-chat-dock">
        <PromptQuotaNotice pb={1} />
        <AstryxComposer />
      </div>
    </section>
  );
}

export default AstryxFloatingChat;

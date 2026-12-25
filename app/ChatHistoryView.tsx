import ConversationHistoryList from "./components/ConversationHistoryList";
import useSidebarStore from "./store/sidebarStore";

/**
 * The chat panel's history view: past conversations in place of the
 * messages. Picking one opens it and returns the panel to the chat.
 */
function ChatHistoryView() {
  const setChatHistoryOpen = useSidebarStore((s) => s.setChatHistoryOpen);

  return (
    <div data-testid="chat-history-view">
      <p className="px-4 pt-3 pb-2 text-sm font-medium text-foreground">
        Conversation history
      </p>
      <ConversationHistoryList onThreadOpen={() => setChatHistoryOpen(false)} />
    </div>
  );
}

export default ChatHistoryView;

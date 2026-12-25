import { CHAT_DISCLAIMER_TEXT } from "@/src/shared/ui/exploration-panel/chat-panel-shared";
import { cn } from "@/src/shared/lib/cn";

interface ChatPanelDisclaimerProps {
  /**
   * "inline" — a flush single line that sits in the panel's flex flow
   * (full-size panel), truncated with an ellipsis if space is tight.
   * "frosted" — a frosted-glass overlay that floats below the input card
   * (compact panel).
   */
  variant: "inline" | "frosted";
}

function ChatPanelDisclaimer({ variant }: ChatPanelDisclaimerProps) {
  return (
    <div
      className={cn(
        "shrink-0 text-[10px] leading-5 text-[#131619]",
        variant === "inline"
          ? "-mt-1 overflow-hidden px-3 py-1 text-ellipsis whitespace-nowrap"
          : "mt-1 rounded-sm bg-white/20 px-2 py-0 whitespace-normal opacity-80 backdrop-blur-[24px] md:whitespace-nowrap"
      )}
    >
      {CHAT_DISCLAIMER_TEXT}
    </div>
  );
}

export default ChatPanelDisclaimer;

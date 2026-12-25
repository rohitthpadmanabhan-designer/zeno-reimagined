import { ChatMessage } from "@/src/entities/chat";
import { PIN_TOP_OFFSET_PX } from "@/app/utils/pinnedPrompt";
import { cn } from "@/src/shared/lib/cn";
import usePrefersReducedMotion from "@/src/shared/lib/hooks/use-prefers-reduced-motion";
import { Tooltip } from "@/src/shared/ui/tooltip";

interface PinnedPromptProps {
  message: ChatMessage;
  onJump: () => void;
}

/**
 * Floating recap of the prompt whose answer is scrolled past the top of the
 * chat.
 */
function PinnedPrompt({ message, onJump }: PinnedPromptProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div className="sticky z-[5] h-0" style={{ top: `${PIN_TOP_OFFSET_PX}px` }}>
      <Tooltip content="Click to jump to message">
        <button
          key={message.id}
          type="button"
          onClick={onJump}
          className={cn(
            "block w-full cursor-pointer rounded-lg bg-[var(--zeno-primary-100)] px-3 py-3 text-left text-foreground shadow-lg transition-colors duration-200 hover:bg-[var(--zeno-primary-200)]",
            !prefersReducedMotion && "animate-[fadeSlideIn_0.2s_ease-out]"
          )}
        >
          <p className="line-clamp-2 text-[13px] leading-[1.5]">
            {message.message}
          </p>
        </button>
      </Tooltip>
    </div>
  );
}

export default PinnedPrompt;

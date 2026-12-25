import {
  CaretDownIcon,
  CaretUpIcon,
  ClockCounterClockwiseIcon,
  NotePencilIcon,
  SidebarSimpleIcon,
  SparkleIcon,
} from "@phosphor-icons/react";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import { useStartNewConversation } from "./hooks/useStartNewConversation";
import useSidebarStore from "./store/sidebarStore";

interface ChatPanelHeaderProps {
  /** Whether the panel is in full-size mode (vs compact) */
  isFullSize?: boolean;
  /** Called when the user clicks the SidebarSimpleIcon (size toggle) */
  onToggleSize: () => void;
}

function PanelIconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip
      content={label}
      variant="dark"
      positioning={{ placement: "top" }}
      showArrow
    >
      <Button
        size="icon-xs"
        variant="ghost"
        className={cn(
          active
            ? "bg-[var(--zeno-neutral-300)] text-primary"
            : "text-[var(--zeno-neutral-600)]"
        )}
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
      >
        {children}
      </Button>
    </Tooltip>
  );
}

/**
 * The chat panel's own header: "AI ASSISTANT" and, in order, New
 * conversation, Conversation history, the size toggle and Collapse. Collapse
 * from full-size lands on the collapsed compact panel; while collapsed, a
 * click anywhere on the bar opens the panel again.
 */
function ChatPanelHeader({
  isFullSize = false,
  onToggleSize,
}: ChatPanelHeaderProps) {
  const { t } = useTranslation();
  const startNewConversation = useStartNewConversation();
  const isChatCollapsed = useSidebarStore((s) => s.isChatCollapsed);
  const setChatCollapsed = useSidebarStore((s) => s.setChatCollapsed);
  const chatHistoryOpen = useSidebarStore((s) => s.chatHistoryOpen);
  const setChatHistoryOpen = useSidebarStore((s) => s.setChatHistoryOpen);
  const isCollapsed = !isFullSize && isChatCollapsed;

  return (
    <div
      className={cn(
        "hidden h-10 shrink-0 items-center gap-2 bg-[var(--zeno-neutral-200)] px-3 py-1 md:flex",
        isCollapsed && "cursor-pointer"
      )}
      onClick={isCollapsed ? () => setChatCollapsed(false) : undefined}
      data-testid="chat-panel-header"
    >
      <SparkleIcon size={16} color="var(--zeno-neutral-500)" />
      <span className="font-mono text-[10px] leading-4 font-normal tracking-[0.3px] text-[var(--zeno-neutral-500)] uppercase">
        {t("chat.header.title")}
      </span>
      <div className="ml-auto flex items-center gap-1">
        <PanelIconButton
          label={t("chat.header.newConversation")}
          onClick={() => {
            startNewConversation();
            setChatHistoryOpen(false);
          }}
        >
          <NotePencilIcon size={16} />
        </PanelIconButton>
        <PanelIconButton
          label={t("chat.header.history")}
          active={chatHistoryOpen}
          onClick={() => setChatHistoryOpen(!chatHistoryOpen)}
        >
          <ClockCounterClockwiseIcon size={16} />
        </PanelIconButton>
        <PanelIconButton
          label={t(
            isFullSize ? "chat.header.compactView" : "chat.header.fullSizeView"
          )}
          onClick={onToggleSize}
        >
          <SidebarSimpleIcon size={16} />
        </PanelIconButton>
        <PanelIconButton
          label={t(isCollapsed ? "chat.header.expand" : "chat.header.collapse")}
          onClick={() => setChatCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <CaretDownIcon size={16} />
          ) : (
            <CaretUpIcon size={16} />
          )}
        </PanelIconButton>
      </div>
    </div>
  );
}

export default ChatPanelHeader;

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { ArrowUpIcon, MapPinIcon, StopIcon } from "@phosphor-icons/react";

import useChatStore from "@/app/store/chatStore";
import { usePromptQuota } from "@/app/hooks/usePromptQuota";
import { usePathname, useRouter } from "@/src/shared/lib/router";
import { firstMessageRedirectPath } from "@/app/utils/threadNavigation";
import useFeltStore from "@/app/components/felt/feltStore";
import { withAreaAskName } from "@/app/components/felt/point-ask";
import { HorizonMark } from "@/app/components/felt/HorizonMark";
import { Button } from "@/src/shared/ui/astryx/Button";
import "@/app/components/felt/astryx-chat.css";
import "@/app/components/felt/point-ask.css";

function beginNewConversationIfNeeded() {
  const chat = useChatStore.getState();
  if (chat.isLoading) return;
  if (chat.currentThreadId) {
    chat.reset();
  }
}

export function AoiAskChip({
  layerId,
  areaName,
}: {
  layerId: string;
  areaName: string;
}) {
  const askAreaLayerId = useFeltStore((s) => s.askAreaLayerId);
  const openAreaAsk = useFeltStore((s) => s.openAreaAsk);
  const closeAreaAsk = useFeltStore((s) => s.closeAreaAsk);
  const active = askAreaLayerId === layerId;

  return (
    <Button
      variant={active ? "primary" : "ghost"}
      size="xs"
      className="ax-btn--icon"
      aria-label={
        active ? `Close ask for ${areaName}` : `Ask about ${areaName}`
      }
      aria-pressed={active}
      onClick={(e) => {
        e.stopPropagation();
        if (active) closeAreaAsk();
        else openAreaAsk(layerId);
      }}
    >
      <HorizonMark className="ax-aoi-ask-mark" />
    </Button>
  );
}

export function AoiAskCard({ areaName }: { areaName: string }) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { promptsExhausted } = usePromptQuota();
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isLoading = useChatStore((s) => s.isLoading);
  const cancelRequest = useChatStore((s) => s.cancelRequest);
  const abortController = useChatStore((s) => s.abortController);
  const openAssistant = useFeltStore((s) => s.openAssistant);
  const closeAreaAsk = useFeltStore((s) => s.closeAreaAsk);

  const canCancel = abortController !== null;
  const disabled = isLoading || promptsExhausted;
  const canSubmit = !disabled && !!inputValue.trim();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
  }, [inputValue]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      closeAreaAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAreaAsk]);

  const handleSubmit = async () => {
    const message = inputValue.trim();
    if (!message || isLoading) return;
    beginNewConversationIfNeeded();
    setInputValue("");
    try {
      const result = await sendMessage(withAreaAskName(message, areaName));
      openAssistant();
      closeAreaAsk();
      if (result.isNew) {
        const redirect = firstMessageRedirectPath(
          pathname,
          result.id,
          window.location.search
        );
        if (redirect) router.replace(redirect);
      }
    } catch {
      setInputValue(message);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const stopMap = (e: MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className="ax-composer ax-composer--map"
      data-testid="aoi-ask-card"
      role="dialog"
      aria-label={`Ask about ${areaName}`}
      onMouseDown={stopMap}
      onClick={stopMap}
    >
      <div className="ax-composer-chips">
        <span className="ax-composer-chip">
          <MapPinIcon size={12} weight="fill" aria-hidden />
          <span className="ax-composer-chip-label">{areaName}</span>
        </span>
      </div>
      <textarea
        ref={inputRef}
        className="ax-composer-input"
        aria-label={`Ask about ${areaName}`}
        placeholder={`Ask about ${areaName}…`}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
      />
      <div className="ax-composer-bar">
        <span className="ax-aoi-ask-hint">Starts a new conversation</span>
        <div className="ax-composer-actions">
          {canCancel ? (
            <button
              type="button"
              className="ax-composer-send is-stop"
              aria-label="Stop generation"
              onClick={cancelRequest}
            >
              <StopIcon size={12} weight="fill" />
            </button>
          ) : (
            <button
              type="button"
              className="ax-composer-send"
              disabled={!canSubmit}
              aria-label="Send"
              onClick={() => void handleSubmit()}
            >
              <ArrowUpIcon size={16} weight="bold" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

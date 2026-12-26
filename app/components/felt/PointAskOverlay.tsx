import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { ArrowUpIcon, StopIcon, XIcon } from "@phosphor-icons/react";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";

import useChatStore from "@/app/store/chatStore";
import useMapStore from "@/app/store/mapStore";
import { usePromptQuota } from "@/app/hooks/usePromptQuota";
import { usePathname, useRouter } from "@/src/shared/lib/router";
import { firstMessageRedirectPath } from "@/app/utils/threadNavigation";
import type { ChatMessage } from "@/src/entities/chat";
import useFeltStore from "./feltStore";
import {
  POINT_ASK_PANEL_WIDTH,
  clampPointAskPanel,
  formatLatLng,
  withPointAskLocation,
} from "./point-ask";
import "./point-ask.css";

function visibleTurns(messages: ChatMessage[], since: number): ChatMessage[] {
  return messages.filter((message) => {
    if (
      message.type !== "user" &&
      message.type !== "assistant" &&
      message.type !== "error" &&
      message.type !== "stopped"
    ) {
      return false;
    }
    const t = Date.parse(message.timestamp);
    return Number.isFinite(t) ? t >= since - 250 : true;
  });
}

function PointAskThread({ since }: { since: number }) {
  const allMessages = useChatStore((s) => s.messages);
  const messages = useMemo(
    () => visibleTurns(allMessages, since),
    [allMessages, since]
  );
  const isLoading = useChatStore((s) => s.isLoading);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const last = messages.at(-1);
  const lastUser = [...messages].reverse().find((m) => m.type === "user");
  const showRetry = last?.type === "error" && !!lastUser && !isLoading;

  if (messages.length === 0 && !isLoading) return null;

  return (
    <div className="ax-point-ask-thread" data-testid="point-ask-thread">
      {messages.map((message) => {
        if (message.type === "user") {
          const locAt = message.message.lastIndexOf("\n\nLocation: ");
          const body =
            locAt >= 0 ? message.message.slice(0, locAt) : message.message;
          return (
            <div key={message.id} className="ax-point-ask-turn">
              <div className="ax-point-ask-user">{body}</div>
            </div>
          );
        }
        if (message.type === "error") {
          return (
            <div key={message.id} className="ax-point-ask-turn">
              <p className="ax-point-ask-error">{message.message}</p>
              {showRetry && last?.id === message.id ? (
                <button
                  type="button"
                  className="ax-point-ask-retry"
                  onClick={() => void sendMessage(lastUser.message)}
                >
                  Retry
                </button>
              ) : null}
            </div>
          );
        }
        if (message.type === "stopped") {
          return (
            <div key={message.id} className="ax-point-ask-turn">
              <p className="ax-point-ask-status">{message.message}</p>
            </div>
          );
        }
        return (
          <div key={message.id} className="ax-point-ask-turn">
            <div className="ax-point-ask-assistant ax-msg-md">
              {message.message ? (
                <Markdown remarkPlugins={[remarkBreaks]}>
                  {message.message}
                </Markdown>
              ) : null}
            </div>
          </div>
        );
      })}
      {isLoading ? <p className="ax-point-ask-status">Working…</p> : null}
    </div>
  );
}

function PointAskComposer({ lat, lng }: { lat: number; lng: number }) {
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { promptsExhausted } = usePromptQuota();
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isLoading = useChatStore((s) => s.isLoading);
  const cancelRequest = useChatStore((s) => s.cancelRequest);
  const abortController = useChatStore((s) => s.abortController);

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
    el.style.height = `${Math.min(el.scrollHeight, 88)}px`;
  }, [inputValue]);

  const handleSubmit = async () => {
    const message = inputValue.trim();
    if (!message || isLoading) return;
    setInputValue("");
    try {
      const result = await sendMessage(withPointAskLocation(message, lat, lng));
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

  return (
    <div
      className="ax-composer ax-point-ask-composer"
      data-testid="point-ask-composer"
    >
      <textarea
        ref={inputRef}
        className="ax-composer-input"
        aria-label="Ask about this location"
        placeholder="What has changed here since 2020?"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
      />
      <div className="ax-composer-bar">
        <span className="ax-point-ask-label">{formatLatLng(lat, lng)}</span>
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

function projectPin(
  mapRef: ReturnType<typeof useMapStore.getState>["mapRef"],
  lng: number,
  lat: number
): string {
  try {
    const p = mapRef?.getMap().project([lng, lat]);
    return p ? `${Math.round(p.x)},${Math.round(p.y)}` : "";
  } catch {
    return "";
  }
}

export function PointAskOverlay() {
  const pin = useFeltStore((s) => s.pointAskPin);
  const pointAskActive = useFeltStore((s) => s.pointAskActive);
  const deactivatePointAsk = useFeltStore((s) => s.deactivatePointAsk);
  const mapRef = useMapStore((s) => s.mapRef);
  const hostRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [hostSize, setHostSize] = useState({
    w: typeof window === "undefined" ? 1200 : window.innerWidth,
    h: typeof window === "undefined" ? 800 : window.innerHeight,
  });
  const [panelSize, setPanelSize] = useState({
    w: POINT_ASK_PANEL_WIDTH,
    h: 140,
  });

  const snapshotCache = useRef("");
  const subscribeMap = useCallback(
    (onStoreChange: () => void) => {
      const map = mapRef?.getMap();
      if (!map) return () => {};
      map.on("move", onStoreChange);
      map.on("resize", onStoreChange);
      return () => {
        map.off("move", onStoreChange);
        map.off("resize", onStoreChange);
      };
    },
    [mapRef]
  );
  const getPinSnapshot = useCallback(() => {
    const next = pin ? projectPin(mapRef, pin.lng, pin.lat) : "";
    if (next === snapshotCache.current) return snapshotCache.current;
    snapshotCache.current = next;
    return snapshotCache.current;
  }, [mapRef, pin]);
  const pinKey = useSyncExternalStore(subscribeMap, getPinSnapshot, () => "");
  const pinPx = useMemo(() => {
    if (!pinKey) return null;
    const [x, y] = pinKey.split(",").map(Number);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  }, [pinKey]);

  useEffect(() => {
    const host = hostRef.current;
    const panel = panelRef.current;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (entry.target === host) {
          setHostSize((prev) =>
            prev.w === width && prev.h === height
              ? prev
              : { w: width, h: height }
          );
        }
        if (entry.target === panel) {
          setPanelSize((prev) => {
            const w = width || POINT_ASK_PANEL_WIDTH;
            const h = height || 140;
            return prev.w === w && prev.h === h ? prev : { w, h };
          });
        }
      }
    });
    if (host) ro.observe(host);
    if (panel) ro.observe(panel);
    return () => ro.disconnect();
  }, [pin, pointAskActive]);

  useEffect(() => {
    if (!pointAskActive && !pin) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      deactivatePointAsk();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pointAskActive, pin, deactivatePointAsk]);

  if (!pointAskActive && !pin) return null;
  if (!pin || !pinPx) {
    return <div ref={hostRef} className="ax-point-ask-host" aria-hidden />;
  }

  const pos = clampPointAskPanel({
    pinX: pinPx.x,
    pinY: pinPx.y,
    panelW: panelSize.w,
    panelH: panelSize.h,
    viewportW: hostSize.w || window.innerWidth,
    viewportH: hostSize.h || window.innerHeight,
  });

  return (
    <div
      ref={hostRef}
      className="ax-point-ask-host"
      data-testid="point-ask-overlay"
    >
      <div
        className="ax-point-ask-pin"
        style={{ left: pinPx.x, top: pinPx.y }}
        aria-hidden
      />
      <div
        ref={panelRef}
        className="ax-point-ask-panel"
        role="dialog"
        aria-label="Ask about this location"
        style={{ left: pos.left, top: pos.top }}
      >
        <div className="ax-point-ask-head">
          <span className="ax-point-ask-label">
            {formatLatLng(pin.lat, pin.lng)}
          </span>
          <button
            type="button"
            className="ax-point-ask-close"
            aria-label="Dismiss Point & Ask"
            onClick={() => deactivatePointAsk()}
          >
            <XIcon size={14} />
          </button>
        </div>
        <PointAskThread since={pin.openedAt} />
        <div className="ax-point-ask-dock">
          <PointAskComposer lat={pin.lat} lng={pin.lng} />
        </div>
      </div>
    </div>
  );
}

export default PointAskOverlay;

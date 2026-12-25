import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowBendRightUpIcon,
  ChartLineIcon,
  MicrophoneIcon,
  StopIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import useChatStore from "@/app/store/chatStore";
import ContextButton, {
  ChatContextType,
  PanelToggleButton,
} from "@/src/shared/ui/ContextButton";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import ContextTag from "@/src/shared/ui/ContextTag";
import ContextMenu from "./ContextMenu";
import VoiceListeningPanel from "./voice/VoiceListeningPanel";
import VoiceErrorPanel from "./voice/VoiceErrorPanel";
import useMapStore from "../store/mapStore";
import { isAreaLayer } from "../store/layerManagerSlice";
import useSidebarStore from "../store/sidebarStore";
import useSpeechInput from "../hooks/useSpeechInput";
import { useDraftPrompt } from "../hooks/useDraftPrompt";
import usePrefersReducedMotion from "@/src/shared/lib/hooks/use-prefers-reduced-motion";
import { speechLangForLocale } from "../utils/speechLang";
import { useFeatureFlag } from "@/src/shared/lib/feature-flags";
import { useLocale, useTranslation } from "@/src/shared/lib/i18n";
import { useRouter, usePathname } from "@/src/shared/lib/router";
import {
  firstMessageRedirectPath,
  isAppRoute,
  isDashboardDetailRoute,
} from "../utils/threadNavigation";
import { Button } from "@/src/shared/ui/coss/button";
import { Dialog, DialogPopup } from "@/src/shared/ui/coss/dialog";
import { Textarea } from "@/src/shared/ui/coss/textarea";
import { useMediaQuery } from "@/src/shared/lib/hooks/use-media-query";
import { cn } from "@/src/shared/lib/cn";

export default function ChatInput({
  isChatDisabled,
  bordered,
  onAfterSend,
}: {
  isChatDisabled?: boolean;
  /** Render the input box as a standalone rounded card (conversation panel) */
  bordered?: boolean;
  /** Called immediately before sending, e.g. to expand a collapsed panel */
  onAfterSend?: () => void;
}) {
  const [inputValue, setInputValue] = useState("");
  useDraftPrompt(setInputValue);
  const [contextModalOpen, setContextModalOpen] = useState(false);
  const [selectedContextType, setSelectedContextType] =
    useState<ChatContextType | null>(null);

  const router = useRouter();
  const pathname = usePathname();

  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isMobile = !isDesktop;
  const [inputModalOpen, setInputModalOpen] = useState(false);
  const focusElRef = useRef<HTMLTextAreaElement>(null);

  const {
    sendMessage,
    isLoading,
    cancelRequest,
    abortController,
    messages,
    dateRange,
    clearDateRange,
    excludeLayerFromContext,
  } = useChatStore();
  const { layers } = useMapStore();
  const {
    dataCatalogOpen,
    toggleDataCatalog,
    areasPanelOpen,
    toggleAreasPanel,
    insightsPanelOpen,
    toggleInsightsPanel,
  } = useSidebarStore();

  const excludedLayerIds = useChatStore((s) => s.excludedContextLayerIds);
  const excludedSet = new Set(excludedLayerIds);

  const voiceInputEnabled = useFeatureFlag("voice");
  const { t } = useTranslation();
  const locale = useLocale();
  const prefersReducedMotion = usePrefersReducedMotion();
  const dictationBaseRef = useRef("");
  const speech = useSpeechInput({
    initialLang: speechLangForLocale(locale, navigator.languages ?? []),
    onStart: () => {
      dictationBaseRef.current = inputValue.trim()
        ? `${inputValue.trim()} `
        : "";
    },
    onCommit: (transcript) =>
      setInputValue(dictationBaseRef.current + transcript),
  });

  const datasetPillLayers = layers.filter(
    (l) =>
      typeof l.datasetId === "number" &&
      !l.parentLayerId &&
      !excludedSet.has(l.id)
  );
  const areaPillLayers = layers.filter(
    (l) => l.visible && isAreaLayer(l) && !excludedSet.has(l.id)
  );

  const openContextMenu = (type: ChatContextType) => {
    setSelectedContextType(type);
    setContextModalOpen(true);
  };

  const openLayerPicker = () => {
    if (isMobile) {
      openContextMenu("layer");
      return;
    }
    toggleDataCatalog();
  };

  const openAreaPicker = () => {
    if (isMobile) {
      openContextMenu("area");
      return;
    }
    toggleAreasPanel();
  };

  const openInsightsPanel = () => toggleInsightsPanel();

  const handleContextModalOpenChange = (e: { open: boolean }) => {
    setContextModalOpen(e.open);
    if (!e.open) setSelectedContextType(null);
  };

  const submitPrompt = async () => {
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue("");
    onAfterSend?.();

    if (isMobile) {
      setInputModalOpen(false);
    }

    const result = await sendMessage(message);
    if (result.isNew) {
      const redirect = firstMessageRedirectPath(
        pathname,
        result.id,
        window.location.search
      );
      if (redirect) router.replace(redirect);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      (e.key === "Enter" && !e.shiftKey && !e.metaKey) ||
      (e.key === "Enter" && e.metaKey)
    ) {
      e.preventDefault();
      submitPrompt();
    }
  };

  const disabled = isLoading || isChatDisabled;
  const canCancelRequest = abortController !== null;
  const hasNudge = messages.at(-1)?.type === "nudge";
  const hasConversation = messages.some(
    (m) => m.type === "user" || m.type === "assistant"
  );
  const message = t(
    isLoading
      ? "chat.input.sending"
      : hasNudge
        ? "chat.input.placeholder.nudge"
        : hasConversation
          ? "chat.input.placeholder.followUp"
          : "chat.input.placeholder.start"
  );

  const isButtonDisabled = disabled || !inputValue?.trim();
  const hasPills =
    datasetPillLayers.length > 0 || areaPillLayers.length > 0 || !!dateRange;

  const chatInputUI = (
    <div
      className={cn(
        "group relative m-0 flex flex-col p-4 transition-all duration-300 ease-in-out",
        bordered
          ? "rounded-sm border border-[#E0E2E5] bg-[#F4F5F6] focus-within:border-ring focus-within:outline-none"
          : "border-0 bg-gray-100"
      )}
      {...tourAnchor(TOUR_ANCHORS.chatInput)}
    >
      {hasPills && (
        <div className="mb-1 flex flex-wrap gap-1">
          {datasetPillLayers.map((l) => (
            <ContextTag
              key={l.id}
              contextType="layer"
              content={l.name}
              onClose={() => excludeLayerFromContext(l.id)}
              closeable
            />
          ))}
          {areaPillLayers.map((l) => (
            <ContextTag
              key={l.id}
              contextType="area"
              content={l.selectionName ?? l.name}
              onClose={() => excludeLayerFromContext(l.id)}
              closeable
            />
          ))}
          {dateRange && (
            <ContextTag
              contextType="date"
              content={`${format(dateRange.start, "yyyy-MM-dd")} — ${format(
                dateRange.end,
                "yyyy-MM-dd"
              )}`}
              onClose={clearDateRange}
              closeable
            />
          )}
        </div>
      )}
      {voiceInputEnabled && speech && speech.phase === "listening" ? (
        <VoiceListeningPanel
          seconds={speech.seconds}
          committed={speech.committed}
          interim={speech.interim}
          lang={speech.lang}
          onLangChange={speech.setLang}
          onStop={speech.stop}
          reducedMotion={prefersReducedMotion}
        />
      ) : voiceInputEnabled &&
        speech &&
        speech.phase === "error" &&
        speech.errorType ? (
        <VoiceErrorPanel
          errorType={speech.errorType}
          onRetry={speech.retry}
          onDismiss={speech.dismissError}
          reducedMotion={prefersReducedMotion}
        />
      ) : (
        <>
          <Textarea
            ref={focusElRef}
            aria-label={t("chat.input.label")}
            placeholder={message}
            className={cn(
              "max-h-[10lh] min-h-[20px] w-full resize-none border-none bg-transparent p-0 text-base shadow-none [field-sizing:content] focus-visible:ring-0 focus-visible:outline-none disabled:opacity-100 md:text-sm",
              disabled
                ? "placeholder:text-gray-400"
                : "placeholder:text-gray-600"
            )}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
          />
          <div className="flex w-full items-center justify-between">
            <div className="flex gap-2">
              {isAppRoute(pathname) && (
                <>
                  <ContextButton
                    contextType="layer"
                    {...tourAnchor(TOUR_ANCHORS.datasetsButton)}
                    onClick={openLayerPicker}
                    disabled={disabled}
                    active={dataCatalogOpen}
                  />
                  <ContextButton
                    contextType="area"
                    onClick={openAreaPicker}
                    disabled={disabled}
                    active={areasPanelOpen}
                  />
                </>
              )}
              {(isAppRoute(pathname) || isDashboardDetailRoute(pathname)) &&
                !isMobile && (
                  <PanelToggleButton
                    icon={<ChartLineIcon />}
                    label={t("chat.input.analyses")}
                    onClick={openInsightsPanel}
                    disabled={disabled}
                    active={insightsPanelOpen}
                  />
                )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              {voiceInputEnabled && speech && (
                <Button
                  className="size-7 rounded-full border-[#E0E2E5] bg-white p-0 text-gray-700"
                  variant="outline"
                  type="button"
                  size="icon-xs"
                  aria-label={t("chat.input.startVoice")}
                  title={t("chat.input.startVoice")}
                  onClick={speech.start}
                  disabled={disabled}
                >
                  <MicrophoneIcon />
                </Button>
              )}
              {canCancelRequest ? (
                <Button
                  className="size-7 rounded-full p-0"
                  type="button"
                  size="icon-xs"
                  aria-label={t("chat.input.cancel")}
                  onClick={cancelRequest}
                  title={t("chat.input.cancel")}
                >
                  <StopIcon weight="fill" />
                </Button>
              ) : (
                <Button
                  className="size-7 rounded-full p-0 disabled:opacity-35"
                  type="button"
                  size="icon-xs"
                  aria-label={t("chat.input.send")}
                  onClick={submitPrompt}
                  disabled={isButtonDisabled}
                >
                  <ArrowBendRightUpIcon weight="bold" />
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const contextMenu =
    selectedContextType && typeof document !== "undefined"
      ? createPortal(
          <ContextMenu
            contextType={selectedContextType}
            open={contextModalOpen}
            onOpenChange={handleContextModalOpenChange}
          />,
          document.body
        )
      : null;

  if (!isMobile) {
    return (
      <>
        {chatInputUI}
        {contextMenu}
      </>
    );
  }

  return (
    <>
      {/* Mobile Trigger Bar */}
      <div
        onClick={() => setInputModalOpen(true)}
        className="group relative m-0 flex max-h-28 cursor-pointer flex-col items-start justify-between overflow-y-auto rounded-lg border border-t border-gray-300 bg-gray-100 p-3 transition-all duration-300 ease-in-out focus-within:border-ring active:border-ring"
      >
        <p
          className={cn(
            "text-sm break-words",
            inputValue ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {inputValue || message}
        </p>
        <div className="flex w-full items-center justify-between">
          <div className="flex gap-2">
            <ContextButton
              contextType="layer"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                openLayerPicker();
              }}
              disabled={disabled}
              active={
                isMobile
                  ? contextModalOpen && selectedContextType === "layer"
                  : dataCatalogOpen
              }
            />
            <ContextButton
              contextType="area"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                openAreaPicker();
              }}
              disabled={disabled}
              active={
                isMobile
                  ? contextModalOpen && selectedContextType === "area"
                  : areasPanelOpen
              }
            />
          </div>
          {canCancelRequest ? (
            <Button
              className="ml-auto size-7 shrink-0 rounded-full p-0"
              title={t("chat.input.cancel")}
              aria-label={t("chat.input.cancel")}
              type="button"
              size="icon-xs"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                cancelRequest();
              }}
            >
              <StopIcon weight="fill" />
            </Button>
          ) : (
            <Button
              className="ml-auto size-7 shrink-0 rounded-full p-0 disabled:cursor-not-allowed disabled:opacity-35"
              title={t("chat.input.send")}
              aria-label={t("chat.input.send")}
              aria-hidden
              type="button"
              size="icon-xs"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                submitPrompt();
              }}
              disabled={isButtonDisabled}
            >
              <ArrowBendRightUpIcon weight="bold" />
            </Button>
          )}
        </div>
      </div>
      {contextMenu}
      {/* Input Modal appears on tap when on mobile device */}
      <Dialog open={inputModalOpen} onOpenChange={setInputModalOpen}>
        <DialogPopup
          initialFocus={focusElRef}
          showCloseButton={false}
          className="w-full max-w-[calc(100vw-1rem)] border-0 bg-transparent p-0 shadow-none"
        >
          {chatInputUI}
        </DialogPopup>
      </Dialog>
    </>
  );
}

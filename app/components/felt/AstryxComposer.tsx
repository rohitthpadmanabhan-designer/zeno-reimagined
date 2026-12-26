import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpIcon,
  CalendarBlankIcon,
  MicrophoneIcon,
  PlusIcon,
  PolygonIcon,
  SquaresFourIcon,
  StopIcon,
  XIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";

import useChatStore from "@/app/store/chatStore";
import useMapStore from "@/app/store/mapStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { isAreaLayer } from "@/app/store/layerManagerSlice";
import { DATASET_CARDS } from "@/app/constants/datasets";
import { useDraftPrompt } from "@/app/hooks/useDraftPrompt";
import { usePromptQuota } from "@/app/hooks/usePromptQuota";
import useSpeechInput from "@/app/hooks/useSpeechInput";
import { speechLangForLocale } from "@/app/utils/speechLang";
import { useFeatureFlag } from "@/src/shared/lib/feature-flags";
import { useLocale, useTranslation } from "@/src/shared/lib/i18n";
import { usePathname, useRouter } from "@/src/shared/lib/router";
import { firstMessageRedirectPath } from "@/app/utils/threadNavigation";
import useFeltStore from "./feltStore";

function datasetSwatch(datasetId?: number, layerName?: string): string {
  if (typeof datasetId !== "number") return "var(--gui-primary)";
  const card = DATASET_CARDS.find((d) => d.dataset_id === datasetId);
  const legend =
    card?.layers?.find((l) => l.name === layerName)?.legend ?? card?.legend;
  return legend?.items?.[0]?.color ?? legend?.color ?? "var(--gui-primary)";
}

function datasetImg(datasetId?: number): string | undefined {
  if (typeof datasetId !== "number") return undefined;
  return DATASET_CARDS.find((d) => d.dataset_id === datasetId)?.img;
}

/**
 * Agent composer: context chips, prompt, map tools, send.
 * Reuses live Zeno chatStore, mapStore, sidebarStore, auth, and streaming.
 */
export function AstryxComposer() {
  const [inputValue, setInputValue] = useState("");
  useDraftPrompt(setInputValue);

  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const { t } = useTranslation();
  const { promptsExhausted } = usePromptQuota();

  const {
    sendMessage,
    isLoading,
    cancelRequest,
    abortController,
    dateRange,
    clearDateRange,
    excludedContextLayerIds,
    excludeLayerFromContext,
  } = useChatStore();
  const layers = useMapStore((s) => s.layers);
  const {
    dataCatalogOpen,
    toggleDataCatalog,
    areasPanelOpen,
    toggleAreasPanel,
    insightsPanelOpen,
    toggleInsightsPanel,
  } = useSidebarStore();
  const openAssistant = useFeltStore((s) => s.openAssistant);

  const reduceMotion = useReducedMotion();
  const voiceInputEnabled = useFeatureFlag("voice");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dictationBaseRef = useRef("");

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [inputValue]);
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

  const excludedSet = new Set(excludedContextLayerIds);
  const datasetPills = layers.filter(
    (l) =>
      typeof l.datasetId === "number" &&
      !l.parentLayerId &&
      !excludedSet.has(l.id)
  );
  const areaPills = layers.filter(
    (l) => l.visible && isAreaLayer(l) && !excludedSet.has(l.id)
  );
  const hasContext =
    datasetPills.length > 0 || areaPills.length > 0 || !!dateRange;

  const canCancel = abortController !== null;
  const disabled = isLoading || promptsExhausted;
  const canSubmit = !disabled && !!inputValue.trim();

  const placeholder = isLoading
    ? t("chat.input.sending")
    : 'Ask about this map, or "@" for context…';

  const handleSubmit = async () => {
    const message = inputValue.trim();
    if (!message || isLoading) return;
    setInputValue("");
    openAssistant();
    try {
      const result = await sendMessage(message);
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
    if (
      (e.key === "Enter" && !e.shiftKey && !e.metaKey) ||
      (e.key === "Enter" && e.metaKey)
    ) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <div className="ax-composer" data-testid="astryx-composer">
      <AnimatePresence>
        {hasContext ? (
          <motion.div
            className="ax-composer-chips"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {datasetPills.map((l) => {
              const img = datasetImg(l.datasetId);
              return (
                <motion.span
                  key={l.id}
                  layout={!reduceMotion}
                  className="ax-composer-chip"
                  title={l.name}
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {img ? (
                    <img src={img} alt="" className="ax-composer-chip-media" />
                  ) : (
                    <span
                      className="ax-composer-chip-swatch"
                      style={{
                        backgroundColor: datasetSwatch(l.datasetId, l.name),
                      }}
                    />
                  )}
                  <span className="ax-composer-chip-label">{l.name}</span>
                  <button
                    type="button"
                    className="ax-composer-chip-remove"
                    aria-label={`Remove ${l.name}`}
                    onClick={() => excludeLayerFromContext(l.id)}
                  >
                    <XIcon size={10} weight="bold" />
                  </button>
                </motion.span>
              );
            })}
            {areaPills.map((l) => (
              <motion.span
                key={l.id}
                layout={!reduceMotion}
                className="ax-composer-chip"
                title={l.selectionName ?? l.name}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <PolygonIcon size={14} weight="bold" />
                <span className="ax-composer-chip-label">
                  {l.selectionName ?? l.name}
                </span>
                <button
                  type="button"
                  className="ax-composer-chip-remove"
                  aria-label={`Remove ${l.selectionName ?? l.name}`}
                  onClick={() => excludeLayerFromContext(l.id)}
                >
                  <XIcon size={10} weight="bold" />
                </button>
              </motion.span>
            ))}
            {dateRange ? (
              <motion.span
                key="date-range"
                layout={!reduceMotion}
                className="ax-composer-chip"
                title={`${format(dateRange.start, "yyyy-MM-dd")} – ${format(
                  dateRange.end,
                  "yyyy-MM-dd"
                )}`}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <CalendarBlankIcon size={14} weight="bold" />
                <span className="ax-composer-chip-label">
                  {format(dateRange.start, "dd MMM")} –{" "}
                  {format(dateRange.end, "dd MMM yyyy")}
                </span>
                <button
                  type="button"
                  className="ax-composer-chip-remove"
                  aria-label="Remove date range"
                  onClick={clearDateRange}
                >
                  <XIcon size={10} weight="bold" />
                </button>
              </motion.span>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <textarea
        ref={inputRef}
        className="ax-composer-input"
        aria-label={placeholder}
        placeholder={placeholder}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        rows={1}
      />

      <div className="ax-composer-bar">
        <div className="ax-composer-tools">
          <button
            type="button"
            className={
              dataCatalogOpen
                ? "ax-composer-tool is-active"
                : "ax-composer-tool"
            }
            aria-label="Add dataset"
            aria-pressed={dataCatalogOpen}
            onClick={toggleDataCatalog}
          >
            <PlusIcon size={16} />
          </button>
          <span className="ax-composer-divider" aria-hidden />
          <button
            type="button"
            className={
              areasPanelOpen ? "ax-composer-tool is-active" : "ax-composer-tool"
            }
            aria-label="Search areas"
            aria-pressed={areasPanelOpen}
            onClick={toggleAreasPanel}
          >
            <PolygonIcon size={16} />
          </button>
          <button
            type="button"
            className={
              insightsPanelOpen
                ? "ax-composer-tool is-active"
                : "ax-composer-tool"
            }
            aria-label="Analyses"
            aria-pressed={insightsPanelOpen}
            onClick={toggleInsightsPanel}
          >
            <SquaresFourIcon size={16} />
          </button>
        </div>

        <div className="ax-composer-actions">
          {voiceInputEnabled && speech ? (
            <button
              type="button"
              className="ax-composer-tool"
              aria-label={t("chat.input.startVoice")}
              onClick={speech.start}
              disabled={disabled}
            >
              <MicrophoneIcon size={16} />
            </button>
          ) : null}

          {canCancel ? (
            <button
              type="button"
              className="ax-composer-send is-stop"
              aria-label={t("chat.input.cancel")}
              onClick={cancelRequest}
            >
              <StopIcon size={12} weight="fill" />
            </button>
          ) : (
            <button
              type="button"
              className="ax-composer-send"
              disabled={!canSubmit}
              aria-label={t("chat.input.send")}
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

export default AstryxComposer;

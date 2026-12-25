import { useEffect, useState, type ReactNode } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { todayIso } from "@/src/shared/lib/iso-date";
import { i18n, messageText, useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import {
  CLOUD_OPTIONS,
  FIRST_SCENE_DATE,
  SORT_LABEL_KEYS,
  SORT_OPTIONS,
  WINDOW_OPTIONS,
  type SceneSort,
  type Sentinel2Request,
} from "../model/request";
import { SCENE_LIMITS } from "../model/scenes";
import { CAPTURE_STATUS_COPY } from "../model/status-copy";
import {
  EditCapturePopover,
  FIELD_LABEL_CLASS,
  PRESSED_OPTION_CLASS,
} from "./EditCapturePopover";
import { droppedByLimits, type SceneSearchResult } from "../api/find-scenes";

const PREVIEW_DEBOUNCE_MS = 400;

function previewText(result: SceneSearchResult): string {
  const sceneCount = result.scenes.length;
  switch (result.status) {
    case "no_scenes":
      return messageText(CAPTURE_STATUS_COPY.no_scenes.panel);
    case "too_large":
      return messageText(CAPTURE_STATUS_COPY.too_large.panel);
    case "error":
      return messageText(CAPTURE_STATUS_COPY.error.panel);
    case "ok":
      return droppedByLimits(result)
        ? i18n.t("legend.imagery.edit.preview.dropped", {
            found: result.found,
            shown: sceneCount,
          })
        : i18n.t("legend.imagery.edit.preview.inRange", { count: sceneCount });
  }
}

/** Mono label above a control, as on the legend chips. */
function FieldLabel({ children }: { children: ReactNode }) {
  return <p className={FIELD_LABEL_CLASS}>{children}</p>;
}

function Segmented<T extends string | number>(props: {
  label: string;
  options: readonly T[];
  // Any number: the agent can set values the menu does not list, and then
  // no option shows as selected.
  value: string | number;
  format: (value: T) => string;
  onChange: (value: T) => void;
}) {
  const { label, options, value, format, onChange } = props;
  return (
    <div
      className="inline-flex w-full -space-x-px [&>button:not(:first-child)]:rounded-l-none [&>button:not(:last-child)]:rounded-r-none"
      role="group"
    >
      {options.map((option) => (
        <Button
          key={option}
          size="xs"
          variant="outline"
          className={cn(
            "flex-1 font-mono text-[11px]",
            option === value && PRESSED_OPTION_CLASS
          )}
          aria-pressed={option === value}
          aria-label={`${label} ${format(option)}`}
          onClick={() => onChange(option)}
        >
          {format(option)}
        </Button>
      ))}
    </div>
  );
}

/**
 * The imagery legend's Edit popover: date, search window and cloud limit for
 * the live capture's area. While the user changes them, a debounced search
 * previews how many scenes the map would show. "Show imagery" adds a new
 * capture (the old one stays in the captures list); Cancel changes nothing.
 */
export function ImageryFilterPopover(props: {
  request: Sentinel2Request;
  onApply: (request: Sentinel2Request) => void;
  preview: (request: Sentinel2Request) => Promise<SceneSearchResult>;
  children: ReactNode;
}) {
  const { request, onApply, preview, children } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(request);
  // The last preview and the draft it was for: the line shows "Searching"
  // until a result for the current draft arrives.
  const [previewed, setPreviewed] = useState<{
    draft: Sentinel2Request;
    result: SceneSearchResult;
  } | null>(null);
  const result = previewed?.draft === draft ? previewed.result : null;

  useEffect(() => {
    if (!open || !draft.targetDate) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      preview(draft).then((next) => {
        if (!cancelled) setPreviewed({ draft, result: next });
      });
    }, PREVIEW_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, draft, preview]);

  const today = todayIso();
  const dateValid =
    draft.targetDate >= FIRST_SCENE_DATE && draft.targetDate <= today;
  const set = (patch: Partial<Sentinel2Request>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const changeOpen = (next: boolean) => {
    // Each opening starts from the live capture's values. Not an effect on
    // `request`: the legend rebuilds it on every layer change, which would
    // wipe the user's edits while the popover is open.
    if (next) setDraft(request);
    setOpen(next);
  };

  return (
    <EditCapturePopover
      open={open}
      onOpenChange={changeOpen}
      label={t("legend.imagery.edit.sentinel2")}
      trigger={children}
      applyDisabled={!dateValid}
      onApply={() => {
        onApply(draft);
        setOpen(false);
      }}
    >
      <div>
        <FieldLabel>{t("legend.imagery.edit.date")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            type="date"
            size="sm"
            className="h-6 flex-1 text-xs"
            aria-label={t("legend.imagery.edit.dateInput")}
            min={FIRST_SCENE_DATE}
            max={today}
            value={draft.targetDate}
            onChange={(e) => set({ targetDate: e.target.value })}
          />
          <Button
            size="xs"
            variant="outline"
            onClick={() => set({ targetDate: today })}
          >
            {t("legend.imagery.edit.latest")}
          </Button>
        </div>
        {!dateValid && (
          <p className="mt-1 text-[10px] text-destructive">
            {t("legend.imagery.edit.dateRange", { first: FIRST_SCENE_DATE })}
          </p>
        )}
      </div>
      <div>
        <FieldLabel>{t("legend.imagery.edit.windowOption")}</FieldLabel>
        <Segmented
          label={t("legend.imagery.edit.windowOption")}
          options={WINDOW_OPTIONS}
          value={draft.windowDays}
          format={(v) => t("legend.imagery.edit.windowDays", { days: v })}
          onChange={(windowDays) => set({ windowDays })}
        />
      </div>
      <div>
        <FieldLabel>{t("legend.imagery.edit.cloudOption")}</FieldLabel>
        <Segmented
          label={t("legend.imagery.edit.cloudOption")}
          options={CLOUD_OPTIONS}
          value={draft.maxCloudCover}
          format={(v) => `${v}%`}
          onChange={(maxCloudCover) => set({ maxCloudCover })}
        />
      </div>
      <div>
        <FieldLabel>{t("legend.imagery.edit.onTopOption")}</FieldLabel>
        <Segmented
          label={t("legend.imagery.edit.onTopOption")}
          options={SORT_OPTIONS}
          value={draft.sort}
          format={(v: SceneSort) => t(SORT_LABEL_KEYS[v])}
          onChange={(sort) => set({ sort })}
        />
      </div>
      <div
        className="flex min-h-[18px] items-center gap-1.5 text-xs text-muted-foreground"
        aria-live="polite"
      >
        {!result ? (
          <>
            <Spinner className="size-3" />
            <span>{messageText(CAPTURE_STATUS_COPY.searching.card)}</span>
          </>
        ) : (
          <>
            <MagnifyingGlassIcon />
            <span>{previewText(result)}</span>
          </>
        )}
      </div>
      <p className="-mt-2 text-[10px] text-muted-foreground">
        {t(
          draft.sort === "cloud"
            ? "legend.imagery.edit.limit.cloud"
            : "legend.imagery.edit.limit.date",
          { max: SCENE_LIMITS.maxScenes }
        )}
      </p>
    </EditCapturePopover>
  );
}

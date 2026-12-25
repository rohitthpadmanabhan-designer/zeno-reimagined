import { useState } from "react";
import { InfoIcon } from "@phosphor-icons/react";

import { Tooltip } from "@/src/shared/ui/tooltip";
import { usePromptQuota } from "../hooks/usePromptQuota";
import { useTranslation } from "@/src/shared/lib/i18n";

// Semantics/Error/500 in the design (GlobalHeader - Phase 6).
const METER_FILL = "#C11101";
const METER_TRACK = "#E0E2E5";

/**
 * Header warning that the user is close to today's prompt limit: "X / Y daily
 * prompts", an info icon explaining the limit and a red usage bar.
 * Self-guarding: renders nothing below 75% usage. Reads the auth store
 * reactively, so the count and bar follow each prompt without a reload.
 */
function PromptQuotaMeter() {
  const { t } = useTranslation();
  const { usedPrompts, totalPrompts, showPromptMeter } = usePromptQuota();
  // Controlled so a click (touch devices, keyboard users) opens the
  // explanation as well as hover; the default tooltip closes on click.
  const [infoOpen, setInfoOpen] = useState(false);

  if (!showPromptMeter) return null;

  const percent = Math.min(100, (usedPrompts / totalPrompts) * 100);

  return (
    <div
      className="flex w-[127px] shrink-0 flex-col gap-1"
      data-testid="prompt-quota-meter"
    >
      <div className="flex items-center justify-between gap-1">
        <span className="whitespace-nowrap text-xs leading-[1.5] text-[#656E7B]">
          {t("prompts.count", {
            used: usedPrompts,
            total: totalPrompts,
          })}
        </span>
        <Tooltip
          open={infoOpen}
          onOpenChange={(e) => setInfoOpen(e.open)}
          closeOnClick={false}
          content={t("prompts.explanation", {
            used: usedPrompts,
            total: totalPrompts,
          })}
          showArrow
        >
          <button
            type="button"
            aria-label={t("prompts.limit")}
            className="inline-flex cursor-help rounded-sm text-[#656E7B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--zeno-neutral-600)]"
            onClick={() => setInfoOpen(true)}
          >
            <InfoIcon size={12} />
          </button>
        </Tooltip>
      </div>
      <div
        role="progressbar"
        aria-label={t("prompts.used")}
        aria-valuemin={0}
        aria-valuemax={totalPrompts}
        aria-valuenow={Math.min(usedPrompts, totalPrompts)}
        className="h-1 overflow-hidden rounded-full"
        style={{ backgroundColor: METER_TRACK }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: METER_FILL }}
        />
      </div>
    </div>
  );
}

export default PromptQuotaMeter;

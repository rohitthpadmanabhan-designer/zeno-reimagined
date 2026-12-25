import { usePromptQuota } from "../hooks/usePromptQuota";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * "Available prompts" card: today's usage as "X / Y daily prompts" over a
 * usage bar. Shown where the chat has no prompt box (the chat panel's
 * history view). Reads the auth store reactively, so it follows each prompt.
 */
function AvailablePromptsCard() {
  const { t } = useTranslation();
  const { usedPrompts, totalPrompts } = usePromptQuota();
  const percent =
    totalPrompts > 0 ? Math.min(100, (usedPrompts / totalPrompts) * 100) : 0;

  return (
    <div
      className="rounded-sm border border-border p-4"
      data-testid="available-prompts-card"
    >
      <p className="text-sm font-medium text-foreground">
        {t("prompts.title")}
      </p>
      <p className="mb-2 text-xs text-muted-foreground">
        {t("prompts.count", { used: usedPrompts, total: totalPrompts })}
      </p>
      <div
        role="progressbar"
        aria-label={t("prompts.used")}
        aria-valuemin={0}
        aria-valuemax={totalPrompts}
        aria-valuenow={Math.min(usedPrompts, totalPrompts)}
        className="h-1 overflow-hidden rounded-full bg-[var(--zeno-neutral-200)]"
      >
        <div
          className="h-full rounded-full bg-[var(--zeno-secondary-400)]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default AvailablePromptsCard;

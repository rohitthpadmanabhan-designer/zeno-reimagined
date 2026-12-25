import { ArrowLeftIcon } from "@phosphor-icons/react";
import { Link } from "@/src/shared/lib/router";
import useChatStore from "@/app/store/chatStore";
import { useThreadsInfinite } from "@/app/hooks/useThreadsInfinite";
import { mapTabHref } from "@/app/utils/threadNavigation";
import { useTranslation } from "@/src/shared/lib/i18n";

/**
 * The settings pages' way back to the map (canvas option 12A): top-left,
 * naming the conversation it returns to. Like the header's Map tab, it lands
 * on the live thread's URL, which keeps the chat and layers, rather than on
 * /app, which resets them.
 */
export default function BackToMapLink() {
  const { t } = useTranslation();
  const currentThreadId = useChatStore((s) => s.currentThreadId);
  // With no conversation under way there's nothing to name, so no fetch.
  const { threads } = useThreadsInfinite({ enabled: currentThreadId !== null });
  const threadName = threads.find((t) => t.id === currentThreadId)?.name;

  return (
    <Link
      href={mapTabHref(currentThreadId)}
      className="flex flex-col items-stretch gap-0.5 rounded-md border border-[var(--zeno-neutral-300)] bg-background px-3 py-2.5 no-underline transition-[background,border-color] duration-150 ease-out hover:border-[var(--zeno-primary-200)] hover:bg-[var(--zeno-primary-25)] hover:no-underline"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <ArrowLeftIcon size={16} />
        {t("settings.backToMap")}
      </div>
      {threadName && (
        <p
          className="truncate pl-6 text-xs text-[var(--zeno-neutral-500)]"
          title={threadName}
        >
          {threadName}
        </p>
      )}
    </Link>
  );
}

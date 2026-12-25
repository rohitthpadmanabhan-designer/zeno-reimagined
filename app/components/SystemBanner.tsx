import { useEffect, useState } from "react";
import { ArrowSquareOutIcon, TreeIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  SYSTEM_BANNER_BODY,
  SYSTEM_BANNER_DISMISSED_EVENT,
  SYSTEM_BANNER_HEADING,
  SYSTEM_BANNER_LINK_LABEL,
  SYSTEM_BANNER_LINK_URL,
  SYSTEM_BANNER_PREVIEW_NOTE,
  SYSTEM_BANNER_STORAGE_KEY,
} from "@/src/shared/config/system-banner";

interface SystemBannerProps {
  /**
   * When true the banner shows a close button and remembers its dismissed
   * state in localStorage (used on the app page). When false (the default) it
   * is always visible and cannot be dismissed (used on the landing page).
   */
  dismissible?: boolean;
}

const lineTextClass = "text-xs leading-[1.5] text-[var(--zeno-neutral-900)]";

/**
 * Site-wide rebrand announcement banner, rendered from the Figma "System
 * message" component. Reused on the landing page (non-dismissible) and the app
 * page (dismissible, persisted to localStorage).
 */
export default function SystemBanner({
  dismissible = false,
}: SystemBannerProps) {
  const [visible, setVisible] = useState(!dismissible);

  useEffect(() => {
    if (!dismissible) return;
    setVisible(localStorage.getItem(SYSTEM_BANNER_STORAGE_KEY) !== "true");
  }, [dismissible]);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(SYSTEM_BANNER_STORAGE_KEY, "true");
    setVisible(false);
    // Let the preview disclaimer this banner supersedes know it can take over.
    window.dispatchEvent(new Event(SYSTEM_BANNER_DISMISSED_EVENT));
  };

  return (
    <aside
      aria-label="Announcement"
      className="w-full border border-[var(--zeno-lime-400)] bg-[var(--zeno-lime-100)] px-4 py-2 font-sans"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-1">
          <div className="shrink-0 p-[2px] leading-none text-[var(--zeno-lime-700)]">
            <TreeIcon weight="fill" size={16} />
          </div>
          <div className="min-w-0 flex-1 pr-2">
            <p className={`${lineTextClass} font-semibold`}>
              {SYSTEM_BANNER_HEADING}
            </p>
            <p className={`${lineTextClass} mt-[2px]`}>
              {SYSTEM_BANNER_BODY}{" "}
              <a
                href={SYSTEM_BANNER_LINK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 align-text-bottom whitespace-nowrap text-[var(--zeno-fg-link)] underline"
              >
                {SYSTEM_BANNER_LINK_LABEL}
                <ArrowSquareOutIcon className="size-[14px]" />
              </a>
            </p>
            {/* Divider separating the rebrand announcement from the Horizon
                preview disclaimer (Figma "System message" Line 94). */}
            <div className="mt-2 h-px w-full bg-[var(--zeno-lime-400)]" />
            <p className={`${lineTextClass} mt-2`}>
              {SYSTEM_BANNER_PREVIEW_NOTE}
            </p>
          </div>
        </div>
        {dismissible && (
          <Button
            variant="ghost"
            size="icon-xs"
            className="h-5 w-5 shrink-0 p-0"
            onClick={dismiss}
            aria-label="Dismiss announcement"
          >
            <XIcon size={12} />
          </Button>
        )}
      </div>
    </aside>
  );
}

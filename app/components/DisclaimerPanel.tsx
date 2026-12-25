import { useState, useEffect } from "react";
import { InfoIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { PREVIEW_LINKS } from "@/src/shared/config/preview-content";
import { useTranslation } from "@/src/shared/lib/i18n";
import PreviewSupportLinks from "./PreviewSupportLinks";
import {
  SYSTEM_BANNER_DISMISSED_EVENT,
  SYSTEM_BANNER_STORAGE_KEY,
} from "@/src/shared/config/system-banner";

const STORAGE_KEY = "gnw_disclaimer_dismissed_v2";

export default function DisclaimerPanel() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const ownDismissed = localStorage.getItem(STORAGE_KEY) === "true";
    // The rebrand SystemBanner takes precedence: keep this preview disclaimer
    // hidden until the banner has been dismissed so the two never stack. When
    // the banner is dismissed it emits an event and we re-evaluate, surfacing
    // the disclaimer if it wasn't already dismissed itself.
    const bannerDismissed =
      localStorage.getItem(SYSTEM_BANNER_STORAGE_KEY) === "true";
    setVisible(!ownDismissed && bannerDismissed);

    const handleBannerDismissed = () => {
      setVisible(localStorage.getItem(STORAGE_KEY) !== "true");
    };
    window.addEventListener(
      SYSTEM_BANNER_DISMISSED_EVENT,
      handleBannerDismissed
    );
    return () =>
      window.removeEventListener(
        SYSTEM_BANNER_DISMISSED_EVENT,
        handleBannerDismissed
      );
  }, []);

  // Notify the compact chat panel once we're actually rendered so it can
  // reserve the space below this banner and avoid overlapping it.
  useEffect(() => {
    if (visible) {
      window.dispatchEvent(new Event("gnw-disclaimer-shown"));
    }
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setVisible(false);
    window.dispatchEvent(new Event("gnw-disclaimer-dismissed"));
  };

  return (
    <div
      id="gnw-disclaimer-panel"
      className="relative rounded-sm border border-[var(--zeno-lime-400)] bg-[var(--zeno-lime-100)] px-2 pt-2 pb-3 font-sans text-xs"
    >
      <div className="flex items-start gap-2">
        <InfoIcon
          weight="fill"
          size={16}
          className="mt-0.5 shrink-0 text-[var(--zeno-lime-700)]"
        />
        <div className="flex-1 pr-5">
          <p className="mb-1">{t("preview.body")}</p>
          <p>
            <PreviewSupportLinks linkColor="fg.link" />
          </p>

          <div className="mt-4 flex flex-wrap gap-3 font-sans text-xs">
            {PREVIEW_LINKS.map((link) => (
              <a
                key={link.href}
                className="text-[var(--zeno-fg-link)] underline"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(link.labelKey)}
              </a>
            ))}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          className="absolute top-2 right-2 h-5 w-5 p-0"
          onClick={dismiss}
          aria-label={t("preview.dismiss")}
        >
          <XIcon size={12} />
        </Button>
      </div>
    </div>
  );
}

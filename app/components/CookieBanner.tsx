import { useEffect } from "react";
import { CookieIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import useCookieStore from "@/app/store/cookieStore";
import { URLS } from "@/src/shared/config/urls";

export default function CookieBanner() {
  const { consentStatus, hydrated, hydrate, acceptAll, rejectNonEssential } =
    useCookieStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Wait for the stored choice: prerendered pages and the first render must
  // not show the banner to visitors who already chose.
  if (!hydrated || consentStatus !== "pending") return null;

  return (
    <div className="fixed right-4 bottom-4 z-1200 w-[332px] rounded-lg border border-[var(--zeno-neutral-300)] bg-white p-4 shadow-[0_24px_40px_rgba(24,24,27,0.16)] print:hidden dark:border-[var(--zeno-neutral-700)] dark:bg-[var(--zeno-neutral-800)]">
      <div className="flex items-start gap-3">
        {/* Cookie icon */}
        <div className="flex shrink-0 items-center justify-center rounded-md bg-[var(--zeno-primary-100)] p-[6px] text-primary">
          <CookieIcon size={20} />
        </div>

        {/* Text + buttons share the same column — guarantees left-alignment */}
        <div className="flex flex-1 flex-col gap-3">
          <p className="text-xs font-normal leading-[19.5px] text-[var(--zeno-neutral-500)]">
            We use cookies for analytics and to improve your experience.{" "}
            <a
              href={URLS.privacyPolicy}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--zeno-fg-link)] underline"
            >
              Privacy Notice
            </a>
          </p>

          <div className="flex gap-2">
            <Button
              size="xs"
              variant="default"
              className="rounded-[4px] bg-[#0049A8] font-normal leading-[1.4] tracking-[0.0076em] text-white hover:bg-[#0049A8]/90"
              onClick={acceptAll}
            >
              Accept All
            </Button>
            <Button
              size="xs"
              variant="outline"
              className="rounded-[4px] font-normal leading-[1.4] tracking-[0.0076em]"
              onClick={rejectNonEssential}
            >
              Reject Non-Essential
            </Button>
          </div>
        </div>

        {/* Dismiss */}
        <button
          type="button"
          onClick={rejectNonEssential}
          aria-label="Dismiss cookie banner"
          className="flex shrink-0 cursor-pointer items-center border-none bg-transparent p-0 text-muted-foreground"
        >
          <XIcon size={14} />
        </button>
      </div>
    </div>
  );
}

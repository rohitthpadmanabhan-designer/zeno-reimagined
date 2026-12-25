import { useState, useEffect } from "react";
import { XIcon } from "@phosphor-icons/react";
import useCookieStore from "@/app/store/cookieStore";
import type { CookiePreferences } from "@/app/store/cookieStore";
import { URLS } from "@/src/shared/config/urls";
import { Button } from "@/src/shared/ui/coss/button";
import { Separator } from "@/src/shared/ui/coss/separator";
import {
  Sheet,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/src/shared/ui/coss/sheet";
import { Switch } from "@/src/shared/ui/coss/switch";

// ─── per-category config ─────────────────────────────────────────────────────
const COOKIE_CATEGORIES: {
  key: keyof CookiePreferences | null;
  label: string;
  description: string;
  locked?: boolean;
  disclosureHref: string;
}[] = [
  {
    key: null,
    label: "Essential",
    description:
      "Required to enable basic website functionality. You may not disable essential cookies.",
    locked: true,
    disclosureHref: URLS.privacyPolicy,
  },
  {
    key: "targetedAdvertising",
    label: "Targeted Advertising",
    description:
      "Used to deliver advertising that is more relevant to you and your interests. May also be used to limit the number of times you see an advertisement and measure the effectiveness of advertising campaigns. Advertising networks usually place them with the website operator's permission.",
    disclosureHref: URLS.privacyPolicy,
  },
  {
    key: "personalization",
    label: "Personalization",
    description:
      "Allow the website to remember choices you make (such as your username, language, or the region you are in) and provide enhanced, more personal features. For example, a website may provide you with local weather reports or traffic news by storing data about your general location.",
    disclosureHref: URLS.privacyPolicy,
  },
  {
    key: "analytics",
    label: "Analytics",
    description:
      "Help the website operator understand how its website performs, how visitors interact with the site, and whether there may be technical issues.",
    disclosureHref: URLS.privacyPolicy,
  },
];

export default function CookiePreferencesDrawer() {
  const {
    preferencesOpen,
    analytics,
    targetedAdvertising,
    personalization,
    closePreferences,
    savePreferences,
  } = useCookieStore();

  const [local, setLocal] = useState<CookiePreferences>({
    analytics,
    targetedAdvertising,
    personalization,
  });

  // Sync local state whenever drawer opens or stored preferences change.
  useEffect(() => {
    setLocal({ analytics, targetedAdvertising, personalization });
  }, [analytics, targetedAdvertising, personalization, preferencesOpen]);

  function toggle(key: keyof CookiePreferences, checked: boolean) {
    setLocal((prev) => ({ ...prev, [key]: checked }));
  }

  return (
    <Sheet
      open={preferencesOpen}
      onOpenChange={(open) => !open && closePreferences()}
    >
      <SheetPopup
        side="right"
        showCloseButton={false}
        className="w-[284px] max-w-[284px] sm:max-w-[284px]"
      >
        {/* ── Header ──────────────────────────────────────────────── */}
        <SheetHeader className="flex flex-row items-center justify-between px-6 pt-6 pb-4">
          <SheetTitle className="m-0 text-base font-semibold">
            Storage Preferences
          </SheetTitle>
          <button
            type="button"
            aria-label="Close storage preferences"
            className="flex cursor-pointer items-center justify-center rounded-sm border-none bg-transparent p-1 text-muted-foreground hover:text-foreground"
            onClick={closePreferences}
          >
            <XIcon size={18} />
          </button>
        </SheetHeader>

        {/* ── Body ────────────────────────────────────────────────── */}
        <SheetPanel className="px-6 py-0">
          {/* Intro paragraph */}
          <p className="mb-2 text-xs leading-[1.5] font-normal tracking-normal text-[#3A4048]">
            When you visit websites, they may store or retrieve data about you
            using cookies and similar technologies (&ldquo;cookies&rdquo;).
            Cookies may be necessary for the basic functionality of the website
            as well as other purposes. You have the option of disabling certain
            types of cookies, though doing so may impact your experience on the
            website.
          </p>

          {/* Standalone Privacy Policy link */}
          <a
            href={URLS.privacyPolicy}
            target="_blank"
            rel="noopener noreferrer"
            className="mb-4 block text-[12px] leading-4 font-normal tracking-normal text-[#21509A] underline"
          >
            Privacy Policy
          </a>

          <Separator className="mb-4" />

          {/* Cookie category rows */}
          <div className="flex flex-col gap-5">
            {COOKIE_CATEGORIES.map(
              ({ key, label, description, locked, disclosureHref }) => (
                <div key={label}>
                  <div className="mb-1 flex items-start justify-between gap-4">
                    <span className="text-sm leading-[1.4] font-semibold tracking-normal text-[#131619]">
                      {label}
                    </span>

                    {locked ? (
                      /* Essential — always on, visually disabled */
                      <Switch checked={true} disabled className="shrink-0" />
                    ) : (
                      /* Toggleable switch */
                      <Switch
                        checked={key ? local[key] : false}
                        onCheckedChange={(checked) =>
                          key && toggle(key, checked)
                        }
                        className="shrink-0"
                      />
                    )}
                  </div>

                  <p className="mb-1 text-xs leading-[1.5] font-normal tracking-normal text-[#3A4048]">
                    {description}
                  </p>

                  <a
                    href={disclosureHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-xs leading-[1.5] font-semibold tracking-normal text-[#21509A]"
                  >
                    View Disclosures
                  </a>
                </div>
              )
            )}
          </div>
        </SheetPanel>

        {/* ── Footer ──────────────────────────────────────────────── */}
        <SheetFooter className="px-6 pt-6 pb-6">
          <Button
            className="w-full rounded-[4px] bg-[#0049A8] font-normal text-white hover:bg-[#003a88]"
            onClick={() => savePreferences(local)}
          >
            Save
          </Button>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  );
}

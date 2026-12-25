import { CaretDownIcon, GlobeIcon } from "@phosphor-icons/react";
import { Tooltip } from "@/src/shared/ui/tooltip";
import useAuthStore from "@/app/store/authStore";
import {
  htmlLang,
  isLocale,
  LOCALES,
  matchLocale,
  useLocale,
  useTranslation,
  type Locale,
} from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { cn } from "@/src/shared/lib/cn";
import { changeLocale } from "./change-locale";

const LANGUAGES: Record<Locale, { native: string; english: string }> = {
  id: { native: "Bahasa Indonesia", english: "Indonesian" },
  en: { native: "English", english: "English" },
  es: { native: "Español", english: "Spanish" },
  fr: { native: "Français", english: "French" },
  pt: { native: "Português", english: "Portuguese" },
  zh: { native: "中文（简体）", english: "Chinese (Simplified)" },
};

/** Alphabetical by native name, as in the design. */
const MENU_ORDER = [...LOCALES].sort((a, b) =>
  LANGUAGES[a].native.localeCompare(LANGUAGES[b].native, "en")
);

const SECONDARY_TEXT = "#565E7B";
const SELECTED_ROW = "#F0F4FF";
const MENU_BORDER = "#E0E2E5";

/**
 * The global header's display-language selector: a globe button showing the
 * active language code, opening a menu of the supported languages.
 */
export function LocaleSwitcher() {
  const locale = useLocale();
  const preferred = useAuthStore((s) => matchLocale(s.preferredLanguageCode));
  const { t } = useTranslation();
  const current = t("header.language.current", {
    language: LANGUAGES[locale].native,
  });

  return (
    <Menu>
      <Tooltip content={current} showArrow>
        <MenuTrigger
          render={
            <Button
              variant="ghost"
              className="h-8 min-w-8 gap-1 rounded-[4px] bg-[#F4F5F6] px-2 font-medium text-[#565E7B] hover:bg-[#E0E2E5]"
              aria-label={current}
            />
          }
        >
          <GlobeIcon size={16} />
          <span className="text-xs leading-4">{locale.toUpperCase()}</span>
          <CaretDownIcon size={12} weight="fill" />
        </MenuTrigger>
      </Tooltip>
      <MenuPopup
        side="bottom"
        align="end"
        className="z-[1500] w-[260px] overflow-hidden rounded-lg border border-[#E0E2E5] bg-white p-0 pt-1.5 shadow-[0_8px_24px_0_rgba(18,23,26,0.12)]"
      >
        <MenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (isLocale(value) && value !== locale) changeLocale(value);
          }}
          aria-label={t("header.language.menu")}
        >
          {MENU_ORDER.map((code) => {
            const { native, english } = LANGUAGES[code];
            const selected = code === locale;
            return (
              <MenuRadioItem
                key={code}
                value={code}
                lang={htmlLang(code)}
                className={cn(
                  "flex h-[50px] cursor-pointer items-center gap-[10px] rounded-none px-[14px] py-2",
                  selected
                    ? "bg-[#F0F4FF] data-highlighted:bg-[var(--zeno-primary-50)]"
                    : "data-highlighted:bg-[var(--zeno-neutral-200)]"
                )}
                style={selected ? { backgroundColor: SELECTED_ROW } : undefined}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={cn(
                        "text-sm leading-[18px]",
                        selected
                          ? "font-medium text-[var(--zeno-fg-link)]"
                          : "font-normal text-[var(--zeno-neutral-900)]"
                      )}
                    >
                      {native}
                    </p>
                    {code === preferred && (
                      <span
                        className="rounded-sm border bg-white px-1.5 py-px text-[10px] leading-[13px] font-medium"
                        style={{
                          borderColor: MENU_BORDER,
                          color: SECONDARY_TEXT,
                        }}
                      >
                        {t("header.language.preferred")}
                      </span>
                    )}
                  </div>
                  {english !== native && (
                    <div
                      className="text-xs leading-4"
                      style={{ color: SECONDARY_TEXT }}
                      lang="en"
                    >
                      {english}
                    </div>
                  )}
                </div>
              </MenuRadioItem>
            );
          })}
        </MenuRadioGroup>
        <div
          className="border-t bg-[var(--zeno-neutral-200)] px-[14px] py-[11px]"
          style={{ borderColor: MENU_BORDER }}
        >
          <p className="text-xs leading-4" style={{ color: SECONDARY_TEXT }}>
            {t("header.language.scopeNote")}
          </p>
        </div>
      </MenuPopup>
    </Menu>
  );
}

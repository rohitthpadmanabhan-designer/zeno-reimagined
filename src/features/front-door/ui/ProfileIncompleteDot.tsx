"use client";

import { useTranslation } from "@/src/shared/lib/i18n";

/** The small "profile not complete" marker on the account button and menu. */
export function ProfileIncompleteDot() {
  const { t } = useTranslation();
  return (
    <span
      role="img"
      aria-label={t("header.account.incomplete")}
      className="h-2 w-2 shrink-0 rounded-full bg-[var(--zeno-notification)]"
    />
  );
}

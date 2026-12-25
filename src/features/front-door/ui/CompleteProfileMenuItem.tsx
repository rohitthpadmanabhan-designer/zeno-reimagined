"use client";

import { GearSixIcon } from "@phosphor-icons/react";
import { MenuItem } from "@/src/shared/ui/coss/menu";
import { Link } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import { ProfileIncompleteDot } from "./ProfileIncompleteDot";

export type CompleteProfileMenuItemProps =
  /** Where the profile is completed (the app: the /dashboard settings page). */
  | { href: string; onSelect?: never }
  /** What selecting it does (the offline preview: open the card). */
  | { onSelect: () => void; href?: never };

function Content() {
  const { t } = useTranslation();
  return (
    <>
      <GearSixIcon />
      <span className="flex-1">{t("header.account.completeProfile")}</span>
      <ProfileIncompleteDot />
    </>
  );
}

/**
 * The quiet, permanent reminder: in the account menu it stands in for User
 * Profile (same cog, same page) until the profile is complete, after the
 * in-chat asks have stopped.
 */
export function CompleteProfileMenuItem(props: CompleteProfileMenuItemProps) {
  if (props.href !== undefined) {
    return (
      <MenuItem render={<Link href={props.href} />} className="cursor-pointer">
        <Content />
      </MenuItem>
    );
  }
  return (
    <MenuItem className="cursor-pointer" onClick={props.onSelect}>
      <Content />
    </MenuItem>
  );
}

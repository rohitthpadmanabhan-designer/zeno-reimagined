import {
  BellIcon,
  ChartLineIcon,
  GearSixIcon,
  ListIcon,
  MapTrifoldIcon,
  ShootingStarIcon,
  SignOutIcon,
  UserIcon,
  InfoIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { cn } from "@/src/shared/lib/cn";
import { useState, useEffect, useRef } from "react";
import PreviewInfoPanel from "./PreviewInfoPanel";
import PromptQuotaMeter from "./PromptQuotaMeter";
import WhatsNewModal from "./WhatsNewModal";
import MenuSideBar from "./MenuSideBar";

import useAuthStore from "../store/authStore";
import useChatStore from "../store/chatStore";
import useSidebarStore from "../store/sidebarStore";
import { Link, usePathname } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import { useLogout } from "@/app/hooks/useLogout";
import { openWhatsNew, useWhatsNewUnread } from "@/app/hooks/useWhatsNew";
import { mapTabHref } from "@/app/utils/threadNavigation";
import {
  ProfileReminderDot,
  ProfileReminderMenuItem,
} from "@/src/features/front-door";
import { LocaleSwitcher } from "@/src/features/locale-switcher";

const DISCLAIMER_STORAGE_KEY = "gnw_disclaimer_dismissed_v2";

/**
 * The app's slim header (Figma "Header states, Phase 5"): menu button, logo
 * with the PREVIEW badge and the Map / Dashboards tabs on the left; state
 * items (quota meter, What's new), the language selector and the avatar on
 * the right.
 *
 * `holdWhatsNew` is passed to What's new as `holdAutoOpen`: the page can hold
 * back the panel opening by itself.
 */
function PageHeader({ holdWhatsNew }: { holdWhatsNew?: () => boolean }) {
  const { t } = useTranslation();
  const isPrototype = import.meta.env.NEXT_PUBLIC_PROTOTYPE_MODE === "true";
  const { userEmail, isAuthenticated } = useAuthStore();
  const setMenuOpen = useSidebarStore((s) => s.setMenuOpen);
  const { currentThreadId } = useChatStore();
  const { logout } = useLogout();
  const whatsNewUnread = useWhatsNewUnread();
  const pathname = usePathname() ?? "";
  const onMap = pathname.startsWith("/app");
  const onDashboards = pathname.startsWith("/dashboards");

  const focusRingClass = isPrototype
    ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f2937] focus-visible:rounded-sm"
    : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--zeno-neutral-600)] focus-visible:rounded-sm";

  const [disclaimerDismissed, setDisclaimerDismissed] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dismissed = localStorage.getItem(DISCLAIMER_STORAGE_KEY) === "true";
    setDisclaimerDismissed(dismissed);

    const handleDismiss = () => setDisclaimerDismissed(true);
    window.addEventListener("gnw-disclaimer-dismissed", handleDismiss);
    return () =>
      window.removeEventListener("gnw-disclaimer-dismissed", handleDismiss);
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (badgeRef.current && !badgeRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [panelOpen]);

  const tabs = [
    {
      href: mapTabHref(currentThreadId),
      label: t("nav.map"),
      icon: MapTrifoldIcon,
      active: onMap,
    },
    {
      href: "/dashboards",
      label: t("nav.dashboards"),
      icon: ChartLineIcon,
      active: onDashboards,
    },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-1300 flex h-10 items-center justify-between gap-4 px-4",
        isPrototype
          ? "bg-[#d1d5db] text-[#1f2937]"
          : "border-t-4 border-t-[#E3F37F] bg-white text-[#131E47]"
      )}
    >
      {/* Mounted with the header so What's new and the menu open on every
          surface that shows the header (map and dashboards alike). */}
      <WhatsNewModal holdAutoOpen={holdWhatsNew} />
      <MenuSideBar />
      <div className="flex min-w-0 items-center gap-10 self-stretch">
        <div className="flex items-center gap-3">
          <Tooltip content={t("nav.menu")} showArrow>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "hidden h-8 w-8 min-w-8 rounded-[4px] border-none bg-[#F4F5F6] text-[#565E7B] hover:bg-[#E0E2E5] md:inline-flex",
                focusRingClass
              )}
              onClick={() => setMenuOpen(true)}
              aria-label={t("header.menu.open")}
            >
              <ListIcon size={16} />
            </Button>
          </Tooltip>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className={cn(
                "no-underline transition-opacity duration-200 ease-out hover:opacity-80",
                focusRingClass
              )}
            >
              <h1
                className={cn(
                  "m-0 text-sm font-semibold",
                  isPrototype ? "text-[#1f2937]" : "text-[#131E47]"
                )}
              >
                Global Nature Watch{" "}
                <span
                  className={cn(
                    "font-normal",
                    isPrototype
                      ? "text-[#1f2937]"
                      : "text-[var(--zeno-neutral-600)]"
                  )}
                >
                  Horizon
                </span>
              </h1>
            </Link>
            {isPrototype ? (
              <Badge
                size="sm"
                className="bg-[#1f2937] tracking-wider text-[#f3f4f6]"
              >
                {t("header.badge.prototype")}
              </Badge>
            ) : (
              <div className="relative" ref={badgeRef}>
                {disclaimerDismissed ? (
                  <button
                    type="button"
                    className="flex h-5 cursor-pointer items-center gap-1 rounded-[4px] border-none bg-[#E0E2E5] px-1 py-0.5"
                    onClick={() => setPanelOpen(!panelOpen)}
                    aria-label={t("preview.open")}
                  >
                    <span className="shrink-0 font-sans text-[10px] font-medium leading-4 text-[#3A4048]">
                      {t("header.badge.preview")}
                    </span>
                    <InfoIcon size={13} color="#3A4048" weight="fill" />
                  </button>
                ) : (
                  <span className="flex h-5 cursor-default items-center gap-1 rounded-[4px] bg-[#E0E2E5] px-1 py-0.5">
                    <span className="shrink-0 font-sans text-[10px] font-medium leading-4 text-[#3A4048]">
                      {t("header.badge.preview")}
                    </span>
                  </span>
                )}
                {panelOpen && (
                  <PreviewInfoPanel onClose={() => setPanelOpen(false)} />
                )}
              </div>
            )}
          </div>
        </div>
        <nav
          aria-label={t("header.nav.label")}
          className="hidden gap-1 self-stretch md:flex"
        >
          {tabs.map(({ href, label, icon: TabIcon, active }) => (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-full items-center gap-2 border-b-2 px-3 text-sm font-medium leading-[1.4] tracking-[0.0076em] no-underline transition-[background,color] duration-150 ease-out hover:no-underline",
                active
                  ? "border-[#0049AA] bg-[#F0F4FF] text-[#0049AA] hover:bg-[#F0F4FF] hover:text-[#0049AA]"
                  : "border-transparent bg-transparent text-[#565E7B] hover:bg-[#F4F5F6] hover:text-[#3A4048]",
                focusRingClass
              )}
            >
              <TabIcon size={16} />
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="hidden items-center gap-4 md:flex">
        {/* State items (quota meter, What's new) and the language selector
            sit left of the avatar. */}
        <PromptQuotaMeter />
        {whatsNewUnread && (
          <Tooltip content={t("nav.whatsNew")} showArrow>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "relative h-8 w-8 min-w-8 overflow-visible rounded-[4px] border-none bg-[#F4F5F6] text-[#565E7B] hover:bg-[#E0E2E5]",
                focusRingClass
              )}
              onClick={openWhatsNew}
              aria-label={t("header.whatsNew.unread")}
            >
              <ShootingStarIcon size={16} />
              <span
                data-testid="whats-new-header-dot"
                className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-[var(--zeno-notification)]"
              />
            </Button>
          </Tooltip>
        )}
        <LocaleSwitcher />
        {isAuthenticated ? (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "relative h-8 w-8 min-w-8 rounded-full border-none bg-[#F4F5F6] text-[#394048] hover:bg-[#E0E2E5] before:rounded-full",
                    focusRingClass
                  )}
                  // No email in the label: GTM click triggers read aria-label,
                  // and personal data must not reach GA4. The menu shows it.
                  aria-label={t("header.account.menu")}
                />
              }
            >
              <UserIcon size={16} />
              {/* Front door: renders only while the profile is incomplete. */}
              <span className="absolute top-0 right-0 flex">
                <ProfileReminderDot />
              </span>
            </MenuTrigger>
            <MenuPopup
              side="bottom"
              align="end"
              className="z-1400 min-w-[220px] [&_a]:cursor-pointer"
            >
              <div className="min-w-0 px-[14px] py-2">
                <p className="text-xs text-[var(--zeno-neutral-600)]">
                  {t("header.account.signedIn")}
                </p>
                <p className="truncate text-sm text-[var(--zeno-neutral-900)]">
                  {userEmail}
                </p>
              </div>
              <MenuSeparator />
              <MenuItem
                render={<Link href="/subscriptions" />}
                className="cursor-pointer"
              >
                <BellIcon />
                {t("nav.subscriptions")}
              </MenuItem>
              <ProfileReminderMenuItem
                fallback={
                  <MenuItem
                    render={<Link href="/dashboard" />}
                    className="cursor-pointer"
                  >
                    <GearSixIcon />
                    {t("nav.settings")}
                  </MenuItem>
                }
              />
              <MenuSeparator />
              <MenuItem
                variant="destructive"
                className="cursor-pointer"
                onClick={logout}
                title={t("account.logOut")}
              >
                <SignOutIcon />
                {t("account.logOut")}
              </MenuItem>
            </MenuPopup>
          </Menu>
        ) : (
          <Link
            href="/app"
            className={cn(
              "flex items-center gap-2 text-xs font-medium no-underline transition-opacity duration-200 ease-out hover:opacity-80",
              isPrototype ? "text-[#1f2937]" : "text-[#656E7B]",
              focusRingClass
            )}
          >
            <UserIcon size={16} />
            {t("header.account.login")}
          </Link>
        )}
      </div>
    </header>
  );
}

export default PageHeader;

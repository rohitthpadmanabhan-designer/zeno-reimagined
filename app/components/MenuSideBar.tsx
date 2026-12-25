import {
  BellIcon,
  ChartLineIcon,
  CompassIcon,
  GearSixIcon,
  LifebuoyIcon,
  ListIcon,
  MapTrifoldIcon,
  PolygonIcon,
  ShootingStarIcon,
  SignOutIcon,
  UserIcon,
  type Icon,
} from "@phosphor-icons/react";

import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import { Sheet, SheetPopup } from "@/src/shared/ui/coss/sheet";
import { Tooltip } from "@/src/shared/ui/tooltip";
import { cn } from "@/src/shared/lib/cn";
import AvailablePromptsCard from "./AvailablePromptsCard";
import { WHATS_NEW_FEATURES } from "./whatsNewFeatures";
import { Link, usePathname, useRouter } from "@/src/shared/lib/router";
import { PREVIEW_HELP_CENTER_URL } from "@/src/shared/config/preview-content";
import { useLogout } from "@/app/hooks/useLogout";
import { openWhatsNew, useWhatsNewUnread } from "@/app/hooks/useWhatsNew";
import useAuthStore from "@/app/store/authStore";
import useChatStore from "@/app/store/chatStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { isAppRoute, mapTabHref } from "@/app/utils/threadNavigation";
import { useLocale, useTranslation } from "@/src/shared/lib/i18n";
import {
  TAKE_THE_TOUR_LABEL,
  isTourLocale,
  startTourHref,
} from "@/src/features/onboarding";

type MenuItemProps = {
  label: string;
  icon: Icon;
  active?: boolean;
  badge?: string;
} & (
  | { href: string; external?: boolean; onClick?: () => void }
  | { onClick: () => void; href?: never; external?: never }
);

function MenuItem({
  label,
  icon: ItemIcon,
  active,
  badge,
  href,
  external,
  onClick,
}: MenuItemProps) {
  const content = (
    <>
      <ItemIcon size={16} />
      <span className="flex-1">{label}</span>
      {badge && (
        <Badge size="sm" variant="info" className="font-mono font-normal">
          {badge}
        </Badge>
      )}
    </>
  );

  const itemClass = cn(
    "flex h-10 w-full cursor-pointer items-center gap-3 border-l-2 px-3 text-left text-sm font-medium no-underline hover:no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--zeno-neutral-600)]",
    active
      ? "border-[#0049AA] bg-[#F0F4FF] text-[#0049AA] hover:bg-[#F0F4FF]"
      : "border-transparent bg-transparent text-[#3A4048] hover:bg-[#F4F5F6]"
  );

  if (href) {
    return (
      <Link
        href={href}
        className={itemClass}
        aria-current={active ? "page" : undefined}
        onClick={() => {
          useSidebarStore.getState().setMenuOpen(false);
          onClick?.();
        }}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClass}
      aria-current={active ? "page" : undefined}
      onClick={() => {
        useSidebarStore.getState().setMenuOpen(false);
        onClick?.();
      }}
    >
      {content}
    </button>
  );
}

/**
 * The menu side bar the header's menu button opens: every destination and
 * account tool that isn't a main tab. Map, Dashboards and My areas at the
 * top; Help, What's new and User settings at the bottom; then the prompt
 * allowance and the signed-in email with sign out. Picking an item closes it,
 * as do a click outside and Esc.
 */
export default function MenuSideBar() {
  const { t } = useTranslation();
  const menuOpen = useSidebarStore((s) => s.menuOpen);
  const setMenuOpen = useSidebarStore((s) => s.setMenuOpen);
  const areasPanelOpen = useSidebarStore((s) => s.areasPanelOpen);
  const areasPanelFilter = useSidebarStore((s) => s.areasPanelFilter);
  const { currentThreadId } = useChatStore();
  const { userEmail } = useAuthStore();
  const { logout, isLoggingOut } = useLogout();
  const whatsNewUnread = useWhatsNewUnread();
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const tourAvailable = isTourLocale(useLocale());

  const onMap = isAppRoute(pathname);
  const myAreasActive = onMap && areasPanelOpen && areasPanelFilter === "mine";
  const updateCount = WHATS_NEW_FEATURES.length;

  // "My areas" is a tab of the map's Areas panel, not a page: open the panel
  // on it, moving to the map first when the menu is used elsewhere.
  const openMyAreas = () => {
    useSidebarStore.getState().openAreasPanel("mine");
    if (!onMap) router.push(mapTabHref(currentThreadId));
  };

  return (
    <Sheet open={menuOpen} onOpenChange={(open) => setMenuOpen(open)}>
      <SheetPopup
        side="left"
        showCloseButton={false}
        className="w-[330px] max-w-[330px] border-t-4 border-t-[#E3F37F] p-0"
        aria-label={t("nav.menu")}
      >
        <div className="flex h-10 shrink-0 items-center gap-3 px-4">
          <Tooltip content={t("sidebar.close")} showArrow>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 min-w-8 rounded-[4px] border-none bg-[#F4F5F6] text-[#565E7B] hover:bg-[#E0E2E5]"
              aria-label={t("sidebar.close")}
              onClick={() => setMenuOpen(false)}
            >
              <ListIcon size={16} />
            </Button>
          </Tooltip>
          <span className="text-sm font-bold text-[#131E47]">
            Global Nature Watch{" "}
            <span className="font-normal text-[var(--zeno-neutral-600)]">
              Horizon
            </span>
          </span>
        </div>
        <nav
          aria-label={t("sidebar.destinations")}
          className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4"
        >
          <div className="flex flex-col gap-1">
            <MenuItem
              label={t("nav.map")}
              icon={MapTrifoldIcon}
              href={mapTabHref(currentThreadId)}
              // On My areas the link points at the current page, so leave
              // the tab by closing the Areas panel.
              onClick={
                myAreasActive
                  ? () => useSidebarStore.getState().setAreasPanelOpen(false)
                  : undefined
              }
              active={onMap && !myAreasActive}
            />
            <MenuItem
              label={t("nav.dashboards")}
              icon={ChartLineIcon}
              href="/dashboards"
              active={pathname.startsWith("/dashboards")}
            />
            <MenuItem
              label={t("sidebar.myAreas")}
              icon={PolygonIcon}
              onClick={openMyAreas}
              active={myAreasActive}
            />
          </div>
          <div className="mt-auto flex flex-col gap-1">
            <MenuItem
              label={t("nav.help")}
              icon={LifebuoyIcon}
              href={PREVIEW_HELP_CENTER_URL}
              external
            />
            <MenuItem
              label={t("nav.whatsNew")}
              icon={ShootingStarIcon}
              onClick={openWhatsNew}
              badge={
                whatsNewUnread
                  ? t("sidebar.whatsNew.badge", { count: updateCount })
                  : undefined
              }
            />
            {tourAvailable && (
              <MenuItem
                label={TAKE_THE_TOUR_LABEL}
                icon={CompassIcon}
                onClick={() =>
                  router.push(startTourHref(window.location.search))
                }
              />
            )}
            <MenuItem
              label={t("nav.subscriptions")}
              icon={BellIcon}
              href="/subscriptions"
              active={pathname.startsWith("/subscriptions")}
            />
            <MenuItem
              label={t("nav.settings")}
              icon={GearSixIcon}
              href="/dashboard"
              active={/^\/dashboard(\/|$)/.test(pathname)}
            />
          </div>
        </nav>
        <div className="flex shrink-0 flex-col gap-2 px-4 pb-4">
          <AvailablePromptsCard />
          <div className="flex h-10 items-center gap-2 px-3 text-[#3A4048]">
            <UserIcon size={16} />
            <span className="flex-1 truncate text-sm" title={userEmail ?? ""}>
              {userEmail}
            </span>
            <Tooltip content={t("account.signOut")} showArrow>
              <Button
                size="icon-xs"
                variant="ghost"
                className="text-[#565E7B]"
                aria-label={t("account.signOut")}
                loading={isLoggingOut}
                onClick={logout}
              >
                <SignOutIcon size={16} />
              </Button>
            </Tooltip>
          </div>
        </div>
      </SheetPopup>
    </Sheet>
  );
}

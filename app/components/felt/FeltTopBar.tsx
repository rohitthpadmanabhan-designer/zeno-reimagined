import { useState } from "react";
import { Box, Menu, Portal, Text, useClipboard } from "@chakra-ui/react";
import {
  ArrowUpRightIcon,
  BellIcon,
  CaretDownIcon,
  CaretRightIcon,
  ChartLineIcon,
  ChatCircleIcon,
  CompassIcon,
  FileTextIcon,
  MapTrifoldIcon,
  GearSixIcon,
  HouseIcon,
  LifebuoyIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  PlusIcon,
  PolygonIcon,
  ShootingStarIcon,
  SignOutIcon,
  SquaresFourIcon,
  SunIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { Link, usePathname, useRouter } from "@/src/shared/lib/router";
import { PREVIEW_HELP_CENTER_URL } from "@/src/shared/config/preview-content";
import { isAppRoute, mapTabHref } from "@/app/utils/threadNavigation";
import useAuthStore from "@/app/store/authStore";
import useChatStore from "@/app/store/chatStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { useLogout } from "@/app/hooks/useLogout";
import { useStartNewConversation } from "@/app/hooks/useStartNewConversation";
import { toaster } from "@/src/shared/ui/toaster";
import WhatsNewModal from "@/app/components/WhatsNewModal";
import { openWhatsNew, useWhatsNewUnread } from "@/app/hooks/useWhatsNew";
import {
  TAKE_THE_TOUR_LABEL,
  isTourLocale,
  startTourHref,
} from "@/src/features/onboarding";
import { useLocale } from "@/src/shared/lib/i18n";
import {
  getStoredColorScheme,
  persistColorScheme,
  type ColorScheme,
} from "@/src/shared/lib/theme/color-scheme";
import useFeltStore, { FELT_PROJECT_TITLE } from "./feltStore";
import useCommentStore from "./commentStore";
import { commentsShareHref } from "./comments-share";
import { HorizonMark } from "./HorizonMark";
import { Tooltip } from "@/src/shared/ui/tooltip";
import "./felt-topbar.css";

interface FeltTopBarProps {
  holdWhatsNew?: () => boolean;
}

function portraitUrl(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const n = (hash % 99) + 1;
  return `https://randomuser.me/api/portraits/men/${n}.jpg`;
}

function initialsFrom(name: string | null, email: string | null): string {
  const source = (name || email || "H").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  const letters = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return letters || "H";
}

function AccountAvatar({
  email,
  name,
}: {
  email: string | null;
  name: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const seed = (email || name || "horizon").trim();
  if (failed) {
    return (
      <span className="ax-topbar-avatar-initials" aria-hidden>
        {initialsFrom(name, email)}
      </span>
    );
  }
  return (
    <img
      className="ax-topbar-avatar-img"
      src={portraitUrl(seed)}
      alt=""
      onError={() => setFailed(true)}
    />
  );
}

export function FeltTopBar({ holdWhatsNew }: FeltTopBarProps) {
  const pathname = usePathname() ?? "";
  const onMap = isAppRoute(pathname);
  const onDashboards = pathname.startsWith("/dashboards");
  const currentThreadId = useChatStore((s) => s.currentThreadId);

  const { userEmail, userName, isAuthenticated } = useAuthStore();
  const { logout } = useLogout();
  const startNewConversation = useStartNewConversation();
  const toggleAreasPanel = useSidebarStore((s) => s.toggleAreasPanel);
  const toggleInsightsPanel = useSidebarStore((s) => s.toggleInsightsPanel);
  const openAreasPanel = useSidebarStore((s) => s.openAreasPanel);
  const router = useRouter();
  const tourAvailable = isTourLocale(useLocale());
  const whatsNewUnread = useWhatsNewUnread();

  const rightPanel = useFeltStore((s) => s.rightPanel);
  const toggleComments = useFeltStore((s) => s.toggleComments);
  const commentThreads = useCommentStore((s) => s.threads);
  const openCommentCount = commentThreads.filter((t) => !t.resolved).length;

  const [colorScheme, setColorScheme] =
    useState<ColorScheme>(getStoredColorScheme);
  const nextScheme: ColorScheme = colorScheme === "dark" ? "light" : "dark";

  const toggleColorScheme = () => {
    setColorScheme(nextScheme);
    persistColorScheme(nextScheme);
  };

  const shareHref =
    typeof window === "undefined"
      ? ""
      : commentsShareHref(window.location.href, commentThreads);
  const shareClipboard = useClipboard({
    value: shareHref,
  });
  const handleShare = async () => {
    try {
      shareClipboard.copy();
      toaster.create({
        title: "Link copied",
        description:
          commentThreads.length > 0
            ? "Anyone with the link can see these comments."
            : "Map link copied to clipboard.",
        type: "success",
      });
    } catch {
      toaster.create({
        title: "Copy failed",
        description: "Could not copy the map URL.",
        type: "error",
      });
    }
  };

  return (
    <header className="ax-topbar">
      <WhatsNewModal holdAutoOpen={holdWhatsNew} />

      {/* Left: Brand switcher + Primary nav (Map / Dashboards / Docs) + quick add */}
      <div className="ax-topbar-left">
        <Menu.Root positioning={{ placement: "bottom-start", gutter: 6 }}>
          <Menu.Trigger asChild>
            <button
              type="button"
              className="ax-topbar-brand-btn"
              aria-label="Horizon menu"
              aria-haspopup="menu"
            >
              <HorizonMark className="ax-topbar-logo" />
              <span className="ax-topbar-wordmark">Horizon</span>
              <CaretDownIcon size={11} color="var(--gui-muted)" />
            </button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner
              className="ax-brand-menu-positioner"
              style={{ zIndex: 5000 }}
            >
              <Menu.Content className="ax-brand-menu">
                <Menu.Item value="home" asChild>
                  <Link href={mapTabHref(currentThreadId)}>
                    <HouseIcon size={15} />
                    Home
                  </Link>
                </Menu.Item>
                <Menu.Item value="new" onClick={startNewConversation}>
                  <PlusIcon size={15} />
                  New project
                </Menu.Item>
                <Menu.Item value="areas" onClick={() => openAreasPanel("mine")}>
                  <PolygonIcon size={15} />
                  My areas
                </Menu.Item>
                <Menu.Item value="dashboards" asChild>
                  <Link href="/dashboards">
                    <ChartLineIcon size={15} />
                    Dashboards
                  </Link>
                </Menu.Item>
                <Menu.Separator />
                <Menu.Item value="settings" asChild>
                  <Link href="/dashboard">
                    <GearSixIcon size={15} />
                    Settings
                  </Link>
                </Menu.Item>
                <Menu.Item value="subscriptions" asChild>
                  <Link href="/subscriptions">
                    <BellIcon size={15} />
                    Subscriptions
                  </Link>
                </Menu.Item>
                <Menu.Item value="help" asChild>
                  <a
                    href={PREVIEW_HELP_CENTER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <LifebuoyIcon size={15} />
                    Help
                    <ArrowUpRightIcon size={12} className="ax-brand-menu-ext" />
                  </a>
                </Menu.Item>
                <Menu.Item value="whats-new" onClick={openWhatsNew}>
                  <ShootingStarIcon size={15} />
                  What’s new
                  {whatsNewUnread ? (
                    <span className="ax-brand-menu-badge">New</span>
                  ) : null}
                </Menu.Item>
                {tourAvailable ? (
                  <Menu.Item
                    value="tour"
                    onClick={() =>
                      router.push(startTourHref(window.location.search))
                    }
                  >
                    <CompassIcon size={15} />
                    {TAKE_THE_TOUR_LABEL}
                  </Menu.Item>
                ) : null}
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>

        <nav className="ax-topbar-crumb" aria-label="Project">
          <CaretRightIcon size={12} className="ax-topbar-crumb-sep" />
          <span className="ax-topbar-crumb-draft">Draft</span>
          <CaretRightIcon size={12} className="ax-topbar-crumb-sep" />
          <span className="ax-topbar-crumb-label">{FELT_PROJECT_TITLE}</span>
        </nav>
      </div>

      <div className="ax-topbar-center">
        <nav className="ax-topbar-nav" aria-label="Primary">
          <Link
            href={mapTabHref(currentThreadId)}
            aria-current={onMap ? "page" : undefined}
            className={
              onMap ? "ax-topbar-nav-link is-active" : "ax-topbar-nav-link"
            }
          >
            <MapTrifoldIcon size={15} weight={onMap ? "fill" : "regular"} />
            Map
          </Link>
          <Link
            href="/dashboards"
            aria-current={onDashboards ? "page" : undefined}
            className={
              onDashboards
                ? "ax-topbar-nav-link is-active"
                : "ax-topbar-nav-link"
            }
          >
            <ChartLineIcon
              size={15}
              weight={onDashboards ? "fill" : "regular"}
            />
            Dashboards
          </Link>
          <a
            href={PREVIEW_HELP_CENTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ax-topbar-nav-link"
          >
            <FileTextIcon size={15} />
            Docs
          </a>
        </nav>
      </div>

      {/* Right: Account avatar, primary Share CTA, workspace icon actions */}
      <div className="ax-topbar-right">
        <button
          type="button"
          className="ax-topbar-icon-btn"
          aria-label="Search areas"
          onClick={toggleAreasPanel}
        >
          <MagnifyingGlassIcon size={16} />
        </button>
        {isAuthenticated ? (
          <Menu.Root positioning={{ placement: "bottom-end" }}>
            <Menu.Trigger asChild>
              <button
                type="button"
                className="ax-topbar-avatar"
                aria-label="Account menu"
              >
                <AccountAvatar email={userEmail} name={userName} />
              </button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner>
                <Menu.Content minW="210px">
                  <Box px="3" py="2">
                    <Text fontSize="11px" color="var(--gui-subtle)">
                      Signed in as
                    </Text>
                    <Text fontSize="13px" color="var(--gui-fg)" truncate>
                      {userEmail}
                    </Text>
                  </Box>
                  <Menu.Separator />
                  <Menu.Item value="settings" asChild>
                    <Link href="/dashboard">
                      <GearSixIcon size={15} />
                      Settings
                    </Link>
                  </Menu.Item>
                  <Menu.Separator />
                  <Menu.Item
                    value="logout"
                    color="fg.error"
                    onClick={logout}
                    cursor="pointer"
                  >
                    <SignOutIcon size={15} />
                    Log out
                  </Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>
        ) : (
          <Link href="/app" className="ax-topbar-avatar" aria-label="Sign in">
            <UserIcon size={16} />
          </Link>
        )}

        <button
          type="button"
          className="ax-topbar-primary-btn"
          onClick={handleShare}
        >
          Share
        </button>

        <button
          type="button"
          className="ax-topbar-icon-btn"
          aria-label={
            colorScheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={toggleColorScheme}
        >
          {colorScheme === "dark" ? (
            <SunIcon size={16} />
          ) : (
            <MoonIcon size={16} />
          )}
        </button>

        <button
          type="button"
          className="ax-topbar-icon-btn"
          aria-label="Analyses"
          onClick={toggleInsightsPanel}
        >
          <SquaresFourIcon size={16} />
        </button>

        <Tooltip
          content="Comments (C)"
          openDelay={400}
          positioning={{ placement: "bottom" }}
          showArrow
        >
          <button
            type="button"
            className={
              rightPanel === "comments"
                ? "ax-topbar-icon-btn is-active"
                : "ax-topbar-icon-btn"
            }
            aria-label="Comments"
            aria-keyshortcuts="c"
            aria-pressed={rightPanel === "comments"}
            onClick={toggleComments}
          >
            <ChatCircleIcon
              size={16}
              weight={rightPanel === "comments" ? "fill" : "regular"}
            />
            {openCommentCount > 0 ? (
              <span className="ax-topbar-badge">{openCommentCount}</span>
            ) : null}
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

export default FeltTopBar;

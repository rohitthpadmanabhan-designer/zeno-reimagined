import { useState } from "react";
import { Box, Menu, Portal, Text, useClipboard } from "@chakra-ui/react";
import {
  CaretDownIcon,
  ChatCircleIcon,
  GearSixIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SignOutIcon,
  SquaresFourIcon,
  SunIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { Link, usePathname } from "@/src/shared/lib/router";
import { PREVIEW_HELP_CENTER_URL } from "@/src/shared/config/preview-content";
import { isAppRoute, mapTabHref } from "@/app/utils/threadNavigation";
import useAuthStore from "@/app/store/authStore";
import useChatStore from "@/app/store/chatStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { useLogout } from "@/app/hooks/useLogout";
import { useStartNewConversation } from "@/app/hooks/useStartNewConversation";
import { toaster } from "@/src/shared/ui/toaster";
import MenuSideBar from "@/app/components/MenuSideBar";
import WhatsNewModal from "@/app/components/WhatsNewModal";
import {
  getStoredColorScheme,
  persistColorScheme,
  type ColorScheme,
} from "@/src/shared/lib/theme/color-scheme";
import useFeltStore from "./feltStore";
import useCommentStore from "./commentStore";
import { commentsShareHref } from "./comments-share";
import { HxButton } from "@/src/shared/ui/hx/HxButton";
import { HxDivider } from "@/src/shared/ui/hx/HxDivider";
import { HxIcon } from "@/src/shared/ui/hx/HxIcon";
import { HxIconButton } from "@/src/shared/ui/hx/HxIconButton";
import { HorizonMark } from "./HorizonMark";
import "./felt-topbar.css";

interface FeltTopBarProps {
  holdWhatsNew?: () => boolean;
}

function portraitUrl(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const n = (hash % 70) + 1;
  const gender = hash % 2 === 0 ? "women" : "men";
  return `https://randomuser.me/api/portraits/${gender}/${n}.jpg`;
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
  const setMenuOpen = useSidebarStore((s) => s.setMenuOpen);
  const toggleAreasPanel = useSidebarStore((s) => s.toggleAreasPanel);
  const toggleInsightsPanel = useSidebarStore((s) => s.toggleInsightsPanel);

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
      <MenuSideBar />

      {/* Left: Brand switcher + Primary nav (Map / Dashboards / Docs) + quick add */}
      <div className="ax-topbar-left">
        <button
          type="button"
          className="ax-topbar-brand-btn"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <HorizonMark className="ax-topbar-logo" />
          <span className="ax-topbar-wordmark">Horizon</span>
          <CaretDownIcon size={11} color="var(--gui-muted)" />
        </button>

        <HxDivider orientation="vertical" />

        <nav className="hx-nav" aria-label="Primary">
          <Link
            href={mapTabHref(currentThreadId)}
            aria-current={onMap ? "page" : undefined}
            className={onMap ? "hx-nav-item is-active" : "hx-nav-item"}
          >
            <HxIcon name="map" size={14} />
            Map
          </Link>
          <Link
            href="/dashboards"
            aria-current={onDashboards ? "page" : undefined}
            className={onDashboards ? "hx-nav-item is-active" : "hx-nav-item"}
          >
            <HxIcon name="chart" size={14} />
            Dashboards
          </Link>
          <a
            href={PREVIEW_HELP_CENTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hx-nav-item"
          >
            <HxIcon name="file-text" size={14} />
            Docs
          </a>
        </nav>

        <HxDivider orientation="vertical" />

        <HxButton
          variant="secondary"
          size="sm"
          startIcon="plus"
          aria-label="New Project"
          onClick={startNewConversation}
        >
          New Project
        </HxButton>
        <HxIconButton
          variant="ghost"
          size="sm"
          aria-label="Search areas"
          onClick={toggleAreasPanel}
        >
          <MagnifyingGlassIcon size={14} />
        </HxIconButton>
      </div>

      {/* Center: static project name */}
      <div className="ax-topbar-center">
        <span className="ax-topbar-project-name">Horizon Map</span>
      </div>

      {/* Right: Account avatar, primary Share CTA, workspace icon actions */}
      <div className="ax-topbar-right">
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

        <HxButton variant="primary" size="sm" onClick={handleShare}>
          Share
        </HxButton>

        <HxIconButton
          variant="ghost"
          size="sm"
          aria-label={
            colorScheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={toggleColorScheme}
        >
          {colorScheme === "dark" ? (
            <SunIcon size={14} />
          ) : (
            <MoonIcon size={14} />
          )}
        </HxIconButton>

        <HxIconButton
          variant="ghost"
          size="sm"
          aria-label="Analyses"
          onClick={toggleInsightsPanel}
        >
          <SquaresFourIcon size={14} />
        </HxIconButton>

        <span className="ax-topbar-icon-wrap">
          <HxIconButton
            variant="ghost"
            size="sm"
            aria-label="Comments"
            aria-pressed={rightPanel === "comments"}
            onClick={toggleComments}
          >
            <ChatCircleIcon
              size={14}
              weight={rightPanel === "comments" ? "fill" : "regular"}
            />
          </HxIconButton>
          {openCommentCount > 0 ? (
            <span className="ax-topbar-badge">{openCommentCount}</span>
          ) : null}
        </span>
      </div>
    </header>
  );
}

export default FeltTopBar;

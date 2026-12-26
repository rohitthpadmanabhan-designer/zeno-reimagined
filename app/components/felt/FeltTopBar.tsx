import { useState } from "react";
import { Box, Menu, Portal, Text, useClipboard } from "@chakra-ui/react";
import {
  ArrowUpRightIcon,
  CaretDownIcon,
  ChatCircleIcon,
  GearSixIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  PlusIcon,
  SignOutIcon,
  SquaresFourIcon,
  SunIcon,
  UserIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Link, usePathname } from "@/src/shared/lib/router";
import { PREVIEW_HELP_CENTER_URL } from "@/src/shared/config/preview-content";
import { isAppRoute, mapTabHref } from "@/app/utils/threadNavigation";
import useAuthStore from "@/app/store/authStore";
import useChatStore from "@/app/store/chatStore";
import useSidebarStore from "@/app/store/sidebarStore";
import { useLogout } from "@/app/hooks/useLogout";
import { toaster } from "@/src/shared/ui/toaster";
import MenuSideBar from "@/app/components/MenuSideBar";
import WhatsNewModal from "@/app/components/WhatsNewModal";
import {
  getStoredColorScheme,
  persistColorScheme,
  type ColorScheme,
} from "@/src/shared/lib/theme/color-scheme";
import useFeltStore from "./feltStore";
import { useFeltLayers } from "./useFeltLayers";
import { HorizonMark } from "./HorizonMark";
import "./felt-topbar.css";

interface FeltTopBarProps {
  holdWhatsNew?: () => boolean;
}

export function FeltTopBar({ holdWhatsNew }: FeltTopBarProps) {
  const pathname = usePathname() ?? "";
  const onMap = isAppRoute(pathname);
  const onDashboards = pathname.startsWith("/dashboards");
  const currentThreadId = useChatStore((s) => s.currentThreadId);

  const { userEmail, isAuthenticated } = useAuthStore();
  const { logout } = useLogout();
  const setMenuOpen = useSidebarStore((s) => s.setMenuOpen);
  const toggleDataCatalog = useSidebarStore((s) => s.toggleDataCatalog);
  const toggleAreasPanel = useSidebarStore((s) => s.toggleAreasPanel);
  const toggleInsightsPanel = useSidebarStore((s) => s.toggleInsightsPanel);

  const selectedLayerId = useFeltStore((s) => s.selectedLayerId);
  const rightPanel = useFeltStore((s) => s.rightPanel);
  const toggleAssistant = useFeltStore((s) => s.toggleAssistant);
  const closeRightPanel = useFeltStore((s) => s.closeRightPanel);

  const { rows } = useFeltLayers();
  const selectedLayer = rows.find((r) => r.id === selectedLayerId);
  const [colorScheme, setColorScheme] =
    useState<ColorScheme>(getStoredColorScheme);
  const nextScheme: ColorScheme = colorScheme === "dark" ? "light" : "dark";

  const toggleColorScheme = () => {
    persistColorScheme(nextScheme);
    setColorScheme(nextScheme);
  };

  const shareClipboard = useClipboard({
    value: typeof window === "undefined" ? "" : window.location.href,
  });
  const handleShare = async () => {
    try {
      shareClipboard.copy();
      toaster.create({
        title: "Link copied",
        description: "Map link copied to clipboard.",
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

        <span className="ax-topbar-divider" aria-hidden="true" />

        <nav className="ax-topbar-nav" aria-label="Primary">
          <Link
            href={mapTabHref(currentThreadId)}
            aria-current={onMap ? "page" : undefined}
            className={
              onMap ? "ax-topbar-nav-link is-active" : "ax-topbar-nav-link"
            }
          >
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
            Dashboards
          </Link>
          <a
            href={PREVIEW_HELP_CENTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="ax-topbar-nav-link"
          >
            Docs
            <ArrowUpRightIcon size={11} style={{ opacity: 0.6 }} />
          </a>
        </nav>

        <span className="ax-topbar-divider" aria-hidden="true" />

        <button
          type="button"
          className="ax-topbar-icon-btn"
          aria-label="Add dataset"
          onClick={toggleDataCatalog}
        >
          <PlusIcon size={16} />
        </button>
        <button
          type="button"
          className="ax-topbar-icon-btn"
          aria-label="Search areas"
          onClick={toggleAreasPanel}
        >
          <MagnifyingGlassIcon size={16} />
        </button>
      </div>

      {/* Center: Active layer / map document title */}
      <div className="ax-topbar-center">
        <button
          type="button"
          className="ax-topbar-title-btn"
          title={selectedLayer ? selectedLayer.title : "Horizon Map"}
          onClick={toggleDataCatalog}
        >
          {selectedLayer && (
            <span
              className="ax-topbar-context-dot"
              style={{ backgroundColor: selectedLayer.color }}
              aria-hidden="true"
            />
          )}
          <span className="ax-topbar-context-title">
            {selectedLayer ? selectedLayer.title : "Horizon Map"}
          </span>
          <CaretDownIcon
            size={11}
            color="var(--gui-muted)"
            style={{ flexShrink: 0 }}
          />
        </button>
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
                <UserIcon size={16} />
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

        <button
          type="button"
          className={
            rightPanel === "assistant"
              ? "ax-topbar-icon-btn is-active"
              : "ax-topbar-icon-btn"
          }
          aria-label="AI Assistant"
          aria-pressed={rightPanel === "assistant"}
          onClick={toggleAssistant}
        >
          <ChatCircleIcon
            size={16}
            weight={rightPanel === "assistant" ? "fill" : "regular"}
          />
        </button>

        {rightPanel && (
          <button
            type="button"
            className="ax-topbar-icon-btn"
            aria-label="Close panel"
            onClick={closeRightPanel}
          >
            <XIcon size={16} />
          </button>
        )}
      </div>
    </header>
  );
}

export default FeltTopBar;

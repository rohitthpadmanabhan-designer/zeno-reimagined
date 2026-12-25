import { useEffect } from "react";
import { Link } from "@/src/shared/lib/router";

import { Tooltip } from "@/src/shared/ui/tooltip";
import {
  LifebuoyIcon,
  NotePencilIcon,
  SidebarSimpleIcon,
  SignOutIcon,
  UserIcon,
} from "@phosphor-icons/react";
import useSidebarStore from "./store/sidebarStore";
import useAuthStore from "./store/authStore";
import { useLogout } from "./hooks/useLogout";
import { useStartNewConversation } from "./hooks/useStartNewConversation";
import ConversationHistoryList from "./components/ConversationHistoryList";
import LclLogo from "@/src/shared/ui/LclLogo";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import { Progress, ProgressLabel } from "@/src/shared/ui/coss/progress";
import { cn } from "@/src/shared/lib/cn";

export function Sidebar() {
  const { sideBarVisible, toggleSidebar, apiStatus, fetchApiStatus } =
    useSidebarStore();
  const { userEmail, usedPrompts, totalPrompts } = useAuthStore();

  useEffect(() => {
    fetchApiStatus();
  }, [fetchApiStatus]);

  const { logout, isLoggingOut } = useLogout();
  const startNewConversation = useStartNewConversation();

  return (
    <div
      className={cn(
        "relative z-[1100] flex h-full w-full flex-col overflow-hidden bg-muted/40 transition-[width] duration-300 [grid-area:sidebar]",
        sideBarVisible ? "md:w-[428px]" : "md:w-0"
      )}
      tabIndex={!sideBarVisible ? -1 : undefined}
      aria-hidden={!sideBarVisible}
      inert={!sideBarVisible}
    >
      <div className="flex items-center justify-between bg-primary p-3 text-primary-foreground md:hidden">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-80"
          >
            <LclLogo width={16} avatarOnly fill="white" />
            <h1 className="text-sm font-semibold text-primary-foreground">
              Global Nature Watch
            </h1>
          </Link>
          <Badge className="bg-[var(--zeno-primary-800)] px-1.5 py-0 text-[10px] tracking-wider text-white">
            PREVIEW
          </Badge>
        </div>
      </div>
      <div className="sticky top-0 flex h-auto items-center justify-between bg-muted/40 px-3 py-2 pt-3 shadow-xs md:h-14 md:pt-2">
        <Button
          variant="outline"
          size="sm"
          className="w-full md:w-auto"
          aria-label="New conversation"
          onClick={() => {
            startNewConversation();
            toggleSidebar();
          }}
        >
          New Conversation
          <NotePencilIcon />
        </Button>
        <Tooltip
          content="Close sidebar"
          positioning={{ placement: "right" }}
          showArrow
        >
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleSidebar}
            className="hidden md:inline-flex"
          >
            <SidebarSimpleIcon />
          </Button>
        </Tooltip>
      </div>
      <div className="flex flex-1 flex-col overflow-auto py-2 [&>[role=separator]:first-of-type]:hidden">
        <ConversationHistoryList onThreadOpen={toggleSidebar} />
        <div className="m-3 mt-auto flex items-center gap-2 rounded-sm border border-background bg-white/60 px-2 py-1 text-xs">
          <span
            className={cn(
              "size-2 rounded-full",
              apiStatus === "OK" ? "bg-green-600" : "bg-red-600"
            )}
          />
          <span>API Status: {apiStatus}</span>
        </div>
        <div className="m-3 flex flex-col gap-2 md:hidden">
          <div className="rounded-md bg-white px-4 py-5 text-sm">
            Available Prompts
            <Progress
              value={(usedPrompts / totalPrompts) * 100}
              className="mt-1 min-w-24"
            >
              <ProgressLabel className="mb-0.5 text-xs font-normal">
                {usedPrompts}/{totalPrompts} Prompts
              </ProgressLabel>
            </Progress>
          </div>
          <Button variant="ghost" size="sm" className="justify-start">
            <LifebuoyIcon />
            Help
          </Button>
          <Button
            variant="ghost"
            onClick={logout}
            size="sm"
            loading={isLoggingOut}
            disabled={isLoggingOut}
            className="justify-start"
            title="Log Out"
          >
            <UserIcon />
            {userEmail || "User name"}
            <SignOutIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}

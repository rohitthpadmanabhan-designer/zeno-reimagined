import { ReactNode } from "react";
import {
  BellRingingIcon,
  ChartBarIcon,
  ExamIcon,
  LifebuoyIcon,
  SignOutIcon,
  UserCircleIcon,
  UserIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import { Link } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import useAuthStore from "@/app/store/authStore";
import { useLogout } from "@/app/hooks/useLogout";
import { PREVIEW_HELP_CENTER_URL } from "@/src/shared/config/preview-content";
import AvailablePromptsCard from "./AvailablePromptsCard";
import BackToMapLink from "./BackToMapLink";

const SUPERUSER_LINKS = [
  { path: "/manage-users", label: "Manage Users", Icon: UsersThreeIcon },
  {
    path: "/alert-subscribers",
    label: "Active Subscriptions",
    Icon: BellRingingIcon,
  },
  { path: "/trace-analytics", label: "Trace Analytics", Icon: ChartBarIcon },
  { path: "/evals", label: "Evals", Icon: ExamIcon },
] as const;

type SettingsPath = "/dashboard" | (typeof SUPERUSER_LINKS)[number]["path"];

interface SettingsShellProps {
  activePath: SettingsPath;
  children: ReactNode;
}

export default function SettingsShell({
  activePath,
  children,
}: SettingsShellProps) {
  const { t } = useTranslation();
  const { userEmail, userType } = useAuthStore();
  const { logout } = useLogout();

  return (
    <div className="grid h-screen max-h-screen grid-cols-[20rem_1fr]">
      <div className="flex max-h-full flex-col gap-6 bg-[var(--zeno-neutral-200)] px-6 py-8">
        <BackToMapLink />
        <Link
          href="/"
          className="flex items-center gap-2 no-underline transition-opacity duration-200 ease-out hover:no-underline hover:opacity-80"
        >
          <h1 className="m-0 text-xl font-semibold text-[var(--zeno-neutral-900)]">
            Global Nature Watch <span className="font-normal">Horizon</span>
          </h1>
        </Link>
        <div className="group/nav flex w-full flex-col items-stretch gap-2">
          <Button
            size="sm"
            variant="outline"
            render={<Link href="/dashboard" />}
            className={cn(
              "w-full justify-start transition-opacity group-hover/nav:[&:not(:hover)]:opacity-50",
              activePath === "/dashboard" && "bg-[var(--zeno-neutral-300)]"
            )}
          >
            <UserCircleIcon />
            {t("account.profile")}
          </Button>
          {userType === "superuser" &&
            SUPERUSER_LINKS.map(({ path, label, Icon }) => (
              <Button
                key={path}
                size="sm"
                variant="outline"
                render={<Link href={path} />}
                className={cn(
                  "w-full justify-start transition-opacity group-hover/nav:[&:not(:hover)]:opacity-50",
                  activePath === path && "bg-[var(--zeno-neutral-300)]"
                )}
              >
                <Icon />
                {label}
              </Button>
            ))}
          <Button
            size="sm"
            variant="outline"
            render={<Link href={PREVIEW_HELP_CENTER_URL} target="_blank" />}
            className="w-full justify-start transition-opacity group-hover/nav:[&:not(:hover)]:opacity-50"
          >
            <LifebuoyIcon />
            {t("nav.help")}
          </Button>
        </div>
        <div className="mt-auto rounded-sm bg-background">
          <AvailablePromptsCard />
        </div>
        <Button
          size="sm"
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={logout}
          title={t("account.signOut")}
        >
          <UserIcon />
          <span className="mr-auto max-w-[180px] truncate">
            {userEmail || t("settings.user")}
          </span>
          <SignOutIcon />
        </Button>
      </div>
      <div className="max-h-full overflow-y-auto">{children}</div>
    </div>
  );
}

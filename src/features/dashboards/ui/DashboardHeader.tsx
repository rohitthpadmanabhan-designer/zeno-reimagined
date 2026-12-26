import { useEffect, useRef, useState } from "react";
import {
  FilePdfIcon,
  PencilSimpleIcon,
  ShareIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { toaster } from "@/src/shared/ui/toaster";
import { useTranslation } from "@/src/shared/lib/i18n";
import type { Dashboard } from "../api/schemas";
import { wasJustCreated } from "../lib/dates";
import DashboardAlertsMenu from "./DashboardAlertsMenu";
import { useRenameDashboard } from "./dashboardQueries";

/** The 30px dashboard title, shared with the report page's document header. */
export const DASHBOARD_TITLE_CLASS =
  "text-[30px] leading-[36px] font-normal text-[#131619] mb-0";

/** The 24px outline action button, shared with the report page's action bar. */
export const DASHBOARD_ACTION_PROPS = {
  variant: "outline" as const,
  size: "xs" as const,
  className:
    "h-[24px] px-[8px] gap-[4px] border-[rgba(19,22,25,0.2)] rounded-sm text-[12px] font-medium text-[rgba(19,22,25,0.7)]",
} as const;

/**
 * Dashboard page header per the Figma "Dashboard default" frame: editable
 * 30px title with a pencil affordance (owner only, revealed on hover or
 * focus), and Export / Share actions top-right. Export opens the printable
 * report (`/dashboards/[id]/report`); Share is a false door — measure
 * interest before building the real flow.
 */
export default function DashboardHeader({
  dashboard,
  isOwner,
  condensed = false,
}: {
  dashboard: Dashboard;
  isOwner: boolean;
  /** Pinned-bar variant: the title truncates with an ellipsis instead of wrapping. */
  condensed?: boolean;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string | null>(null);
  const renameDashboard = useRenameDashboard(dashboard.id);
  const editing = draft !== null;
  // A subscription is the owner's own consent, so superusers, who also
  // receive `subscriptions`, don't get the menu. The owner gets it on every
  // dashboard: on one that can't have email yet, it says why and offers the
  // section that unlocks it.
  const showAlerts = isOwner && !!dashboard.subscriptions;
  // The pinned copy of the header is mounted too; only this one tells.
  useEmailTurnedOffNotice(dashboard, isOwner && !condensed);

  const commit = () => {
    const name = draft?.trim();
    setDraft(null);
    if (!name || name === dashboard.name) return;
    renameDashboard.mutate(name, {
      onError: () =>
        toaster.create({
          title: t("dashboards.rename.failed.title"),
          description: t("dashboards.rename.failed.description"),
          type: "error",
          duration: 4000,
        }),
    });
  };

  const falseDoor = (description: string) => () =>
    toaster.create({
      title: t("dashboards.header.comingSoon"),
      description,
      type: "info",
      duration: 3000,
    });

  // A new tab, so the dashboard stays where the user left it.
  const openReport = () =>
    window.open(`/dashboards/${dashboard.id}/report`, "_blank", "noopener");

  const TitleTag = condensed ? "h2" : "h1";

  return (
    <div className="flex justify-between items-start gap-6">
      <div className="min-w-0 flex-1">
        <div className="group flex items-center gap-[12px] min-w-0">
          {editing ? (
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") commit();
                if (e.key === "Escape") setDraft(null);
              }}
              autoFocus
              aria-label={t("dashboards.header.name")}
              className="text-[30px] leading-[36px] h-[40px] max-w-2xl border-0 border-b border-input rounded-none px-0 shadow-none focus-visible:ring-0"
            />
          ) : (
            <TitleTag
              className={`${DASHBOARD_TITLE_CLASS} ${
                condensed ? "truncate min-w-0" : "break-words"
              }`}
            >
              {dashboard.name}
            </TitleTag>
          )}
          {isOwner && !editing && (
            <Button
              data-rename
              aria-label={t("dashboards.rename.title")}
              title={t("dashboards.rename.title")}
              size="icon-xs"
              variant="ghost"
              className="text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-150"
              onClick={() => setDraft(dashboard.name)}
            >
              <PencilSimpleIcon size={20} />
            </Button>
          )}
        </div>
        {wasJustCreated(dashboard.created_at) && (
          <div className="mt-[8px] inline-flex bg-[#F0F4B4] px-[4px] rounded-sm">
            <span className="font-mono text-[10px] leading-[16px] text-[#5B5F3A]">
              {t("dashboards.header.justCreated")}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-[12px] items-center shrink-0">
        {showAlerts && <DashboardAlertsMenu dashboard={dashboard} />}
        <Button {...DASHBOARD_ACTION_PROPS} onClick={openReport}>
          <FilePdfIcon size={16} />
          {t("dashboards.header.export")}
        </Button>
        <Button
          {...DASHBOARD_ACTION_PROPS}
          onClick={falseDoor(t("dashboards.header.share.unavailable"))}
        >
          <ShareIcon size={16} />
          {t("dashboards.header.share")}
        </Button>
      </div>
    </div>
  );
}

/**
 * Tells the owner when the email subscription was deleted because the
 * dashboard lost its last integrated alerts widget: the backend deletes it
 * then, and the switch locks off with it.
 */
function useEmailTurnedOffNotice(dashboard: Dashboard, enabled: boolean) {
  const { t } = useTranslation();
  const emailOn = !!dashboard.subscriptions?.emailEnabled;
  const previous = useRef<{ id: string; emailOn: boolean } | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = { id: dashboard.id, emailOn };
    if (
      enabled &&
      before?.id === dashboard.id &&
      before.emailOn &&
      !dashboard.eligible_for_subscription
    ) {
      // Placeholder copy until product and design settle the wording and
      // whether to warn before the removal instead.
      toaster.create({
        title: t("dashboards.header.emailOff.title"),
        description: t("dashboards.header.emailOff.description"),
        type: "info",
        duration: 6000,
      });
    }
  }, [dashboard.id, dashboard.eligible_for_subscription, emailOn, enabled, t]);
}

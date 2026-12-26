import { useState } from "react";
import { ArrowLeftIcon, InfoIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Switch } from "@/src/shared/ui/coss/switch";
import { toaster } from "@/src/shared/ui/toaster";
import useAuthStore from "@/app/store/authStore";
import { useFeatureFlag, useWithFlags } from "@/src/shared/lib/feature-flags";
import { Link, useRouter } from "@/src/shared/lib/router";
import { httpDetail } from "../api/http";
import type { DatasetDashboardIds } from "../api/schemas";
import { hasEmailOn, toSubscriptionRows } from "../model/subscription-rows";
import BetaTag from "./BetaTag";
import {
  useDashboards,
  useRestoreEmails,
  useSetEmailSubscription,
  useTurnOffAllEmails,
} from "./dashboardQueries";

const INELIGIBLE_REASON = "Needs an integrated alerts chart or map";
const FIRES_INELIGIBLE_REASON = "Needs a fires chart or map";

const anyChanged = (changed: DatasetDashboardIds) =>
  Object.values(changed).some((ids) => ids.length > 0);

const toastError = (title: string, error: unknown) =>
  toaster.create({
    title,
    description: httpDetail(error) ?? "Please try again.",
    type: "error",
    duration: 4000,
  });

/**
 * Every dashboard the user owns, with its email switch, and one button that
 * turns all emails off. The banner that confirms it keeps the exact set it
 * turned off, so Undo turns on those dashboards and no others.
 */
export default function SubscriptionsPage() {
  const router = useRouter();
  const withFlags = useWithFlags();
  // Fires has its own column, copy and note; without the flag the page is
  // the Integrated alerts one.
  const fires = useFeatureFlag("viirs");
  const email = useAuthStore((s) => s.userEmail);
  const { data: dashboards, isLoading, isError } = useDashboards();
  const rows = toSubscriptionRows(dashboards ?? []);
  // The dashboards the last "turn off all" changed, per dataset; set while the
  // banner shows.
  const [undoIds, setUndoIds] = useState<DatasetDashboardIds | null>(null);

  const setEmail = useSetEmailSubscription((error) =>
    toastError("Couldn't update alert emails", error)
  );
  const turnOffAll = useTurnOffAllEmails({
    // A second click that changes nothing keeps the banner and its Undo.
    onSuccess: (changed) => {
      if (anyChanged(changed)) setUndoIds(changed);
    },
    onError: (error) => toastError("Couldn't turn off alert emails", error),
  });
  const restore = useRestoreEmails({
    onSuccess: ({ skipped }) => {
      setUndoIds(null);
      if (skipped.length > 0) {
        toaster.create({
          title: "Some alert emails stayed off",
          description: `${skipped.length} dashboard${skipped.length === 1 ? "" : "s"} couldn't be turned back on.`,
          type: "info",
          duration: 6000,
        });
      }
    },
    onError: (error) => toastError("Couldn't turn alert emails back on", error),
  });
  const busy = setEmail.isPending || turnOffAll.isPending || restore.isPending;

  return (
    <div className="bg-[#F4F5F6] min-h-[calc(100vh-40px)] py-[40px]">
      <div className="mx-auto w-full max-w-[1240px] px-4 md:px-6">
        <div className="flex flex-col gap-[24px]">
          <Button
            variant="ghost"
            className="self-start h-auto p-0 gap-[4px] text-[13px] font-normal text-neutral-700 bg-transparent hover:bg-transparent shadow-none"
            onClick={() => router.back(withFlags("/dashboards"))}
          >
            <ArrowLeftIcon size={12} />
            Back
          </Button>

          {undoIds && (
            <div
              role="status"
              className="flex justify-between items-center gap-[16px] bg-emerald-50 border border-emerald-200 rounded-md px-[16px] py-[12px] text-[14px] text-emerald-800"
            >
              <p>
                All alert emails are off. You&apos;ll still see weekly alerts
                inside Horizon.
              </p>
              <Button
                variant="ghost"
                className="h-auto p-0 text-[14px] underline text-emerald-800 bg-transparent hover:bg-transparent shadow-none"
                disabled={restore.isPending}
                onClick={() => restore.mutate(undoIds)}
              >
                Undo
              </Button>
            </div>
          )}

          <div>
            <h1 className="text-3xl font-normal">Alert subscriptions</h1>
            <p className="text-neutral-600 text-[14px] mt-[4px]">
              {fires
                ? "Choose which alert emails you get for each dashboard."
                : "Choose which dashboards notify you about new integrated alerts. Counts update weekly, after each data update."}
            </p>
          </div>

          <div className="bg-white rounded-lg px-[20px] py-[16px] flex justify-between items-center gap-[16px]">
            <div>
              <div className="flex items-center gap-[8px]">
                <p className="font-medium text-[14px]">
                  {fires ? "Alert emails" : "Weekly alert email"}
                </p>
                <BetaTag />
              </div>
              <p className="text-neutral-600 text-[12px] mt-[4px]">
                {fires
                  ? `Two emails${email ? ` to ${email}` : ""}, each only when there's something new: Integrated alerts once a week (Mondays) and Fires once a day.`
                  : `One email a week${email ? ` to ${email}` : ""}, only when your email-on dashboards have new alerts.`}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shrink-0"
              disabled={!hasEmailOn(rows) || busy}
              onClick={() => turnOffAll.mutate()}
            >
              Turn off all alert emails
            </Button>
          </div>

          {isError ? (
            <p className="text-destructive">Could not load your dashboards.</p>
          ) : !isLoading && rows.length === 0 ? (
            <div className="bg-white rounded-lg p-[24px]">
              <p className="text-muted-foreground">
                You have no dashboards yet.{" "}
                <Link href={withFlags("/dashboards")} className="underline">
                  Go to Dashboards
                </Link>{" "}
                to create one.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg overflow-hidden">
              <Row header fires={fires}>
                <p>Dashboard</p>
                <p>Area</p>
                {fires ? (
                  <>
                    <ColumnHead title="Integrated alerts">
                      Weekly email · Mondays
                    </ColumnHead>
                    <ColumnHead title="Fires">Daily email</ColumnHead>
                  </>
                ) : (
                  <div className="flex items-center gap-[8px]">
                    Email <BetaTag />
                  </div>
                )}
              </Row>
              {rows.map((row) => (
                <Row key={row.id} fires={fires}>
                  <div className="min-w-0">
                    <Link
                      href={withFlags(`/dashboards/${row.id}`)}
                      className="font-medium underline text-primary"
                    >
                      {row.name}
                    </Link>
                    {!fires && !row.eligible && (
                      <p className="text-[12px] text-neutral-500">
                        {INELIGIBLE_REASON}
                      </p>
                    )}
                  </div>
                  <p className="text-neutral-600">{row.area}</p>
                  {fires && !row.eligible ? (
                    <NotAvailable reason={INELIGIBLE_REASON} />
                  ) : (
                    <EmailSwitch
                      label={`Email alerts for ${row.name}`}
                      checked={row.emailOn}
                      disabled={!row.eligible || busy}
                      onChange={(enabled) => {
                        // The banner says every email is off, which a switch
                        // just made untrue (or, turned off, made Undo stale).
                        setUndoIds(null);
                        setEmail.mutate({ id: row.id, enabled });
                      }}
                    />
                  )}
                  {fires &&
                    (row.firesEligible ? (
                      <EmailSwitch
                        label={`Fires email alerts for ${row.name}`}
                        checked={row.firesOn}
                        disabled={busy}
                        onChange={(enabled) => {
                          setUndoIds(null);
                          setEmail.mutate({
                            id: row.id,
                            enabled,
                            dataset: "viirs",
                          });
                        }}
                      />
                    ) : (
                      <NotAvailable reason={FIRES_INELIGIBLE_REASON} />
                    ))}
                </Row>
              ))}
            </div>
          )}

          <div className="flex gap-[8px] items-start text-neutral-600">
            <div className="shrink-0 mt-[1px]">
              <InfoIcon size={16} />
            </div>
            <p className="text-[12px] leading-[17px]">
              {fires
                ? "Integrated alerts emails are weekly and Fires emails are daily; you can't change these yet. Also following an area on myGFW? You may get two emails about the same alerts. Deleted dashboards stop sending emails."
                : "Also following an area on myGFW? You may get two emails about the same alerts. Deleted dashboards are removed from this list and stop sending emails."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  header = false,
  fires = false,
  children,
}: {
  header?: boolean;
  /** One more switch column, for Fires. */
  fires?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`grid items-center gap-[16px] px-[20px] ${
        header
          ? "py-[12px] text-[12px] text-neutral-600 border-t-0"
          : "py-[10px] text-[14px] border-t border-neutral-200"
      }`}
      style={{
        gridTemplateColumns: fires
          ? "minmax(0, 1fr) 190px 200px 200px"
          : "minmax(0, 3fr) minmax(0, 1.4fr) 150px",
      }}
    >
      {children}
    </div>
  );
}

function ColumnHead({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="font-medium">{title}</p>
      <p className="text-[11px] font-normal">{children}</p>
    </div>
  );
}

function EmailSwitch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Switch
      checked={checked}
      onCheckedChange={onChange}
      disabled={disabled}
      aria-label={label}
    />
  );
}

function NotAvailable({ reason }: { reason: string }) {
  return (
    <div className="text-neutral-700">
      <p className="text-[12px] font-medium">Not available</p>
      <p className="text-[10px] leading-[17px]">{reason}</p>
    </div>
  );
}

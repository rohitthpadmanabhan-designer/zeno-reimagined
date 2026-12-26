import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { Switch } from "@/src/shared/ui/coss/switch";
import {
  BellIcon,
  CaretDownIcon,
  CheckIcon,
  InfoIcon,
  LockIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { toaster } from "@/src/shared/ui/toaster";
import { Tooltip } from "@/src/shared/ui/tooltip";
import {
  useFeatureFlag,
  VIIRS_FEATURE_FLAG,
} from "@/src/shared/lib/feature-flags";
import { useTranslation, type MessageKey } from "@/src/shared/lib/i18n";
import { Link } from "@/src/shared/lib/router";
import { httpDetail } from "../api/http";
import type { Dashboard, SubscriptionDataset } from "../api/schemas";
import {
  FIRES_NRT_MONITORING,
  NRT_MONITORING,
} from "../lib/analysis-templates";
import BetaTag from "./BetaTag";
import { useSetEmailSubscription } from "./dashboardQueries";
import {
  useApplyAnalysisTemplate,
  useAppliedAnalysisTemplates,
  useTemplateOffer,
} from "./useApplyAnalysisTemplate";

// Marks the template requests this menu sends, so it can tell its own add
// apart from the banner's and the cards'.
const MENU_SOURCE = "alerts-menu";

// What each row knows about its dataset: the template whose section unlocks
// its emails, the unlock button's text, the note once the add worked, and the
// toast title that confirms an email (named per dataset only with the Fires
// row, see `confirmAlertsOn`).
const ROW_COPY = {
  integrated_alerts: {
    template: NRT_MONITORING,
    addKey: "dashboards.alertsStrip.add",
    addedKey: "dashboards.alertsMenu.email.added",
    onTitleKey: "dashboards.alertsMenu.integrated.on.title",
  },
  viirs: {
    template: FIRES_NRT_MONITORING,
    addKey: "dashboards.alertsMenu.fires.add",
    addedKey: "dashboards.alertsMenu.fires.added",
    onTitleKey: "dashboards.alertsMenu.fires.on.title",
  },
} satisfies Record<
  SubscriptionDataset,
  {
    template: string;
    addKey: MessageKey;
    addedKey: MessageKey;
    onTitleKey: MessageKey;
  }
>;

/**
 * The header's alerts button and its popover with the email switch for the
 * dashboard's integrated alerts, and a link to all subscriptions. While
 * alerts are off the button invites ("Get alerts"); once on, it reads
 * "Alerts" with the channel. Only the owner gets it (the header checks).
 *
 * Each row keeps its own eligibility: on a dashboard that can't have email
 * for its dataset yet, the row is locked (the switch off and disabled, the
 * reason under it) and offers the section that unlocks it (`SectionUnlock`).
 */
export default function DashboardAlertsMenu({
  dashboard,
}: {
  dashboard: Dashboard;
}) {
  const { t } = useTranslation();
  const areaName = dashboard.aois[0]?.name ?? dashboard.name;
  // Fires is a second row, with its own switch and eligibility, behind its flag.
  const withFires = useFeatureFlag(VIIRS_FEATURE_FLAG);
  const integratedOn = !!dashboard.subscriptions?.emailEnabled;
  const firesOn = withFires && !!dashboard.subscriptions?.firesEmailEnabled;
  const emailOn = integratedOn || firesOn;
  const emailLocked = !dashboard.eligible_for_subscription;
  const firesLocked = !dashboard.eligible_for_viirs_subscription;
  const emailSwitch = useRef<HTMLSpanElement>(null);
  const firesSwitch = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const setEmail = useSetEmailSubscription((error) =>
    toaster.create({
      title: t("dashboards.alertsMenu.failed"),
      description: httpDetail(error) ?? t("dashboards.tryAgain"),
      type: "error",
      duration: 4000,
    })
  );
  const getAlertsLabel = t("dashboards.alertsMenu.get.label", {
    area: areaName,
  });

  function setEmailEnabled(
    enabled: boolean,
    dataset: SubscriptionDataset = "integrated_alerts"
  ) {
    setEmail.mutate(
      { id: dashboard.id, enabled, dataset },
      // Only off to on is confirmed: Undo and the switch turn it off quietly.
      { onSuccess: enabled ? () => confirmAlertsOn(dataset) : undefined }
    );
  }

  function confirmAlertsOn(dataset: SubscriptionDataset) {
    const titleKey = withFires
      ? ROW_COPY[dataset].onTitleKey
      : "dashboards.alertsMenu.on.title";
    toaster.create({
      type: "success",
      title: t(titleKey, { area: areaName }),
      description: (
        <Link href="/subscriptions" className="text-primary-600 underline">
          {t("dashboards.alertsMenu.on.manage")}
        </Link>
      ),
      duration: 6000,
      action: {
        label: t("dashboards.alertsMenu.undo"),
        onClick: () => setEmailEnabled(false, dataset),
      },
    });
  }

  return (
    <Popover open={menuOpen} onOpenChange={setMenuOpen}>
      <Tooltip
        content={getAlertsLabel}
        variant="dark"
        contentProps={{
          className: "rounded-[6px] px-[10px] py-[6px] text-white",
        }}
        // Only the invitation names the area. Hidden over the open menu,
        // whose title names it. While held shut, the tooltip still reports a
        // keyboard-focus open but never a close, so that request is not stored.
        open={tooltipOpen && !emailOn && !menuOpen}
        onOpenChange={(e) => setTooltipOpen(e.open && !emailOn && !menuOpen)}
      >
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size="xs"
              className={`h-[24px] px-[8px] gap-[6px] rounded-sm border-primary text-[13px] font-medium text-primary hover:bg-[#F0F4FF] focus-visible:bg-[#F0F4FF] data-[popup-open]:bg-[#F0F4FF] ${
                emailOn ? "bg-[#F0F4FF]" : "bg-white"
              }`}
              aria-label={emailOn ? undefined : getAlertsLabel}
            />
          }
        >
          <BellIcon size={16} />
          {emailOn
            ? t("dashboards.alertsMenu.button")
            : t("dashboards.alertsMenu.get")}
          {emailOn && (
            <span className="bg-white rounded-lg px-[6px]">
              <span className="text-[11px] font-normal text-neutral-600">
                {withFires
                  ? t(
                      integratedOn && firesOn
                        ? "dashboards.alertsMenu.both"
                        : integratedOn
                          ? "dashboards.alertsMenu.integrated.short"
                          : "dashboards.alertsMenu.fires"
                    )
                  : t("dashboards.alertsMenu.email")}
              </span>
            </span>
          )}
          <CaretDownIcon size={12} />
        </PopoverTrigger>
      </Tooltip>
      <PopoverPopup
        side="bottom"
        align="end"
        className="w-[360px] rounded-lg border border-neutral-300 shadow-[0px_8px_24px_0px_rgba(18,23,26,0.12)] p-[16px]"
      >
        <div className="flex flex-col gap-[14px]">
          <p className="text-[14px] font-semibold text-neutral-900">
            {t("dashboards.alertsMenu.title", { area: areaName })}
          </p>
          <AlertRow
            label={t(
              withFires
                ? "dashboards.alertsMenu.integrated"
                : "dashboards.alertsMenu.email"
            )}
            switchLabel={t(
              withFires
                ? "dashboards.alertsMenu.integrated"
                : "dashboards.alertsMenu.email.switch"
            )}
            beta
            checked={integratedOn}
            disabled={setEmail.isPending}
            onChange={(enabled) => setEmailEnabled(enabled)}
            frequency={
              withFires ? t("dashboards.alertsMenu.weekly") : undefined
            }
            lockedReason={
              emailLocked
                ? t("dashboards.alertsMenu.email.ineligible")
                : undefined
            }
            inputRef={emailSwitch}
            action={
              <SectionUnlock
                dashboard={dashboard}
                dataset="integrated_alerts"
                locked={emailLocked}
                unlockedFocus={emailSwitch}
              />
            }
          >
            {t("dashboards.alertsMenu.email.description")}
          </AlertRow>
          {withFires && (
            <AlertRow
              label={t("dashboards.alertsMenu.fires")}
              switchLabel={t("dashboards.alertsMenu.fires")}
              beta
              checked={firesOn}
              disabled={setEmail.isPending}
              onChange={(enabled) => setEmailEnabled(enabled, "viirs")}
              frequency={t("dashboards.alertsMenu.daily")}
              lockedReason={
                firesLocked
                  ? t("dashboards.alertsMenu.fires.ineligible")
                  : undefined
              }
              inputRef={firesSwitch}
              action={
                <SectionUnlock
                  dashboard={dashboard}
                  dataset="viirs"
                  locked={firesLocked}
                  unlockedFocus={firesSwitch}
                />
              }
            >
              {t("dashboards.alertsMenu.fires.description")}
            </AlertRow>
          )}
          <div className="h-[1px] bg-neutral-300" />
          <div className="flex gap-[8px] items-start text-neutral-500">
            <div className="shrink-0">
              <InfoIcon size={16} />
            </div>
            <p className="text-[12px] leading-[17px]">
              {t("dashboards.alertsMenu.myGfw")}
            </p>
          </div>
          <Link
            href="/subscriptions"
            className="text-[12px] underline text-primary-600"
          >
            {t("dashboards.alertsMenu.manage")}
          </Link>
        </div>
      </PopoverPopup>
    </Popover>
  );
}

function AlertRow({
  label,
  switchLabel,
  beta = false,
  checked,
  disabled,
  onChange,
  lockedReason,
  inputRef,
  action,
  frequency,
  children,
}: {
  label: string;
  /** The switch's accessible name, e.g. "Email alerts". */
  switchLabel: string;
  beta?: boolean;
  checked: boolean;
  disabled: boolean;
  onChange: (checked: boolean) => void;
  /** Why the row is locked; shown under the description and describes the switch. A reason disables the switch. */
  lockedReason?: string;
  inputRef?: RefObject<HTMLSpanElement | null>;
  /** Under the description: the row's way to unlock, or its outcome. */
  action?: ReactNode;
  /** How often the email comes, e.g. "Sent weekly". */
  frequency?: string;
  children: ReactNode;
}) {
  const reasonId = useId();
  return (
    <div className="flex gap-[12px] items-start">
      <Switch
        ref={inputRef}
        checked={checked}
        onCheckedChange={onChange}
        disabled={disabled || lockedReason !== undefined}
        aria-label={switchLabel}
        aria-describedby={lockedReason ? reasonId : undefined}
      />
      <div className="flex flex-col gap-[2px] flex-1 min-w-0">
        <div className="flex items-center gap-[6px]">
          <span className="text-[14px] font-medium text-neutral-900">
            {label}
          </span>
          {beta && <BetaTag />}
        </div>
        <p className="text-[12px] leading-[17px] text-neutral-500">
          {children}
        </p>
        {frequency && (
          <p className="text-[13px] font-medium text-neutral-600 pt-[4px]">
            {frequency}
          </p>
        )}
        {lockedReason && (
          <RowNote
            id={reasonId}
            fontWeight="medium"
            icon={<LockIcon size={14} />}
          >
            {lockedReason}
          </RowNote>
        )}
        {action}
      </div>
    </div>
  );
}

/** A caption line under a row's description: an icon and a short text. */
function RowNote({
  icon,
  iconColorClass,
  id,
  fontWeight,
  children,
}: {
  icon: ReactNode;
  iconColorClass?: string;
  id?: string;
  fontWeight?: "medium";
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={`mt-[6px] flex gap-[6px] items-center text-[12px] leading-[17px] text-neutral-600 ${
        fontWeight === "medium" ? "font-medium" : ""
      }`}
    >
      <div className={`shrink-0 ${iconColorClass ?? ""}`}>{icon}</div>
      {children}
    </div>
  );
}

/**
 * A locked row's way to unlock: the button that adds the row's template
 * (`ROW_COPY`), the section that makes the dashboard eligible for the row's
 * emails. Offered only where a single add button offers that template
 * (`useTemplateOffer`). The note shows only after this menu's own add of that
 * template. The page does not scroll to the new section: the menu stays open
 * where it is.
 */
function SectionUnlock({
  dashboard,
  dataset,
  locked,
  unlockedFocus,
}: {
  dashboard: Dashboard;
  /** The row's dataset: its template and copy come from `ROW_COPY`. */
  dataset: SubscriptionDataset;
  locked: boolean;
  /** Takes focus once this button's add unlocks the row, if focus has fallen to the page. */
  unlockedFocus: RefObject<HTMLSpanElement | null>;
}) {
  const { t } = useTranslation();
  const { template, addKey, addedKey } = ROW_COPY[dataset];
  const offer = useTemplateOffer(dashboard, template, locked);
  const apply = useApplyAnalysisTemplate(dashboard.id, {
    source: MENU_SOURCE,
    scrollToSection: false,
  });
  const added = useAppliedAnalysisTemplates(dashboard.id, MENU_SOURCE).includes(
    template
  );

  // The mutation belongs to the header copy that clicked (and resets when the
  // dashboard changes), so only that copy moves focus, once the button that
  // had it is gone.
  useEffect(() => {
    if (
      !locked &&
      apply.isSuccess &&
      document.activeElement === document.body
    ) {
      unlockedFocus.current?.focus({ preventScroll: true });
    }
  }, [locked, apply.isSuccess, unlockedFocus]);

  return (
    <>
      {offer && (
        <Button
          variant="outline"
          size="xs"
          className="self-start mt-[8px] h-[24px] px-[8px] gap-[4px] rounded-sm border-primary bg-white text-[12px] font-medium text-primary hover:bg-[#F0F4FF] disabled:opacity-100 disabled:border-primary/30 disabled:bg-primary/5 disabled:text-primary/60"
          disabled={offer !== "idle"}
          onClick={() => apply.mutate(template)}
        >
          {offer === "building" ? (
            <>
              <Spinner
                aria-hidden="true"
                aria-label={undefined}
                className="size-3"
              />
              {t("dashboards.alertsStrip.adding")}
            </>
          ) : (
            <>
              <PlusIcon size={14} />
              {t(addKey)}
            </>
          )}
        </Button>
      )}
      {/* Present before its text arrives, so screen readers announce it. */}
      <div role="status">
        {!locked && added && (
          <RowNote
            iconColorClass="text-green-500"
            icon={<CheckIcon size={14} weight="bold" />}
          >
            {t(addedKey)}
          </RowNote>
        )}
      </div>
    </>
  );
}

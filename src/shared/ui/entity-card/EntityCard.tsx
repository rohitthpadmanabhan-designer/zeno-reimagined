import { ArrowRightIcon } from "@phosphor-icons/react";
import { useRef, type MouseEvent, type ReactNode } from "react";

import { Switch } from "@/src/shared/ui/coss/switch";
import { cn } from "@/src/shared/lib/cn";
import { useTranslation } from "@/src/shared/lib/i18n";
import { tourAnchor, type TourAnchorId } from "@/src/shared/lib/tour-anchors";

import {
  ENTITY_KINDS,
  KIND_INFO_LABEL,
  VERIFICATION_EYEBROW,
  type AnalysisVerification,
  type EntityKind,
  type EyebrowSpec,
} from "./entity-kinds";
import { InfoButton } from "./InfoButton";
import { toggleAriaLabel, type ToggleVerb } from "./toggle-aria-label";

/** Side of the card's square thumbnail slot. */
export const ENTITY_CARD_THUMBNAIL_PX = 44;

/**
 * How the card responds to the user.
 * - `static`: it only shows (chat cards), with the heavier chat-card outline.
 * - `toggle`: a switch; a click anywhere on the row flips it.
 * - `link`: a button stretched over the whole card (e.g. open a dashboard);
 *   the actions and (i) stay separate controls above it.
 */
export type CardInteraction =
  | { mode: "static" }
  | {
      mode: "toggle";
      checked: boolean;
      onChange: (checked: boolean) => void;
      /** What the switch does; names it for assistive tech and analytics. Defaults to "map". */
      verb?: ToggleVerb;
      /** Status text beside the switch ("Add to dashboard", "Running..."). */
      status?: string;
      /** Disables the switch and the row click. */
      disabled?: boolean;
      /** Identifies the panel for analytics (GTM), on the switch. */
      dataPanel?: string;
    }
  | { mode: "link"; onClick: () => void; ariaLabel: string };

export interface EntityCardProps {
  kind: EntityKind;
  /** Analyses only: renders the merged SOURCE DATA / AI-ASSISTED ANALYSIS eyebrow. */
  verification?: AnalysisVerification;
  title: string;
  /** Mono meta line under the title ("annual · global · UMD"). */
  meta?: string;
  /** Small trailing badge after the text (VIEW ONLY). */
  badge?: ReactNode;
  /** Fills a 44px square (image, area outline, glyph). The kind's glyph when omitted. */
  thumbnail?: ReactNode;
  /** Shows the kind eyebrow (AREA, DATA, …) — chat cards, where no panel header says it. */
  showKind?: boolean;
  interaction?: CardInteraction;
  /** Shows the (i) button. */
  onInfo?: () => void;
  /** (i) tooltip; defaults per kind ("Show dataset info", "View analysis"). */
  infoLabel?: string;
  /** Buttons before the (i) and the switch (locate, kebab, Try again). */
  actions?: ReactNode;
  /**
   * Marks the whole card as a guided-tour target (see `tour-anchors`). On the
   * root because the lists often wrap cards in `display: contents` boxes,
   * which have no size for a spotlight to measure.
   */
  tourAnchorId?: TourAnchorId;
}

/**
 * The compact row behind every card in the app: thumbnail, optional eyebrow,
 * title, meta, then badge, actions, (i) and the control. Width comes from the
 * list it sits in.
 */
export function EntityCard({
  kind,
  verification,
  title,
  meta,
  badge,
  thumbnail,
  showKind = false,
  interaction = { mode: "static" },
  onInfo,
  infoLabel,
  actions,
  tourAnchorId,
}: EntityCardProps) {
  const { t } = useTranslation();
  const switchRef = useRef<HTMLSpanElement>(null);
  const trailingRef = useRef<HTMLDivElement>(null);
  const toggle = interaction.mode === "toggle" ? interaction : null;
  const link = interaction.mode === "link" ? interaction : null;
  const toggleable = !!toggle && !toggle.disabled;
  const clickable = toggleable || !!link;

  /** True for a click on the row itself — not on a child control or a portal. */
  function isRowClick(e: MouseEvent<HTMLDivElement>): boolean {
    const target = e.target as Node;
    // React bubbles clicks from portals (menus, dialogs) through here.
    if (!e.currentTarget.contains(target)) return false;
    // Actions, (i) and the switch handle their own clicks.
    if (trailingRef.current?.contains(target)) return false;
    if (switchRef.current?.contains(target)) return false;
    return true;
  }

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    if (isRowClick(e)) switchRef.current?.click();
  }

  const kindSpec = ENTITY_KINDS[kind];
  const KindIcon = kindSpec.Icon;
  const verified = verification && VERIFICATION_EYEBROW[verification];
  const eyebrow: EyebrowSpec | null = verified
    ? { ...verified, label: t(verified.labelKey) }
    : showKind
      ? {
          label: kindSpec.label,
          color: kindSpec.color,
          Icon: kindSpec.plainEyebrow ? undefined : KindIcon,
        }
      : null;

  return (
    <div
      className={cn(
        "group flex w-full min-w-0 shrink-0 items-center gap-[10px] rounded-[4px] bg-white p-[6px] transition-[border-color,background-color] duration-150 ease-out",
        toggle?.checked
          ? "border-2 border-primary"
          : interaction.mode === "static"
            ? "border border-[rgba(19,22,25,0.3)]"
            : "border border-[var(--zeno-neutral-300)]",
        clickable && "cursor-pointer hover:bg-[#FAFBFC]",
        link && "relative active:border-[#0049AA] active:bg-[#F0F4FF]"
      )}
      onClick={toggleable ? handleClick : undefined}
      {...(tourAnchorId ? tourAnchor(tourAnchorId) : undefined)}
    >
      {link && (
        // Over the border too (-1px), so its focus ring sits where the card's
        // edge is.
        <button
          type="button"
          aria-label={link.ariaLabel}
          onClick={link.onClick}
          className="absolute -inset-px cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049AA]"
        />
      )}
      <div
        className="flex shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#fafafa]"
        style={{
          width: `${ENTITY_CARD_THUMBNAIL_PX}px`,
          height: `${ENTITY_CARD_THUMBNAIL_PX}px`,
        }}
      >
        {thumbnail ?? <KindIcon size={20} color={kindSpec.color} />}
      </div>
      <div className="min-w-0 flex-1">
        {eyebrow && <Eyebrow spec={eyebrow} />}
        <p className="truncate font-sans text-xs font-semibold leading-[1.5] text-[#3A4048]">
          {title}
        </p>
        {meta && (
          <p className="truncate font-mono text-[10px] leading-4 text-[#656E7B]">
            {meta}
          </p>
        )}
      </div>
      {badge}
      {(actions || onInfo) && (
        <div
          ref={trailingRef}
          className={cn(
            "flex shrink-0 items-center gap-1",
            // Above the link button, which would otherwise take their clicks.
            link && "relative z-1"
          )}
        >
          {actions}
          {onInfo && (
            <InfoButton
              title={title}
              label={infoLabel ?? KIND_INFO_LABEL[kind]}
              onClick={onInfo}
            />
          )}
        </div>
      )}
      {toggle && (
        <div className="flex shrink-0 items-center gap-[6px]">
          {toggle.status && (
            <span className="whitespace-nowrap font-mono text-[10px] leading-4 text-[#656E7B]">
              {toggle.status}
            </span>
          )}
          <Switch
            ref={switchRef}
            checked={toggle.checked}
            onCheckedChange={(checked) => toggle.onChange(checked)}
            disabled={toggle.disabled}
            aria-label={toggleAriaLabel(
              toggle.verb ?? "map",
              title,
              toggle.checked
            )}
            data-panel={toggle.dataPanel}
          />
        </div>
      )}
      {link && (
        <div
          className="mr-1 shrink-0 text-[#656E7B] opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100"
          aria-hidden="true"
        >
          <ArrowRightIcon size={18} />
        </div>
      )}
    </div>
  );
}

function Eyebrow({ spec }: { spec: EyebrowSpec }) {
  const { Icon } = spec;
  return (
    <div className="flex min-w-0 items-center gap-1">
      {Icon && (
        <Icon
          size={12}
          color={spec.iconColor ?? spec.color}
          weight={spec.iconWeight}
        />
      )}
      <span
        className="truncate font-mono text-[10px] font-normal uppercase leading-4 tracking-[0.5px]"
        style={{ color: spec.color }}
      >
        {spec.label}
      </span>
    </div>
  );
}

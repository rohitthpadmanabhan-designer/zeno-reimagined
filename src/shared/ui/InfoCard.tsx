import { ArrowRightIcon } from "@phosphor-icons/react";
import * as React from "react";
import { cn } from "@/src/shared/lib/cn";

export interface InfoCardProps {
  /** Element rendered inside the left 80x80 thumbnail slot — image or icon. */
  thumbnail: React.ReactNode;
  /** Background applied to the thumbnail slot. Defaults to white. */
  thumbnailBg?: string;
  /** Small uppercase mono label above the title (e.g. "ANALYSIS", "DATA"). */
  typeLabel?: string;
  /** Hex color for the type label. */
  typeLabelColor?: string;
  /** Optional icon rendered immediately before the type label. */
  typeLabelIcon?: React.ReactNode;
  /** Bold sans-serif title text. */
  title: string;
  /** Mono caption shown under the title. */
  description?: string;
  onClick?: () => void;
  /** When true, swaps the gray border for a primary highlight border. */
  selected?: boolean;
  /** Optional action node (e.g. info icon) anchored to the right of the title row. */
  titleActions?: React.ReactNode;
  /** Optional action node placed inline after the description text. */
  descriptionActions?: React.ReactNode;
  /** Opts into the navigation-card treatment: a right arrow revealed on
   * hover and a pressed state that tints the card (primary shades) while
   * active. Pair with onClick. */
  interactive?: boolean;
  /** Accessible label for the interactive button role. Also serves as a
   * stable identifier for analytics (GTM). */
  ariaLabel?: string;
}

export function InfoCard({
  thumbnail,
  thumbnailBg = "#FFFFFF",
  typeLabel,
  typeLabelColor = "#656E7B",
  typeLabelIcon,
  title,
  description,
  onClick,
  selected = false,
  titleActions,
  descriptionActions,
  interactive = false,
  ariaLabel,
}: InfoCardProps) {
  const resolvedThumbnailBg =
    thumbnailBg === "gray.100" ? "#F4F4F5" : thumbnailBg;

  return (
    <div
      className={cn(
        "group relative flex h-20 w-full flex-row items-center overflow-hidden rounded-[4px] bg-white transition-[border-color,background] duration-150 ease-out",
        selected
          ? "border-2 border-primary"
          : "border border-[rgba(19,22,25,0.3)]",
        onClick ? "cursor-pointer" : "cursor-default",
        onClick &&
          !interactive &&
          !selected &&
          "hover:border-[var(--zeno-primary-300)]",
        interactive &&
          onClick &&
          "active:border-[#0049AA] active:bg-[#F0F4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0049AA]"
      )}
      onClick={onClick}
      role={interactive && onClick ? "button" : undefined}
      aria-label={interactive && onClick ? ariaLabel : undefined}
      tabIndex={interactive && onClick ? 0 : undefined}
      onKeyDown={
        interactive && onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div
        className="flex h-20 min-h-20 w-20 shrink-0 items-center justify-center border-r border-[rgba(19,22,25,0.1)]"
        style={{ backgroundColor: resolvedThumbnailBg }}
      >
        {thumbnail}
      </div>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-[2px] py-0 pl-4",
          interactive ? "pr-[44px]" : "pr-4"
        )}
      >
        {typeLabel && (
          <div className="flex min-w-0 items-center gap-1">
            {typeLabelIcon}
            <span
              className="truncate font-mono text-[10px] font-normal uppercase leading-4 tracking-[0.5px]"
              style={{ color: typeLabelColor }}
            >
              {typeLabel}
            </span>
          </div>
        )}
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-sans text-xs font-medium leading-[1.5] text-[#3A4048]">
            {title}
          </span>
          {titleActions}
        </div>
        {(description || descriptionActions) && (
          <div className="flex min-w-0 items-center gap-2">
            {description && (
              <span className="min-w-0 flex-1 truncate font-mono text-[10px] font-normal leading-4 text-[#656E7B]">
                {description}
              </span>
            )}
            {descriptionActions}
          </div>
        )}
      </div>
      {interactive && (
        <div
          className="pointer-events-none absolute right-4 top-1/2 flex -translate-y-1/2 text-[#656E7B] opacity-0 transition-[opacity,color] duration-150 ease-out group-hover:opacity-100 group-active:text-[#0049AA]"
          aria-hidden="true"
        >
          <ArrowRightIcon size={20} color="currentColor" />
        </div>
      )}
    </div>
  );
}

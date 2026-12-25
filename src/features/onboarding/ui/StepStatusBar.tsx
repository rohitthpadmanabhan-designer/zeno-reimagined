"use client";

import {
  ChatCircleDotsIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  HandPointingIcon,
  HourglassIcon,
  ProhibitIcon,
  SkipForwardIcon,
  WarningCircleIcon,
  type Icon,
  type IconWeight,
} from "@phosphor-icons/react";

import { cn } from "@/src/shared/lib/cn";
import type { StepStatusTone } from "../model/step-policy";

/** A step's status, or the note that the tour skipped a step. */
export type StatusBarTone = StepStatusTone | "skipped";

/** The words a status bar shows, and how it looks. */
export interface StatusLine {
  readonly tone: StatusBarTone;
  readonly text: string;
}

interface Look {
  readonly className: string;
  readonly icon: Icon;
  readonly weight?: IconWeight;
  readonly spin?: boolean;
}

const LOOKS: Record<StatusBarTone, Look> = {
  turn: {
    className: "bg-lime-50 border-lime-200 text-lime-800",
    icon: HandPointingIcon,
  },
  wait: {
    className:
      "bg-[var(--zeno-primary-50)] border-[var(--zeno-primary-200)] text-[var(--zeno-primary-700)]",
    icon: CircleNotchIcon,
    spin: true,
  },
  slow: {
    className: "bg-orange-50 border-orange-200 text-orange-800",
    icon: HourglassIcon,
  },
  done: {
    className: "bg-green-50 border-green-200 text-green-800",
    icon: CheckCircleIcon,
    weight: "fill",
  },
  failed: {
    className: "bg-red-50 border-red-200 text-red-800",
    icon: WarningCircleIcon,
    weight: "fill",
  },
  asked: {
    className:
      "bg-[var(--zeno-primary-50)] border-[var(--zeno-primary-200)] text-[var(--zeno-primary-700)]",
    icon: ChatCircleDotsIcon,
  },
  blocked: {
    className: "bg-neutral-100 border-neutral-300 text-neutral-700",
    icon: ProhibitIcon,
  },
  skipped: {
    className: "bg-neutral-100 border-neutral-300 text-neutral-700",
    icon: SkipForwardIcon,
  },
};

/**
 * One line of status in the popover footer: an icon and words in the tone's
 * colours, so the state never rests on colour alone. Not a live region: the
 * overlay announces status changes in its own.
 */
export function StepStatusBar({ tone, text }: StatusLine) {
  const { className, icon: StatusIcon, weight, spin } = LOOKS[tone];
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-xs leading-[1.45]",
        className
      )}
      data-status={tone}
    >
      <span
        className={cn(
          "mt-px inline-flex shrink-0 text-[14px]",
          spin && "animate-spin motion-reduce:animate-none"
        )}
        aria-hidden
      >
        <StatusIcon weight={weight} />
      </span>
      <span className="font-medium">{text}</span>
    </div>
  );
}

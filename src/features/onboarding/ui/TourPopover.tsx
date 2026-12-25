"use client";

import { MinusIcon, XIcon } from "@phosphor-icons/react";
import { useEffect, useState, type ReactNode, type Ref } from "react";

import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import type { PopoverPlacement } from "../lib/geometry";
import { StepStatusBar, type StatusLine } from "./StepStatusBar";

export const POPOVER_WIDTH_PX = 360;
export const POPOVER_WIDE_WIDTH_PX = 480;

/** Footer buttons the copy names: the default move on, and the skip. */
export const NEXT_LABEL = "Next";
export const SKIP_STEP_LABEL = "Skip step";
/** On a docked step: back to the full view (veil, ring and the step's text). */
export const SHOW_GUIDE_LABEL = "Show the guide";
/** Beside Close: docks the step, as a press in its target does. */
export const MINIMIZE_LABEL = "Minimize";

function ProgressDots({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-[width,background] duration-200",
            i === current
              ? "w-4 bg-primary"
              : i < current
                ? "w-1.5 bg-[var(--zeno-primary-400)]"
                : "w-1.5 bg-neutral-500"
          )}
        />
      ))}
    </div>
  );
}

const FADE = "opacity 0.2s ease, visibility 0.2s";
const GLIDE = "left 0.35s ease, top 0.35s ease";

function useGlideOnceVisible(visible: boolean): boolean {
  const [glide, setGlide] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const frame = window.requestAnimationFrame(() => setGlide(true));
    return () => {
      window.cancelAnimationFrame(frame);
      setGlide(false);
    };
  }, [visible]);
  return glide && visible;
}

export interface TourPopoverProps {
  ref?: Ref<HTMLDivElement>;
  visible: boolean;
  placement: PopoverPlacement;
  wide: boolean;
  docked: boolean;
  eyebrow?: string;
  title: string;
  body: ReactNode;
  stepNumber: number;
  stepCount: number;
  awaitingAction: boolean;
  status: StatusLine | null;
  notice: string | null;
  ctaLabel: string;
  secondaryLabel?: string;
  showBack: boolean;
  showSkipStep: boolean;
  onNext: () => void;
  onSkipStep: () => void;
  onBack: () => void;
  onSecondary?: () => void;
  onShowGuide: () => void;
  onMinimize?: () => void;
  onClose: () => void;
}

/** Arrow square pinned to the popover edge that faces the target. */
function Arrow({ placement }: { placement: PopoverPlacement }) {
  if (!placement.side) return null;
  const half = 7;
  const along = placement.arrowOffset - half;
  const pos =
    placement.side === "right"
      ? { left: `-${half}px`, top: `${along}px` }
      : placement.side === "left"
        ? { right: `-${half}px`, top: `${along}px` }
        : placement.side === "bottom"
          ? { top: `-${half}px`, left: `${along}px` }
          : { bottom: `-${half}px`, left: `${along}px` };
  return (
    <div
      className="absolute h-[14px] w-[14px] rotate-45 bg-background"
      style={pos}
    />
  );
}

export function TourPopover(props: TourPopoverProps) {
  const {
    ref,
    visible,
    placement,
    wide,
    docked,
    eyebrow,
    title,
    body,
    stepNumber,
    stepCount,
    awaitingAction,
    status,
    notice,
    ctaLabel,
    secondaryLabel,
    showBack,
    showSkipStep,
    onNext,
    onSkipStep,
    onBack,
    onSecondary,
    onShowGuide,
    onMinimize,
    onClose,
  } = props;
  const glide = useGlideOnceVisible(visible);
  const showMinimize = !!onMinimize && !docked;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby="onboarding-step-title"
      tabIndex={-1}
      className={cn(
        "pointer-events-auto fixed flex max-h-[calc(100dvh-24px)] max-w-[calc(100vw-24px)] flex-col rounded-lg bg-background shadow-lg outline-none motion-reduce:transition-none",
        visible ? "visible opacity-100" : "invisible opacity-0"
      )}
      style={{
        left: `${placement.x}px`,
        top: `${placement.y}px`,
        width: `${wide ? POPOVER_WIDE_WIDTH_PX : POPOVER_WIDTH_PX}px`,
        transition: glide ? `${FADE}, ${GLIDE}` : FADE,
      }}
    >
      <Arrow placement={placement} />
      <div className="relative shrink-0 px-5 pt-4">
        {showMinimize && (
          <Button
            size="icon-xs"
            variant="ghost"
            className="absolute top-2 right-9"
            aria-label={MINIMIZE_LABEL}
            onClick={onMinimize}
          >
            <MinusIcon />
          </Button>
        )}
        <Button
          size="icon-xs"
          variant="ghost"
          className="absolute top-2 right-2"
          aria-label="Close tour"
          onClick={onClose}
        >
          <XIcon />
        </Button>
        {eyebrow && !docked && (
          <p className="mb-1 font-mono text-[10px] tracking-[0.06em] text-primary uppercase">
            {eyebrow}
          </p>
        )}
        <p
          id="onboarding-step-title"
          className={cn(
            "mb-1.5 text-base leading-[1.3] font-semibold",
            showMinimize ? "pr-11" : "pr-6"
          )}
        >
          {title}
        </p>
      </div>
      {!docked && (
        <div className="min-h-0 overflow-y-auto px-5 pb-3">
          <div className="text-sm leading-[1.55] [&_ol]:mb-2 [&_ol]:pl-[18px] [&_ol_li]:my-0.5 [&_ol_li]:list-decimal [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:mb-2 [&_ul]:pl-[18px] [&_ul_li]:my-0.5 [&_ul_li]:list-disc">
            {body}
          </div>
        </div>
      )}
      <div className="flex shrink-0 flex-col gap-2.5 px-5 pt-1 pb-4">
        {notice && <StepStatusBar tone="skipped" text={notice} />}
        {status && <StepStatusBar tone={status.tone} text={status.text} />}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {docked && (
              <Button size="xs" variant="ghost" onClick={onShowGuide}>
                {SHOW_GUIDE_LABEL}
              </Button>
            )}
            {!docked && (
              <>
                <ProgressDots current={stepNumber - 1} total={stepCount} />
                <span className="text-xs text-muted-foreground" aria-hidden>
                  {stepNumber} of {stepCount}
                </span>
                <span className="sr-only">
                  Step {stepNumber} of {stepCount}
                </span>
              </>
            )}
          </div>
          {secondaryLabel && onSecondary && (
            <Button size="xs" variant="ghost" onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          )}
          {showBack && (
            <Button size="xs" variant="outline" onClick={onBack}>
              Back
            </Button>
          )}
          {awaitingAction ? (
            showSkipStep && (
              <Button size="xs" variant="ghost" onClick={onSkipStep}>
                {SKIP_STEP_LABEL}
              </Button>
            )
          ) : (
            <Button size="xs" onClick={onNext}>
              {ctaLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

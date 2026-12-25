"use client";

import { XIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";

export interface ProfileNudgeBannerProps {
  onOpen: () => void;
  onDismiss: () => void;
}

/** The lighter, later ask: one line in the chat, after an answer. */
export function ProfileNudgeBanner({
  onOpen,
  onDismiss,
}: ProfileNudgeBannerProps) {
  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-md border border-[var(--zeno-primary-100)] bg-[var(--zeno-primary-25)] py-1.5 pr-1 pl-3"
    >
      <p className="min-w-0 flex-1 text-sm">
        Add a few details so Global Nature Watch can tailor answers to your
        work.
      </p>
      <Button size="xs" variant="outline" onClick={onOpen}>
        Add details
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="Not now"
        onClick={onDismiss}
      >
        <XIcon />
      </Button>
    </div>
  );
}

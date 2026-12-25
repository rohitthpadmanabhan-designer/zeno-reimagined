"use client";

import type * as React from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";

/** The list with `code` added, or removed when already there. */
export function toggleTopic(topics: string[], code: string): string[] {
  return topics.includes(code)
    ? topics.filter((t) => t !== code)
    : [...topics, code];
}

interface TopicPillsProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onToggle"
> {
  /** Topic code → label, from GET /api/profile/config. */
  topics: Record<string, string> | undefined;
  selected: string[];
  onToggle: (code: string) => void;
}

/**
 * The profile's topics as toggle pills, shared by User Profile
 * and the in-chat profile card.
 */
export function TopicPills({
  topics,
  selected,
  onToggle,
  className,
  ...rest
}: TopicPillsProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)} {...rest}>
      {Object.entries(topics ?? {}).map(([code, label]) => {
        const isSelected = selected.includes(code);
        return (
          // Some labels run to ~65 characters; buttons don't wrap by default,
          // so they would spill out of the narrow in-chat profile card.
          <Button
            key={code}
            size="xs"
            variant={isSelected ? "default" : "outline"}
            aria-pressed={isSelected}
            onClick={() => onToggle(code)}
            className={cn(
              "h-auto sm:h-auto min-h-6 max-w-full rounded-full py-0.5 text-start whitespace-normal before:rounded-full",
              !isSelected && "bg-background"
            )}
          >
            {label}
          </Button>
        );
      })}
    </div>
  );
}

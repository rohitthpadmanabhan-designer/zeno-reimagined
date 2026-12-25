"use client";

import {
  CalendarBlankIcon,
  MapPinIcon,
  StackSimpleIcon,
  ToggleRightIcon,
  type Icon,
  type IconWeight,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";

import {
  dailyPromptQuota,
  hasLimitedQuota,
  promptsExhausted,
} from "../api/app-adapter";
import { SKIP_STEP_LABEL } from "./TourPopover";
import { useAppValue } from "./use-app-value";

/**
 * Small bordered chip that shows a UI icon inline in running text. `weight`
 * matches an icon the app draws in another weight (the bold send arrow).
 */
export function InlineIcon({
  icon: IconComponent,
  weight,
}: {
  icon: Icon;
  weight?: IconWeight;
}) {
  return (
    <span className="mx-px inline-flex h-5 w-5 items-center justify-center rounded-sm border border-border bg-background align-[-3px] text-[13px]">
      <IconComponent weight={weight} />
    </span>
  );
}

/**
 * The switch on a catalog or area row. The copy calls it a toggle, the word
 * users in testing used, and shows this icon after the word.
 */
export function ToggleIcon() {
  return <InlineIcon icon={ToggleRightIcon} />;
}

/** A prompt shown as the user would type it. */
export function Example({ children }: { children: ReactNode }) {
  return (
    <div className="my-2 rounded-md border border-[#E0E2E5] bg-[#F4F5F6] px-3 py-2 text-sm">
      {children}
    </div>
  );
}

/** Secondary advice under the main copy. */
export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2 border-l-2 border-[#C3D16F] pl-2 text-xs text-muted-foreground">
      {children}
    </div>
  );
}

const INGREDIENTS = [
  {
    icon: <MapPinIcon />,
    title: "An area",
    text: "A country, region, park or your own area",
  },
  {
    icon: <StackSimpleIcon />,
    title: "A dataset",
    text: "Tree cover loss, land cover, alerts and more",
  },
  {
    icon: <CalendarBlankIcon />,
    title: "A time range",
    text: "“Since 2015”, “last year”, “2020 to 2024”",
  },
];

/** The three things a good question contains. */
export function Ingredients() {
  return (
    <div className="my-3 grid grid-cols-3 gap-2">
      {INGREDIENTS.map((i) => (
        <div key={i.title} className="rounded-md border border-border p-2.5">
          <div className="mb-0.5 flex items-center gap-1.5 text-primary">
            {i.icon}
            <span className="text-sm font-semibold text-foreground">
              {i.title}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">{i.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Two-up summary cards for the closing step. */
export function SummaryPair({
  items,
}: {
  items: readonly { title: ReactNode; text: ReactNode }[];
}) {
  return (
    <div className="my-3 grid grid-cols-2 gap-2">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="rounded-md border border-border px-2.5 py-2 text-xs"
        >
          <p className="mb-0.5 text-sm font-semibold">{item.title}</p>
          {item.text}
        </div>
      ))}
    </div>
  );
}

/** The status of a step that needs a prompt when none are left. */
export const BLOCKED_NOTE_SKIPPABLE = `No daily prompts left. Click ${SKIP_STEP_LABEL}.`;

/** Said where a step asks for a question and the user has no prompts left. */
export const NO_PROMPTS_TODAY =
  "You have used all your daily prompts. You get new prompts tomorrow.";

/**
 * What sending a question costs: one of the user's daily prompts. Null when
 * the allowance is effectively unlimited (internal accounts), as the header
 * meter treats it. `whenNoneLeft` is the copy for a user with none left today.
 *
 * It names no allowance: the auth store holds a default until /api/auth/me
 * answers, and has no sign of when the real one is in.
 */
export function dailyPromptsNote(
  total: number,
  exhausted: boolean,
  whenNoneLeft: string
): string | null {
  if (!hasLimitedQuota(total)) return null;
  if (exhausted) return whenNoneLeft;
  return "Sending this question uses 1 of your daily prompts.";
}

/** `dailyPromptsNote` as a tip, live from the server's last count. */
export function DailyPromptsNote({ whenNoneLeft }: { whenNoneLeft: string }) {
  const total = useAppValue(dailyPromptQuota);
  const exhausted = useAppValue(promptsExhausted);
  const note = dailyPromptsNote(total, exhausted, whenNoneLeft);
  return note ? <Tip>{note}</Tip> : null;
}

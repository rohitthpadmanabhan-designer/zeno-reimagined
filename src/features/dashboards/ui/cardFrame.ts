import { HERO_GRID_IMAGE } from "./heroGrid";

// The list card's outer frame, spread by `DashboardCard` and
// `DashboardCardSkeleton` so the skeleton swaps for the card without moving.
export const CARD_FRAME_CLASS =
  "min-h-[308px] bg-white border border-border border-t-2 border-t-primary rounded-sm";

export const CARD_FRAME_STYLE = {
  backgroundImage: HERO_GRID_IMAGE,
} as const;

// The card's content column. Text starts 48px down per the Figma cards list,
// just under the 24px actions menu that sits at the 20px top padding.
export const CARD_BODY_CLASS = "flex flex-col gap-2 p-5 pt-[48px]";

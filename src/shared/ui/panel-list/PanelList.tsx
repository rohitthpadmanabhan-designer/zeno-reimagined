import type { ReactNode } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { cn } from "@/src/shared/lib/cn";
import { CATALOG_CARD_WIDTH_PX } from "@/src/shared/lib/exploration-layout/exploration-layout";

/**
 * A column of cards at the exploration panels' card width, so the cards
 * themselves have none. Panels still on `CatalogCard` wrap their own until
 * they migrate.
 */
export function PanelList({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex max-w-full shrink-0 flex-col gap-[6px]"
      style={{ width: `${CATALOG_CARD_WIDTH_PX}px` }}
    >
      {children}
    </div>
  );
}

/** The muted message a panel shows instead of an empty list. */
export function PanelEmpty({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-sm text-muted-foreground">{children}</p>;
}

/** A labelled group of rows ("My areas", "Places"); a landmark region. */
export function PanelSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className="flex shrink-0 flex-col gap-[6px]">
      <p className="font-mono text-[10px] uppercase leading-4 tracking-[0.03em] text-[#656E7B]">
        {label}
      </p>
      {children}
    </section>
  );
}

/** The single-select pill row a panel filters its list with. */
export function PanelPills<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex shrink-0 flex-wrap gap-1 overflow-hidden">
      {options.map((option) => {
        const isActive = value === option.id;
        return (
          <Button
            key={option.id}
            variant="ghost"
            aria-pressed={isActive}
            onClick={() => onChange(option.id)}
            className={cn(
              "h-6 sm:h-6 min-h-6 rounded-full border px-2 py-1 text-xs sm:text-xs font-normal leading-4 shadow-none before:rounded-full",
              isActive
                ? "border-[var(--zeno-fg-link)] bg-[var(--zeno-fg-link)] text-white hover:bg-[var(--zeno-fg-link)]"
                : "border-[var(--zeno-neutral-300)] bg-[var(--zeno-neutral-300)] text-foreground hover:bg-[var(--zeno-neutral-400)]"
            )}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

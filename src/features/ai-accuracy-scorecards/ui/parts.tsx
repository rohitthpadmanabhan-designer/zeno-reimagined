import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Link } from "@/src/shared/lib/router";
import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import type { GroupStats } from "../model/types";
import { pct } from "../lib/format";
import {
  TIERS,
  tierFigure,
  tiersOf,
  type Tier,
  type TierKey,
} from "../lib/tiers";
import { TIER_COLORS } from "./palette";
import {
  DIMMED,
  FADE,
  MOTION_SAFE_CLASS,
  TipNote,
  TipRows,
  type ChartHover,
} from "./chart-hover";

/** Room above a panel scrolled into view (the page has no sticky header). */
const SCROLL_MARGIN = "16px";

export function Eyebrow({ children }: { readonly children: ReactNode }) {
  return (
    <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary">
      {children}
    </p>
  );
}

/** A small muted label over a block, e.g. "Got right". */
export function Caption({ children }: { readonly children: ReactNode }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">
      {children}
    </p>
  );
}

/** The bordered card every block of the page sits in. */
export function Panel({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-4 md:p-5",
        className
      )}
      {...props}
    />
  );
}

/** A dashboard section: heading, one-line explanation. */
export function Section({
  id,
  title,
  sub,
  action,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly sub: ReactNode;
  readonly action?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-8 md:py-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[760px]">
          <h2 id={`${id}-title`} className="text-xl font-semibold text-balance">
            {title}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A titled block of the methodology: a section (h2) or a part of one (h3). */
export function Block({
  id,
  title,
  lead,
  level = "h2",
  children,
}: {
  readonly id?: string;
  readonly title: string;
  readonly lead?: ReactNode;
  readonly level?: "h2" | "h3";
  readonly children?: ReactNode;
}) {
  const section = level === "h2";
  return (
    <section
      id={id}
      className={cn(
        "py-6",
        section ? "border-t-2 border-border" : "border-t border-border"
      )}
      style={{ scrollMarginTop: SCROLL_MARGIN }}
    >
      <h2 className={cn("mb-3 font-semibold", section ? "text-xl" : "text-lg")}>
        {title}
      </h2>
      {lead ? (
        <p className="mb-4 max-w-[72ch] text-muted-foreground">{lead}</p>
      ) : null}
      {children}
    </section>
  );
}

/** The standalone page's way back to the app. */
export function HomeLink() {
  return (
    <Link href="/" className="font-semibold text-primary hover:underline">
      ← GNW Horizon
    </Link>
  );
}

export function BackLink({ href }: { readonly href: string }) {
  return (
    <Link href={href} className="text-sm text-primary hover:underline">
      ← Back to the dashboard
    </Link>
  );
}

export function tierSwatchStyle(key: TierKey) {
  const backgroundColor = TIER_COLORS[key];
  // The empty "never" swatch needs an outline to show against the page.
  return key === "never"
    ? {
        backgroundColor,
        boxShadow: "inset 0 0 0 1px var(--color-border)",
      }
    : { backgroundColor };
}

/** A legend; with a hover, pointing at an item highlights its marks. */
export function Legend<K extends string>({
  items,
  hover,
}: {
  readonly items: readonly {
    readonly key: K;
    readonly label: string;
    readonly swatch: ReactNode;
  }[];
  readonly hover?: ChartHover<K>;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
      {items.map((item) => (
        <div
          key={item.key}
          className={cn(
            "flex items-center gap-1.5",
            hover?.active === item.key && "text-foreground"
          )}
          style={{
            opacity: hover?.dimmed(item.key) ? 0.45 : 1,
            transition: FADE,
          }}
          {...hover?.target(item.key)}
        >
          {item.swatch}
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function TierLegend() {
  return (
    <Legend
      items={TIERS.map((t) => ({
        key: t.key,
        label: t.label,
        swatch: (
          <span
            className="inline-block h-[10px] w-[10px] rounded-[2px]"
            style={tierSwatchStyle(t.key)}
          />
        ),
      }))}
    />
  );
}

/**
 * The four reliability tiers of a group as one stacked bar (decorative).
 * With a hover, each segment dims the others and shows its tooltip.
 */
export function TierSegments({
  stats,
  height = "12px",
  hover,
  tip,
}: {
  readonly stats: GroupStats;
  readonly height?: string;
  readonly hover?: ChartHover<TierKey>;
  readonly tip?: (tier: Tier) => ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex w-full gap-[2px] overflow-hidden rounded-[4px]",
        MOTION_SAFE_CLASS
      )}
      style={{ height }}
      aria-hidden
    >
      {tiersOf(stats).map((t) => {
        if (!t.count) return null;
        return (
          <div
            key={t.key}
            className="min-w-[2px]"
            style={{
              flex: `${t.count} 1 0`,
              ...tierSwatchStyle(t.key),
              opacity: hover?.dimmed(t.key) ? DIMMED : 1,
              transition: FADE,
            }}
            {...hover?.target(t.key, tip?.(t))}
          />
        );
      })}
    </div>
  );
}

/**
 * A group's tier bar with the breakdown on hover, in its section's tooltip.
 * It sits inside a row button, which carries the same words as its label,
 * so the bar itself takes no focus.
 */
export function TierBar({
  group,
  hover,
}: {
  readonly group: {
    readonly key: string;
    readonly label: string;
    readonly stats: GroupStats;
  };
  readonly hover: ChartHover<string>;
}) {
  const tip = (
    <>
      <TipNote>{group.label}</TipNote>
      <TipRows
        rows={tiersOf(group.stats).map((t) => ({
          key: t.key,
          color: TIER_COLORS[t.key],
          label: t.label,
          value: tierFigure(t),
        }))}
      />
    </>
  );
  return (
    <div className="w-full" {...hover.target(group.key, tip)}>
      <TierSegments stats={group.stats} />
    </div>
  );
}

/** Tier counts as inline facts, e.g. "Accurate every time 38". */
export function TierFacts({ stats }: { readonly stats: GroupStats }) {
  return (
    <>
      {tiersOf(stats).map((t) => (
        <span key={t.key}>
          {t.label} <b>{t.count}</b>
        </span>
      ))}
    </>
  );
}

/** "For X, users can expect an accurate answer every time on …". */
export function ReliabilitySentence({
  subject,
  stats,
}: {
  readonly subject: ReactNode;
  readonly stats: GroupStats;
}) {
  return (
    <p className="text-lg">
      For {subject}, users can expect an accurate answer every time on{" "}
      <b>{pct(stats.everyTime)} of questions</b>, and at least most of the time
      on {pct(stats.majority)}.
    </p>
  );
}

/** A detail panel that a row below it can bring back into view. */
export function DetailPanel({ style, ...props }: ComponentProps<typeof Panel>) {
  return (
    <Panel
      aria-live="polite"
      style={{ scrollMarginTop: SCROLL_MARGIN, ...style }}
      {...props}
    />
  );
}

/**
 * Master-detail selection for a list of groups: the selected item (the
 * first until one is picked) and a ref for the detail panel, which is
 * scrolled back into view when a row below it is picked.
 */
export function useRowSelection<T extends { readonly key: string }>(
  items: readonly T[]
) {
  const [key, setKey] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const selected = items.find((i) => i.key === key) ?? items[0];
  function select(next: string) {
    setKey(next);
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    detailRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "nearest",
    });
  }
  return { selected, select, detailRef };
}

/** One selectable group row: name, headline share, then a bar. */
export function SelectableRow({
  selected,
  onSelect,
  ariaLabel,
  title,
  sub,
  value,
  caption,
  children,
}: {
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly ariaLabel: string;
  readonly title: string;
  readonly sub: string;
  readonly value: string;
  readonly caption: string;
  readonly children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={ariaLabel}
      className={cn(
        "grid cursor-pointer grid-cols-[minmax(0,1fr)_5rem] items-center gap-2 rounded-md border p-3 text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:grid-cols-[minmax(0,16rem)_6rem_minmax(0,1fr)] md:gap-4",
        selected ? "border-primary bg-muted/40" : "border-border bg-card"
      )}
    >
      <div className="min-w-0">
        <p className="truncate font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{sub}</p>
      </div>
      <div className="text-right md:text-left">
        <p className="font-semibold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{caption}</p>
      </div>
      <div className="col-span-full min-w-0 md:col-auto">{children}</div>
    </button>
  );
}

/** A small segmented control of mutually exclusive options. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  readonly label: string;
  readonly options: readonly (readonly [T, string])[];
  readonly value: T;
  readonly onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center gap-0 rounded-md border border-border p-[2px]"
    >
      {options.map(([option, text]) => (
        <Button
          key={option}
          size="xs"
          variant={value === option ? "default" : "ghost"}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {text}
        </Button>
      ))}
    </div>
  );
}

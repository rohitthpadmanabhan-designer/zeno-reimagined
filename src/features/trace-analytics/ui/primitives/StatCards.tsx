export interface StatItem {
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
}

interface StatCardsProps {
  readonly items: readonly StatItem[];
  readonly columns?: number;
}

/** Compact metric tiles (Streamlit st.metric equivalent). */
export function StatCards({ items, columns }: StatCardsProps) {
  const cols = columns ?? Math.min(items.length, 5);
  const mdColsClass =
    cols === 1
      ? "md:grid-cols-1"
      : cols === 2
        ? "md:grid-cols-2"
        : cols === 3
          ? "md:grid-cols-3"
          : cols === 4
            ? "md:grid-cols-4"
            : "md:grid-cols-5";

  return (
    <div className={`grid grid-cols-2 gap-2 ${mdColsClass}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-0 rounded-sm bg-muted/40 px-3 py-2"
        >
          <p
            className="line-clamp-1 font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70"
            title={item.label}
          >
            {item.label}
          </p>
          <p className="line-clamp-1 text-base font-semibold tabular-nums">
            {item.value}
          </p>
          {item.hint ? (
            <p className="line-clamp-1 text-xs text-muted-foreground/70">
              {item.hint}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

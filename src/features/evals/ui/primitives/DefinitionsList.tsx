export interface DefinitionRow {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly description: string;
  /** Optional mono stat rendered beside the name (e.g. "7.3%"). */
  readonly stat?: string;
}

/**
 * The design artefact's definitions panel: mono eyebrow, then one row per
 * category — swatch, bold name, coloured mono stat, plain-English meaning.
 */
export function DefinitionsList({
  title = "Definitions",
  rows,
}: {
  readonly title?: string;
  readonly rows: readonly DefinitionRow[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/70">
        {title}
      </p>
      {rows.map((row) => (
        <div key={row.key} className="flex items-start gap-2">
          <span
            className="mt-1 h-[10px] w-[10px] shrink-0 rounded-[2px]"
            style={{ backgroundColor: row.color }}
          />
          <div>
            <span className="text-sm font-semibold">{row.label}</span>
            {row.stat ? (
              <span
                className="ml-2 font-mono text-sm"
                style={{ color: row.color }}
              >
                {row.stat}
              </span>
            ) : null}
            <p className="mt-0.5 text-xs text-muted-foreground">
              {row.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

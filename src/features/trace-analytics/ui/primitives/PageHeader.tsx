import { ReactNode } from "react";

interface PageHeaderProps {
  /** Mono uppercase eyebrow, e.g. "Zeno API · per-turn aggregates". */
  readonly eyebrow: string;
  readonly title: string;
  readonly description: ReactNode;
  /** Optional right-aligned actions. */
  readonly actions?: ReactNode;
}

/** Consistent page intro: eyebrow, title, one-paragraph description. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-3xl">
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70">
          {eyebrow}
        </p>
        <h2 className="text-lg font-semibold leading-snug">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  );
}

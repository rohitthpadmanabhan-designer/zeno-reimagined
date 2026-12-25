import { Fragment, useState } from "react";
import { ArrowSquareOutIcon, CaretDownIcon } from "@phosphor-icons/react";
import type { CitedArticleRef } from "@/app/lib/blog-citations";
import {
  blogSourceBranding,
  inferBlogSource,
  type BlogSource,
} from "@/app/lib/blog-source-branding";
import { cn } from "@/src/shared/lib/cn";
import { SourcePill } from "./BlogArticleCard";
import { BlogSourceIcon } from "./BlogSourceIcon";

interface BlogCitationsListProps {
  refs: CitedArticleRef[];
}

/** Distinct sources cited, in first-appearance order. */
function distinctSources(refs: CitedArticleRef[]): BlogSource[] {
  const seen = new Set<BlogSource>();
  const order: BlogSource[] = [];
  for (const { url, article } of refs) {
    const source = inferBlogSource(url, article.source);
    if (!seen.has(source)) {
      seen.add(source);
      order.push(source);
    }
  }
  return order;
}

/** Citation number chip mirroring the inline marker (mono, white, bordered). */
function NumberBadge({ number }: { number: string }) {
  return (
    <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border border-border bg-card px-1 py-0.5">
      <span className="font-mono text-[9px] leading-none font-semibold text-muted-foreground">
        {number}
      </span>
    </div>
  );
}

/** Compact brand-tinted square holding just the source glyph. */
function SourceIconBadge({ source }: { source: BlogSource }) {
  const branding = blogSourceBranding(source);
  return (
    <div
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border p-0.5"
      style={{
        backgroundColor: branding.pillBg,
        borderColor: branding.pillBorder,
      }}
    >
      <BlogSourceIcon source={source} size={12} />
    </div>
  );
}

/** One row in the expanded list: number, source glyph, title, open-in-new. */
function SourceRow({ item }: { item: CitedArticleRef }) {
  const { number, url, article } = item;
  const source = inferBlogSource(url, article.source);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex w-full items-start gap-2 py-0.5 text-[var(--zeno-fg-link)] no-underline hover:underline"
    >
      <div className="flex min-w-0 flex-1 items-start gap-1">
        <NumberBadge number={number} />
        <SourceIconBadge source={source} />
        <span className="min-w-0 flex-1 text-xs leading-4 text-[var(--zeno-fg-link)]">
          {article.title}
        </span>
      </div>
      <span className="inline-flex shrink-0 text-[var(--zeno-fg-link)]">
        <ArrowSquareOutIcon size={16} />
      </span>
    </a>
  );
}

/**
 * Sources footer shown at the end of an assistant reply that cites Insights
 * articles.
 */
export function BlogCitationsList({ refs }: BlogCitationsListProps) {
  const [open, setOpen] = useState(false);
  if (refs.length === 0) return null;

  const sources = distinctSources(refs);
  const total = refs.length;

  return (
    <div className="mt-3 flex w-full flex-col border-t border-border pt-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Hide sources" : "Show sources"}
        className="flex w-full cursor-pointer items-start justify-between gap-2 bg-transparent pb-1 text-left"
      >
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <span className="shrink-0 font-mono text-xs leading-5 text-muted-foreground">
            From
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap gap-1 py-1">
            {sources.map((source) => (
              <SourcePill key={source} source={source} iconSize={12} />
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="font-mono text-xs leading-5 whitespace-nowrap text-muted-foreground">
            {total} {total === 1 ? "source" : "sources"}
          </span>
          <span
            className={cn(
              "inline-flex text-muted-foreground transition-transform duration-150",
              open && "rotate-180"
            )}
          >
            <CaretDownIcon size={16} />
          </span>
        </div>
      </button>

      {open && (
        <div className="flex w-full flex-col gap-2 pt-3 pb-1">
          {refs.map((item, i) => (
            <Fragment key={item.article.slug}>
              <SourceRow item={item} />
              {i < refs.length - 1 && <div className="h-px w-full bg-border" />}
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

export default BlogCitationsList;

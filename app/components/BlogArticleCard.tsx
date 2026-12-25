import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { format } from "date-fns";
import type { BlogArticle } from "@/app/schemas/api/blogs/get";
import {
  blogSourceBranding,
  inferBlogSource,
} from "@/app/lib/blog-source-branding";
import { BlogSourceIcon } from "./BlogSourceIcon";

function formatLastmod(lastmod: string): string {
  if (!lastmod) return "";
  const date = new Date(lastmod);
  if (isNaN(date.getTime())) return "";
  return format(date, "MMM d, yyyy");
}

interface BlogArticleCardProps {
  article: BlogArticle;
  /** Link target; defaults to the article's canonical URL. */
  href?: string;
  variant?: "hover" | "compact";
}

function ArticleImage({
  article,
  height,
  source,
}: {
  article: BlogArticle;
  height: string;
  source: ReturnType<typeof inferBlogSource>;
}) {
  if (article.image) {
    return (
      <div className="shrink-0 overflow-hidden bg-muted" style={{ height }}>
        <img
          src={article.image}
          alt={article.image_alt || article.title}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center"
      style={{
        height,
        background:
          source === "other"
            ? "linear-gradient(135deg, #F4F5F7 0%, #FAFBFC 100%)"
            : "linear-gradient(135deg, #E8F0FC 0%, #F4F7FB 100%)",
      }}
    >
      <BlogSourceIcon
        source={source}
        size={source === "lcl" ? 80 : 36}
        wordmark={source === "lcl"}
      />
    </div>
  );
}

/**
 * Brand-tinted badge naming the article's source (WRI gold / LCL green).
 */
export function SourcePill({
  source,
  iconSize = 16,
}: {
  source: ReturnType<typeof inferBlogSource>;
  iconSize?: number;
}) {
  const branding = blogSourceBranding(source);

  return (
    <div
      className="flex shrink-0 items-center justify-center gap-1 rounded-[4px] border px-1 py-0.5"
      style={{
        backgroundColor: branding.pillBg,
        borderColor: branding.pillBorder,
      }}
    >
      <BlogSourceIcon source={source} size={iconSize} />
      <span
        className="font-mono text-[10px] leading-none tracking-[0.9px] whitespace-nowrap uppercase"
        style={{ color: branding.pillText }}
      >
        {branding.label}
      </span>
    </div>
  );
}

function SourceLabel({
  date,
  source,
}: {
  date: string;
  source: ReturnType<typeof inferBlogSource>;
}) {
  return (
    <div className="flex w-full items-center justify-between gap-2">
      <SourcePill source={source} />
      {date && (
        <span className="shrink-0 font-mono text-[10px] leading-4 tracking-[0.5px] whitespace-nowrap text-muted-foreground">
          {date}
        </span>
      )}
    </div>
  );
}

/**
 * Rich preview card for an Insights article (title, summary, hero image).
 */
export function BlogArticleCard({
  article,
  href,
  variant = "hover",
}: BlogArticleCardProps) {
  const link = href ?? article.url;
  const date = formatLastmod(article.lastmod);
  const summary = article.abstract;
  const source = inferBlogSource(article.url, article.source);
  const branding = blogSourceBranding(source);

  if (variant === "compact") {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-stretch overflow-hidden rounded-md border border-border bg-card no-underline transition-[border-color,box-shadow] duration-150 hover:border-[var(--zeno-primary-200)] hover:no-underline hover:shadow-sm"
      >
        <div className="w-24 min-w-24 self-stretch">
          <ArticleImage article={article} height="96px" source={source} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1 px-3 py-2.5">
          <SourceLabel date={date} source={source} />
          <p className="line-clamp-2 text-sm leading-[1.35] font-semibold text-foreground">
            {article.title}
          </p>
          {summary && (
            <p className="line-clamp-2 text-xs leading-[1.45] text-muted-foreground">
              {summary}
            </p>
          )}
        </div>
      </a>
    );
  }

  return (
    <div>
      <ArticleImage article={article} height="80px" source={source} />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex flex-col gap-4">
          <SourceLabel date={date} source={source} />
          <div className="flex flex-col gap-1">
            <p className="line-clamp-3 text-sm leading-5 font-semibold text-foreground">
              {article.title}
            </p>
            {summary && (
              <p className="line-clamp-3 text-sm leading-5 text-muted-foreground">
                {summary}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="h-px w-full bg-border" />
          <div className="flex items-center gap-1 text-xs text-[var(--zeno-fg-link)]">
            {branding.readOn ? `Read on ${branding.readOn}` : "Read article"}{" "}
            <ArrowSquareOutIcon size={16} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogArticleCard;

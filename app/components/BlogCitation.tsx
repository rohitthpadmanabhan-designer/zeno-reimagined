import { PreviewCard } from "@base-ui/react/preview-card";
import type { BlogArticle } from "@/app/schemas/api/blogs/get";
import {
  blogSourceBranding,
  inferBlogSource,
} from "@/app/lib/blog-source-branding";
import { BlogArticleCard, SourcePill } from "./BlogArticleCard";
import { BlogSourceIcon } from "./BlogSourceIcon";

interface BlogCitationProps {
  /** Citation number from the markdown marker, e.g. "1". */
  number: string;
  /** Insights article URL the marker points to. */
  url: string;
  /** Card metadata from agent state `cited_articles`. */
  article?: BlogArticle;
}

function FallbackCard({
  url,
  source,
}: {
  url: string;
  source: ReturnType<typeof inferBlogSource>;
}) {
  return (
    <div className="flex flex-col gap-3 p-4">
      <SourcePill source={source} />
      <p className="text-xs break-all text-muted-foreground">{url}</p>
    </div>
  );
}

/**
 * Inline citation chip rendered in place of `[N](url)` markers in
 * assistant replies.
 */
export function BlogCitation({ number, url, article }: BlogCitationProps) {
  const source = inferBlogSource(url, article?.source);
  const branding = blogSourceBranding(source);

  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger
        delay={200}
        closeDelay={150}
        render={
          <a
            data-citation=""
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Citation ${number}: ${article?.title ?? branding.label}`}
            className="mx-px inline-flex cursor-pointer items-center justify-center gap-0.5 rounded-[4px] border px-1 py-0.5 align-super font-mono text-[8px] leading-none font-semibold tracking-[0.9px] transition-[filter] duration-150 hover:brightness-95"
            style={{
              backgroundColor: branding.pillBg,
              color: branding.pillText,
              borderColor: branding.pillBorder,
            }}
          >
            <BlogSourceIcon source={source} size={10} />
            {number}
          </a>
        }
      />
      <PreviewCard.Portal>
        <PreviewCard.Positioner side="top" sideOffset={6} className="z-50">
          <PreviewCard.Popup className="w-[340px] max-w-[90vw] overflow-hidden rounded-lg border border-border bg-card p-0 shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-inherit no-underline hover:no-underline"
            >
              {article ? (
                <BlogArticleCard article={article} href={url} variant="hover" />
              ) : (
                <FallbackCard url={url} source={source} />
              )}
            </a>
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}

export default BlogCitation;

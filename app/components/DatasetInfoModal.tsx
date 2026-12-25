import { Fragment, type ReactNode } from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import type { DatasetCardInfo } from "@/app/utils/datasetCardInfo";
import { DATASET_FACTS } from "@/app/utils/datasetMeta";
import { ENTITY_KINDS } from "@/src/shared/ui/entity-card";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogDescription,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";
import { Separator } from "@/src/shared/ui/coss/separator";

interface DatasetInfoModalProps extends DatasetCardInfo {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Set when opened from the map legend: the eyebrow says the data is on the
   * map, and `note` says how the map uses it (an "On this map" section).
   */
  onMap?: { note?: string };
}

/**
 * Source links in catalog prose. Without this the markdown links the catalog
 * already writes (David's LGMS sources, tree_cover.yml, global_land_cover.yml,
 * …) render in the body text colour with no underline, and follow in the same
 * tab — navigating the app away and losing chat state.
 */
export const markdownComponents: Components = {
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="break-words text-blue-600 underline"
    >
      {children}
    </a>
  ),
};

export function DatasetInfoModal({
  isOpen,
  onClose,
  dataset,
  img,
  onMap,
}: DatasetInfoModalProps) {
  const facts = DATASET_FACTS.flatMap(({ field, label }) => {
    const value = dataset[field];
    return value ? [{ label, value }] : [];
  });

  const sections: { title: string; body?: string; action?: ReactNode }[] = [
    { title: "On this map", body: onMap?.note },
    { title: "Description", body: dataset.description },
    { title: "Methodology", body: dataset.methodology },
    { title: "Cautions", body: dataset.cautions },
    {
      title: "Citation",
      body: dataset.citation,
      action: dataset.citation && (
        <CopyCitationButton citation={dataset.citation} />
      ),
    },
  ];

  const visibleSections = sections.filter((s) => s.body);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPopup className="max-h-[85vh] max-w-3xl rounded-[8px] p-10">
        <div className="mb-5 flex items-start gap-4 pr-6">
          {img && (
            <img
              src={img}
              alt=""
              className="size-16 shrink-0 rounded-[6px] border border-border object-cover"
            />
          )}
          <div className="min-w-0">
            <p
              className="font-mono text-[10px] leading-4 font-normal tracking-[0.03em] uppercase"
              style={{ color: ENTITY_KINDS.dataset.color }}
            >
              {ENTITY_KINDS.dataset.label}
              {onMap && " · On the map"}
            </p>
            <DialogTitle className="text-xl font-bold">
              {dataset.dataset_name}
            </DialogTitle>
            {dataset.summary && (
              <p className="mt-1 text-base text-gray-600">{dataset.summary}</p>
            )}
          </div>
        </div>

        {facts.length > 0 && (
          <dl className="mr-6 mb-5 flex shrink-0 flex-wrap gap-px overflow-hidden rounded-[6px] border border-border bg-border">
            {facts.map(({ label, value }) => (
              <div
                key={label}
                className="flex-1 basis-[120px] bg-[var(--zeno-primary-50)] px-3 py-2.5"
              >
                <dt className="font-mono text-[10px] leading-4 font-normal tracking-[0.03em] text-muted-foreground uppercase">
                  {label}
                </dt>
                <dd className="text-sm font-semibold first-letter:uppercase">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <DialogPanel className="min-h-0 flex-1 overflow-y-auto p-0 pr-6 pb-6">
          <DialogDescription
            render={<div />}
            className="flex flex-col gap-5 [&_li]:break-words [&_p]:break-words"
          >
            {visibleSections.map(({ title, body, action }, index) => (
              <Fragment key={title}>
                {index > 0 && <Separator />}
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-500">
                      {title}
                    </h3>
                    {action}
                  </div>
                  <ReactMarkdown
                    remarkPlugins={[remarkBreaks]}
                    components={markdownComponents}
                  >
                    {body}
                  </ReactMarkdown>
                </div>
              </Fragment>
            ))}
          </DialogDescription>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}

/**
 * Copies the citation as plain text: a markdown link keeps its URL, as the
 * URL alone when the link text is the URL and as `text (url)` when the text
 * is a name, and emphasis marks go.
 */
function CopyCitationButton({ citation }: { citation: string }) {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const plainCitation = citation
    .replace(/\[([^\]]*)\]\(([^)]*)\)/g, (_, text: string, url: string) =>
      text === url ? text : `${text} (${url})`
    )
    .replace(/\*/g, "");

  return (
    <Button
      size="xs"
      variant="outline"
      onClick={() => copyToClipboard(plainCitation)}
    >
      {isCopied ? <CheckIcon /> : <CopyIcon />}
      {isCopied ? "Copied" : "Copy citation"}
    </Button>
  );
}

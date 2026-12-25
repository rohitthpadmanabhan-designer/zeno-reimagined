import type { ReactElement } from "react";
import ReactMarkdown from "react-markdown";
import { markdownComponents } from "@/app/components/DatasetInfoModal";
import type { ImageryMetadata } from "@/app/constants/planet-metadata";
import { imageryCitation } from "@/app/utils/imagery";
import { useTranslation } from "@/src/shared/lib/i18n";
import {
  Dialog,
  DialogDescription,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/src/shared/ui/coss/dialog";
import { Separator } from "@/src/shared/ui/coss/separator";

/**
 * Full provider metadata (Planet's is several paragraphs, too long for the
 * legend's info popover), styled after the catalog's DatasetInfoModal. The
 * citation is filled with the live capture's year and today's date.
 */
export function ImageryInfoDialog(props: {
  metadata: ImageryMetadata;
  imageDate?: string;
  /** The element that opens the dialog (the legend's info button). */
  children: ReactElement;
}) {
  const { metadata, imageDate, children } = props;
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger render={children} />
      <DialogPopup className="max-w-3xl rounded-[8px] p-10">
        <DialogTitle className="mb-4 pr-6 text-xl font-bold">
          {metadata.title}
        </DialogTitle>
        <DialogPanel className="max-h-[70vh] overflow-y-auto p-0 pr-6 pb-6">
          <DialogDescription render={<div />} className="flex flex-col gap-5">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 md:grid-cols-[max-content_1fr]">
              {metadata.facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="pt-0.5 text-xs font-semibold text-gray-500 uppercase">
                    {fact.label}
                  </dt>
                  <dd className="text-sm">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <Separator />
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-500">
                {t("legend.imagery.info.overview")}
              </h3>
              <div className="[&_p+p]:mt-3">
                <ReactMarkdown components={markdownComponents}>
                  {metadata.overview}
                </ReactMarkdown>
              </div>
            </div>
            <Separator />
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-500">
                {t("legend.imagery.info.citation")}
              </h3>
              <p>{imageryCitation(metadata.citation, imageDate, new Date())}</p>
            </div>
          </DialogDescription>
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}

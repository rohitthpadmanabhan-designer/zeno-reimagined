import { UploadSimpleIcon } from "@phosphor-icons/react";
import { useRef } from "react";

import { Trans, useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Dialog,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/src/shared/ui/coss/dialog";

import type { UploadedAreas } from "../model/uploaded-areas";
import { AreaUploadDropzone } from "./AreaUploadDropzone";
import { useAreaUpload } from "./useAreaUpload";

/**
 * The custom-area upload dialog used by every entry point (map areas panel,
 * new-dashboard screen). It validates, uploads and reports errors; the caller
 * decides what happens to the created areas via `onUploaded`, after which the
 * dialog closes itself.
 */
export function AreaUploadDialog({
  open,
  onOpenChange,
  onUploaded,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: (result: UploadedAreas) => void;
}) {
  const { t } = useTranslation();
  const upload = useAreaUpload({ enabled: open });
  const contentRef = useRef<HTMLDivElement>(null);
  const { file, isUploading, clear } = upload;

  const requestOpenChange = (next: boolean) => {
    if (next === open) return;
    if (!next && isUploading) return;
    if (!next) clear();
    onOpenChange(next);
  };

  const handleUpload = async () => {
    const result = await upload.upload();
    if (!result) return;
    onUploaded(result);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={requestOpenChange}>
      <DialogPopup
        ref={contentRef}
        initialFocus={contentRef}
        className="max-w-lg"
      >
        <DialogHeader>
          <DialogTitle>
            {isUploading
              ? t("areaUpload.title.uploading")
              : t("areaUpload.title")}
          </DialogTitle>
        </DialogHeader>
        <DialogPanel className="space-y-2 px-6 py-2">
          <AreaUploadDropzone upload={upload} />
          <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
            <p>
              <Trans
                i18nKey="areaUpload.terms"
                components={{
                  a: (
                    <a
                      href="https://www.wri.org/about/legal/general-terms-use"
                      className="text-[var(--zeno-fg-link)] underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  ),
                }}
              />
            </p>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" disabled={isUploading} />}
          >
            {t("areaUpload.cancel")}
          </DialogClose>
          <Button
            onClick={() => void handleUpload()}
            disabled={!file || isUploading}
            loading={isUploading}
          >
            <UploadSimpleIcon />
            {isUploading ? t("areaUpload.uploading") : t("areaUpload.upload")}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}

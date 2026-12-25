import { Fragment, useRef, useState } from "react";

import type { UploadRequirements } from "@/src/entities/custom-area";
import { Trans, useMessageText, useTranslation } from "@/src/shared/lib/i18n";
import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { cn } from "@/src/shared/lib/cn";

import type { AreaUpload } from "./useAreaUpload";

/** Where users write when the upload can't be prepared. */
const SUPPORT_EMAIL = "gnw@wri.org";

/**
 * File picker for custom-area uploads: a drag-and-drop zone with the rules
 * the backend publishes under it, or the selected file, plus any error with
 * the backend's per-row details.
 */
export function AreaUploadDropzone({
  upload,
}: {
  upload: Pick<
    AreaUpload,
    "requirements" | "file" | "error" | "isUploading" | "selectFile" | "clear"
  >;
}) {
  const text = useMessageText();
  const { requirements, file, error, isUploading, selectFile, clear } = upload;

  return (
    <>
      {file ? (
        <SelectedFileBox
          filename={file.name}
          onClear={clear}
          disabled={isUploading}
        />
      ) : (
        <>
          <DropFileZone
            onFile={selectFile}
            extensions={requirements.data?.extensions}
          />
          {requirements.data ? (
            <UploadRules requirements={requirements.data} />
          ) : requirements.isError ? (
            <RequirementsFailed onRetry={() => void requirements.refetch()} />
          ) : (
            <RequirementsLoading />
          )}
        </>
      )}
      {error && (
        <div
          role="alert"
          className="max-h-40 overflow-y-auto text-sm text-red-500"
        >
          <p>{text(error.message)}</p>
          {error.details.length > 0 && (
            <ul className="list-disc pl-4">
              {error.details.map((detail, i) => (
                <li key={`${i}-${detail}`}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

/** The drop zone; greyed out and inert until the accepted `extensions` load. */
function DropFileZone({
  onFile,
  extensions,
}: {
  onFile: (file: File) => void;
  extensions: string[] | undefined;
}) {
  const { t } = useTranslation();
  const disabled = extensions === undefined;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (!disabled && files.length > 0) {
      onFile(files[0]);
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-lg bg-gradient-to-br p-4 transition-all duration-200",
        isDragOver
          ? "border border-[var(--zeno-secondary-400)] from-[var(--zeno-primary-100)] to-[var(--zeno-secondary-100)]"
          : "border border-dashed border-[var(--zeno-secondary-700)] from-[var(--zeno-primary-50)] to-[var(--zeno-secondary-50)]",
        disabled
          ? "cursor-not-allowed opacity-50 grayscale"
          : "cursor-pointer opacity-100"
      )}
      aria-disabled={disabled}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <p className="leading-5">
        <Trans i18nKey="areaUpload.drop" components={{ strong: <strong /> }} />
      </p>
      <Button size="xs" disabled={disabled}>
        {t("areaUpload.selectFile")}
      </Button>
      {!disabled && (
        <span className="sr-only">
          <input
            ref={fileInputRef}
            type="file"
            aria-label={t("areaUpload.fileInput")}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFile(file);
              e.target.value = "";
            }}
            accept={extensions.join(",")}
          />
        </span>
      )}
    </div>
  );
}

/** The published rules, centered under the drop zone. */
function UploadRules({ requirements }: { requirements: UploadRequirements }) {
  const { t } = useTranslation();
  const { extensions, maxFileMb, maxAreas, maxAreaKm2 } = requirements;
  const rules = [
    t("areaUpload.rules.formats", { types: extensions.join(", ") }),
    t("areaUpload.rules.fileSize", { mb: maxFileMb }),
    t("areaUpload.rules.areaCount", { count: maxAreas }),
    t("areaUpload.rules.areaSize", { ha: maxAreaKm2 * 100, km2: maxAreaKm2 }),
  ];
  return (
    <div className="flex flex-col items-center gap-1 text-xs leading-4 text-muted-foreground">
      <p className="text-center">
        {rules.map((rule, i) => (
          <Fragment key={rule}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <span className="inline-block">{rule}</span>
          </Fragment>
        ))}
      </p>
      <p className="text-center">
        <Trans
          i18nKey="areaUpload.formatHelp"
          components={{ code: <code /> }}
        />
      </p>
    </div>
  );
}

function RequirementsLoading() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      <Spinner className="size-3" /> {t("areaUpload.requirements.loading")}
    </div>
  );
}

function RequirementsFailed({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 text-center text-xs"
    >
      <p>
        <strong>{t("areaUpload.requirements.failed")}</strong>{" "}
        <Trans
          i18nKey="areaUpload.requirements.failedHelp"
          values={{ email: SUPPORT_EMAIL }}
          components={{
            a: (
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-[var(--zeno-fg-link)] underline"
              />
            ),
          }}
        />
      </p>
      <Button variant="outline" size="xs" onClick={onRetry}>
        {t("areaUpload.requirements.retry")}
      </Button>
    </div>
  );
}

function SelectedFileBox({
  filename,
  onClear,
  disabled,
}: {
  filename: string;
  onClear: () => void;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-dashed border-[var(--zeno-secondary-500)] p-4">
      <p>📂 {filename}</p>
      <Button
        variant="ghost"
        size="sm"
        onClick={onClear}
        className="text-destructive hover:text-destructive"
        disabled={disabled}
      >
        {t("areaUpload.clear")}
      </Button>
    </div>
  );
}

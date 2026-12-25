import {
  DownloadSimpleIcon as DownloadSimple,
  CopyIcon as Copy,
  CheckIcon as Check,
  TerminalWindowIcon as Terminal,
  XIcon as X,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import type { InsightGeneration } from "@/src/entities/insight";
import Markdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vs } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useTranslation } from "@/src/shared/lib/i18n";
import { Tooltip } from "@/src/shared/ui/tooltip";
import {
  buildProvenanceMarkdown,
  provenanceFilename,
} from "@/app/utils/provenanceRecord";
import JSZip from "jszip";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
import { Button } from "@/src/shared/ui/coss/button";
import { Separator } from "@/src/shared/ui/coss/separator";
import {
  Sheet,
  SheetClose,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/src/shared/ui/coss/sheet";

interface InsightProvenanceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  generation?: InsightGeneration;
  title?: string;
}

// Helper to safely decode base64 strings (utf-8)
function safeBase64Decode(str: string): string {
  try {
    const binary = atob(str);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return str;
  }
}

// --- Data Fetching & CSV Conversion ---

async function fetchAndConvertToCsv(
  url: string
): Promise<{ csv: string; filename: string }> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }
  const json = await res.json();

  const result = json.data?.result;
  if (!result) throw new Error("Invalid data format");

  const columns = Object.keys(result);
  if (columns.length === 0) throw new Error("No data found");

  const rowCount = result[columns[0]].length;

  const csvRows = [columns.join(",")];

  for (let i = 0; i < rowCount; i++) {
    const row = columns.map((col) => {
      const val = result[col][i];
      if (val === null || val === undefined) return "";
      const strVal = String(val);
      if (strVal.includes(",")) return `"${strVal}"`;
      return strVal;
    });
    csvRows.push(row.join(","));
  }

  const csv = csvRows.join("\n");
  let filename = url.split("/").pop() || "data";
  if (!filename.endsWith(".csv")) {
    filename += ".csv";
  }
  return { csv, filename };
}

function triggerDownload(blob: Blob, filename: string) {
  const link = document.createElement("a");
  const urlObj = URL.createObjectURL(blob);
  link.setAttribute("href", urlObj);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(urlObj);
}

// Regex to find http/https URLs inside quotes
function extractDataUrls(code: string): string[] {
  const urlRegex = /(?:["'])(https?:\/\/[^"'\s]+)(?:["'])/g;
  const matches = [];
  let match;
  while ((match = urlRegex.exec(code)) !== null) {
    matches.push(match[1]);
  }
  return Array.from(new Set(matches));
}

// --- Components ---

function CopyButton({ value, label }: { value: string; label: string }) {
  const { t } = useTranslation();
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  return (
    <Tooltip content={t("analysis.provenance.copy")}>
      <Button
        size="icon-xs"
        variant="outline"
        onClick={() => copyToClipboard(value)}
        aria-label={label}
      >
        {isCopied ? <Check /> : <Copy />}
      </Button>
    </Tooltip>
  );
}

function CodeBlockViewer({ code, step }: { code: string; step?: number }) {
  const { t } = useTranslation();
  const [downloading, setDownloading] = useState(false);

  const dataUrls = useMemo(() => extractDataUrls(code), [code]);

  const handleDownload = async () => {
    if (dataUrls.length === 0) return;
    setDownloading(true);
    try {
      if (dataUrls.length === 1) {
        const { csv, filename } = await fetchAndConvertToCsv(dataUrls[0]);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        triggerDownload(blob, filename);
      } else {
        const zip = new JSZip();
        const results = await Promise.all(
          dataUrls.map((url) => fetchAndConvertToCsv(url))
        );

        results.forEach(({ csv, filename }) => {
          zip.file(filename, csv);
        });

        const zipBlob = await zip.generateAsync({ type: "blob" });
        triggerDownload(zipBlob, "source_files.zip");
      }
    } catch (err) {
      console.error("Download error:", err);
      alert(t("analysis.provenance.downloadFailed"));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-md border border-[var(--zeno-neutral-300)]">
      <div className="flex items-center justify-between border-b border-[var(--zeno-neutral-300)] bg-[var(--zeno-neutral-50)] px-3 py-2">
        <div className="flex items-center gap-2">
          <img src="/python-logo.svg" alt="Python" className="h-3.5 w-3.5" />
          <span className="text-xs text-[var(--zeno-neutral-600)]">
            {t("analysis.provenance.code")}
            {step !== undefined && (
              <span className="ml-1 font-mono text-[var(--zeno-neutral-500)]">
                · {t("analysis.provenance.step", { step })}
              </span>
            )}
          </span>
        </div>
        <div className="flex gap-2">
          {dataUrls.length > 0 && (
            <Tooltip content={t("analysis.provenance.downloadSources")}>
              <Button
                size="icon-xs"
                variant="outline"
                onClick={handleDownload}
                disabled={downloading}
                aria-label={t("analysis.provenance.downloadSources")}
              >
                <DownloadSimple />
              </Button>
            </Tooltip>
          )}
          <CopyButton value={code} label={t("analysis.provenance.copyCode")} />
        </div>
      </div>
      <div className="m-0 overflow-x-auto bg-white p-0">
        <SyntaxHighlighter
          language="python"
          style={vs}
          customStyle={{
            margin: 0,
            padding: "1rem",
            fontSize: "0.875rem",
            backgroundColor: "transparent",
            border: "none",
          }}
          wrapLongLines
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

export default function InsightProvenanceDrawer({
  isOpen,
  onClose,
  generation,
  title,
}: InsightProvenanceDrawerProps) {
  const { t } = useTranslation();
  const parts = generation?.codeact_parts || [];

  const handleDownloadRecord = () => {
    const markdown = buildProvenanceMarkdown({
      title,
      parts: parts.map((part) => ({
        type: part.type,
        content: safeBase64Decode(part.content),
      })),
      sourceUrls: generation?.source_urls,
    });
    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8;",
    });
    triggerDownload(blob, provenanceFilename(title));
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetPopup
        side="right"
        showCloseButton={false}
        className="max-h-[calc(100vh-40px)] max-w-md bg-[var(--zeno-neutral-200)] sm:max-w-md md:top-10"
      >
        <SheetHeader className="flex flex-row items-start justify-between pt-5 pb-3">
          <div className="max-w-[calc(100%-160px)]">
            <SheetTitle className="m-0 text-sm font-semibold">
              {title || t("analysis.provenance.title")}
            </SheetTitle>
            <p className="mt-1 font-mono text-[10px] tracking-[0.03em] text-[var(--zeno-neutral-500)]">
              {t("analysis.provenance.eyebrow")}
            </p>
          </div>
          <div className="flex gap-2">
            {parts.length > 0 && (
              <Tooltip content={t("analysis.provenance.saveRecord.tooltip")}>
                <Button
                  size="xs"
                  variant="outline"
                  className="h-6 rounded-sm border-[var(--zeno-neutral-300)] bg-white text-[var(--zeno-neutral-600)]"
                  onClick={handleDownloadRecord}
                >
                  <DownloadSimple />
                  {t("analysis.provenance.saveRecord")}
                </Button>
              </Tooltip>
            )}
            <SheetClose
              render={
                <Button
                  size="xs"
                  variant="outline"
                  className="h-6 rounded-sm border-[var(--zeno-neutral-300)] bg-white text-[var(--zeno-neutral-600)]"
                />
              }
            >
              <X />
              {t("analysis.provenance.close")}
            </SheetClose>
          </div>
        </SheetHeader>
        <SheetPanel className="bg-[var(--zeno-neutral-200)] pt-0">
          {parts.length === 0 ? (
            <p className="text-sm text-[var(--zeno-neutral-600)]">
              {t("analysis.provenance.empty")}
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              {parts.map((part, i) => {
                const content = safeBase64Decode(part.content);

                return (
                  <div key={i}>
                    <div className="flex flex-col gap-3">
                      {part.type === "text_output" && (
                        <div>
                          <div className="text-sm [&_ol]:mb-2 [&_ol]:pl-4 [&_p]:mb-2 [&_ul]:mb-2 [&_ul]:pl-4">
                            <Markdown
                              remarkPlugins={[remarkBreaks]}
                              components={{
                                h1: ({ ...props }) => (
                                  <>
                                    <Separator className="my-4 bg-[var(--zeno-neutral-300)]" />
                                    <h1
                                      className="mb-2 text-sm font-semibold"
                                      {...props}
                                    />
                                  </>
                                ),
                                h2: ({ ...props }) => (
                                  <>
                                    <Separator className="my-4 bg-[var(--zeno-neutral-300)]" />
                                    <h2
                                      className="mb-2 text-xs font-semibold"
                                      {...props}
                                    />
                                  </>
                                ),
                                h3: ({ ...props }) => (
                                  <>
                                    <Separator className="my-4 bg-[var(--zeno-neutral-300)]" />
                                    <h3
                                      className="mb-2 text-xs font-semibold"
                                      {...props}
                                    />
                                  </>
                                ),
                              }}
                            >
                              {content}
                            </Markdown>
                          </div>
                        </div>
                      )}
                      {part.type === "code_block" && (
                        <CodeBlockViewer code={content} step={i + 1} />
                      )}
                      {part.type === "execution_output" && (
                        <div className="overflow-hidden rounded-md border border-[var(--zeno-neutral-300)]">
                          <div className="flex items-center justify-between border-b border-[var(--zeno-neutral-300)] bg-[var(--zeno-neutral-50)] px-3 py-2">
                            <div className="flex items-center gap-2">
                              <Terminal size={14} />
                              <span className="text-xs text-[var(--zeno-neutral-600)]">
                                {t("analysis.provenance.output")}
                                <span className="ml-1 font-mono text-[var(--zeno-neutral-500)]">
                                  ·{" "}
                                  {t("analysis.provenance.step", {
                                    step: i + 1,
                                  })}
                                </span>
                              </span>
                            </div>
                            <div className="flex gap-2">
                              <CopyButton
                                value={content}
                                label={t("analysis.provenance.copyOutput")}
                              />
                            </div>
                          </div>
                          <pre className="m-0 overflow-x-auto bg-white p-3">
                            <code className="block bg-transparent font-mono text-xs whitespace-pre">
                              {content}
                            </code>
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {generation?.source_urls && generation.source_urls.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold">
                    {t("analysis.provenance.sources")}
                  </h3>
                  <ol className="m-0 flex flex-col gap-1 pl-0">
                    {generation.source_urls.map((url, idx) => (
                      <li key={idx} className="flex items-baseline gap-2">
                        <span className="shrink-0 font-mono text-xs text-[var(--zeno-neutral-500)]">
                          {idx + 1}.
                        </span>
                        <a
                          className="text-xs break-all text-blue-600 underline"
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {url}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}

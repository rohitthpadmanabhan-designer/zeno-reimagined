import { useMemo } from "react";
import {
  ClipboardTextIcon,
  CopyIcon,
  DownloadSimpleIcon,
  TableIcon,
} from "@phosphor-icons/react";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import type { TraceRow } from "../../model/types";
import type { ReportContext } from "../../lib/analytics/report";
import {
  buildSlackSummary,
  buildSummaryTable,
} from "../../lib/analytics/report";
import { formatReportDate, inclusiveDays } from "../../lib/format";
import { downloadText, toCsv } from "../../lib/csv";
import { Expander } from "../primitives/Expander";

interface SummarySectionProps {
  readonly context: ReportContext;
  readonly rows: readonly TraceRow[];
  readonly baseThreadUrl: string;
  /** Override the section heading (defaults to "Summary Statistics (…)"). */
  readonly heading?: string;
}

export function SummarySection({
  context,
  rows,
  baseThreadUrl,
  heading,
}: SummarySectionProps) {
  const slackSummary = useMemo(() => buildSlackSummary(context), [context]);
  const { copyToClipboard, isCopied } = useCopyToClipboard({ timeout: 2000 });
  const tableRows = useMemo(() => buildSummaryTable(context), [context]);

  function downloadReportCsv() {
    const csvRows = rows.map((row) => ({
      ...row,
      url: row.sessionId ? `${baseThreadUrl}/${row.sessionId}` : "",
    }));
    downloadText(toCsv(csvRows), "stats_report_rows.csv");
  }

  const days = inclusiveDays(context.startDate, context.endDate);

  return (
    <div>
      <h3 className="mb-3 text-base font-semibold">
        {heading ??
          `Summary Statistics (${days} days: ${formatReportDate(context.startDate)} to ${formatReportDate(context.endDate)})`}
      </h3>

      <div className="flex flex-col gap-3">
        <Expander
          title="Copy summary for Slack"
          icon={<ClipboardTextIcon size={16} />}
        >
          <Button
            size="xs"
            variant="outline"
            className="mb-2"
            onClick={() => copyToClipboard(slackSummary)}
          >
            <CopyIcon />
            {isCopied ? "Copied!" : "Copy to clipboard"}
          </Button>
          <pre className="rounded-md bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
            {slackSummary}
          </pre>
        </Expander>

        <Expander
          title="Full metric table (with definitions)"
          icon={<TableIcon size={16} />}
        >
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Metric</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableRows.map((row, idx) => (
                  <TableRow
                    key={`${row.section}-${row.metric}`}
                    className={idx % 2 === 1 ? "bg-muted/20" : undefined}
                  >
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {row.section}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium">{row.metric}</TableCell>
                    <TableCell className="font-mono">{row.value}</TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {row.description}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Expander>

        <div>
          <Button size="sm" variant="outline" onClick={downloadReportCsv}>
            <DownloadSimpleIcon />
            Download report data .csv ({rows.length.toLocaleString()} rows)
          </Button>
        </div>
      </div>
    </div>
  );
}

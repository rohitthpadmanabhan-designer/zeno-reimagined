import { useMemo } from "react";
import {
  ArrowSquareOutIcon,
  BroomIcon,
  ChatsCircleIcon,
  CodeIcon,
  DownloadSimpleIcon,
  WrenchIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import type { TraceDetail } from "../../model/types";
import {
  currentUserPrompt,
  extractToolCalls,
  findActiveTurnWindow,
  stripNoise,
} from "../../lib/parsing";
import { downloadText } from "../../lib/csv";
import { InlineAlert } from "../primitives/InlineAlert";
import { Expander } from "../primitives/Expander";
import { StatCards } from "../primitives/StatCards";
import { JsonBlock } from "./JsonBlock";
import { ToolCallsView } from "./ToolCallsView";
import { MessagesView } from "./MessagesView";

interface TraceDetailViewProps {
  readonly detail: TraceDetail;
  readonly baseThreadUrl: string;
  readonly hideEmpty: boolean;
  readonly showRaw: boolean;
}

export function TraceDetailView({
  detail,
  baseThreadUrl,
  hideEmpty,
  showRaw,
}: TraceDetailViewProps) {
  const inputMessages = detail.input?.messages ?? [];
  const outputMessages = detail.output?.messages ?? [];

  const prompt = useMemo(
    () => currentUserPrompt(inputMessages),
    [inputMessages]
  );
  const window = useMemo(
    () => findActiveTurnWindow(outputMessages),
    [outputMessages]
  );

  const historyEnd = window.start ?? 0;
  const hasHistory = (window.start ?? 0) > 0;
  const activeStart = window.start ?? 0;

  const historyToolCalls = useMemo(
    () => extractToolCalls(outputMessages, 0, historyEnd),
    [outputMessages, historyEnd]
  );
  const activeToolCalls = useMemo(
    () => extractToolCalls(outputMessages, activeStart, outputMessages.length),
    [outputMessages, activeStart]
  );
  const cleaned = useMemo(() => stripNoise(detail.raw), [detail.raw]);

  function handleDownload() {
    downloadText(
      JSON.stringify(detail.raw, null, 2),
      `trace_${detail.id || "unknown"}.json`,
      "application/json"
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {!detail.rawAvailable ? (
        <InlineAlert
          status="warning"
          message="Raw trace unavailable from Langfuse (purged or unreachable) — showing derived fields only."
        />
      ) : null}

      {detail.sessionId ? (
        <div>
          <a
            href={`${baseThreadUrl}/${detail.sessionId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            Open session in GNW <ArrowSquareOutIcon />
          </a>
        </div>
      ) : null}

      <div>
        <h4 className="mb-2 text-sm font-semibold">Summary</h4>
        <StatCards
          items={[
            { label: "Environment", value: detail.environment ?? "" },
            {
              label: "Latency (s)",
              value:
                detail.latencySeconds != null
                  ? detail.latencySeconds.toFixed(2)
                  : "",
            },
            {
              label: "Total cost",
              value:
                detail.totalCost != null
                  ? `$${detail.totalCost.toFixed(4)}`
                  : "",
            },
            {
              label: "Output messages",
              value: String(outputMessages.length),
            },
          ]}
          columns={4}
        />
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Input messages</h4>
        {prompt ? (
          <pre className="rounded-md bg-muted/40 p-3 font-mono text-sm whitespace-pre-wrap">
            {prompt}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">No input.messages</p>
        )}
      </div>

      <Expander title="Tool calls" icon={<WrenchIcon size={16} />}>
        <div className="flex flex-col gap-3">
          {hasHistory ? (
            <Expander title={`History (tool calls before the active turn)`}>
              <ToolCallsView
                calls={historyToolCalls}
                emptyMessage="No tool calls found in history"
              />
            </Expander>
          ) : null}
          <ToolCallsView
            calls={activeToolCalls}
            emptyMessage="No tool calls found in output.messages"
          />
        </div>
      </Expander>

      <Expander title="Output messages" icon={<ChatsCircleIcon size={16} />}>
        <div className="flex flex-col gap-3">
          {hasHistory ? (
            <Expander title="History (messages before the active turn)">
              <MessagesView
                messages={outputMessages.slice(0, historyEnd)}
                indexOffset={0}
                hideEmpty={hideEmpty}
                emptyMessage="No messages in history"
              />
            </Expander>
          ) : null}
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground/70">
            Active window start
          </p>
          <MessagesView
            messages={outputMessages.slice(activeStart)}
            indexOffset={activeStart}
            hideEmpty={hideEmpty}
            emptyMessage="No output.messages"
          />
        </div>
      </Expander>

      <Expander
        title="Cleaned trace JSON (noise removed)"
        icon={<BroomIcon size={16} />}
      >
        <JsonBlock value={cleaned} maxHeight="500px" />
      </Expander>

      {showRaw ? (
        <Expander
          title="Raw trace JSON"
          icon={<CodeIcon size={16} />}
          defaultOpen
        >
          <JsonBlock value={detail.raw} maxHeight="500px" />
        </Expander>
      ) : null}

      <div>
        <Button size="sm" variant="outline" onClick={handleDownload}>
          <DownloadSimpleIcon />
          Download trace JSON
        </Button>
      </div>
    </div>
  );
}

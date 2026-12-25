import { Badge } from "@/src/shared/ui/coss/badge";
import type { ToolCallView } from "../../lib/parsing";
import { stripNoise } from "../../lib/parsing";
import { Expander } from "../primitives/Expander";
import { JsonBlock } from "./JsonBlock";

interface ToolCallsViewProps {
  readonly calls: readonly ToolCallView[];
  readonly emptyMessage: string;
}

/** Expandable list of tool calls paired with their results. */
export function ToolCallsView({ calls, emptyMessage }: ToolCallsViewProps) {
  if (!calls.length) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {calls.map((call) => (
        <Expander
          key={`${call.index}-${call.callId}`}
          title={`${call.index}. ${call.name || "(unnamed tool)"}${call.resultStatus ? ` (${call.resultStatus})` : ""}`}
        >
          <div className="flex flex-col gap-2">
            <div>
              <p className="mb-1 text-xs font-semibold">
                Call{" "}
                {call.callId ? (
                  <Badge
                    variant="secondary"
                    size="sm"
                    className="ml-1 font-mono text-[10px]"
                  >
                    {call.callId}
                  </Badge>
                ) : null}
              </p>
              <JsonBlock
                value={stripNoise({ name: call.name, args: call.args })}
                maxHeight="240px"
              />
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold">Result</p>
              {call.result ? (
                <div className="flex flex-col gap-2">
                  {call.resultText.trim() ? (
                    <pre className="max-h-[200px] overflow-auto rounded-md bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
                      {call.resultText}
                    </pre>
                  ) : null}
                  <JsonBlock
                    value={stripNoise(call.result)}
                    maxHeight="240px"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No tool result message found for this tool_call_id
                </p>
              )}
            </div>
          </div>
        </Expander>
      ))}
    </div>
  );
}

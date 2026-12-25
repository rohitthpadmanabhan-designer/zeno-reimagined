import type { AgentMessage } from "../../model/types";
import { contentText, messageType, stripNoise } from "../../lib/parsing";
import { Expander } from "../primitives/Expander";
import { JsonBlock } from "./JsonBlock";

interface MessagesViewProps {
  readonly messages: readonly AgentMessage[];
  /** Absolute index of the first message (labels stay aligned with the raw list). */
  readonly indexOffset: number;
  readonly hideEmpty: boolean;
  readonly emptyMessage: string;
}

/** Expandable list of AgentState output messages. */
export function MessagesView({
  messages,
  indexOffset,
  hideEmpty,
  emptyMessage,
}: MessagesViewProps) {
  const visible = messages
    .map((message, i) => {
      const type = messageType(message);
      const text = contentText(message.content);
      return { message, index: indexOffset + i, type, text };
    })
    .filter(({ type, text }) => {
      if (!hideEmpty) return true;
      return Boolean(text.trim()) || type === "ai" || type === "tool";
    });

  if (!visible.length) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {visible.map(({ message, index, type, text }) => {
        const name = String(message.name ?? "");
        const label = `${index}: ${type || "message"}${name ? ` (${name})` : ""}`;
        return (
          <Expander key={index} title={label}>
            <div className="flex flex-col gap-2">
              {text.trim() ? (
                <pre className="max-h-[240px] overflow-auto rounded-md bg-muted/40 p-3 font-mono text-xs whitespace-pre-wrap">
                  {text}
                </pre>
              ) : null}
              <JsonBlock value={stripNoise(message)} maxHeight="240px" />
            </div>
          </Expander>
        );
      })}
    </div>
  );
}

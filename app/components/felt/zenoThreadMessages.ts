import type { ThreadMessageLike } from "@assistant-ui/react";
import type { ChatMessage, ToolStepData } from "@/src/entities/chat";

export const ZENO_LIVE_ID = "__zeno-live__";

const COMPOSER_NUDGE_TYPES = new Set([
  "analyse-nudge",
  "view-analysis-nudge",
  "create-dashboard-nudge",
]);

export function isComposerNudge(type: ChatMessage["type"]): boolean {
  return COMPOSER_NUDGE_TYPES.has(type);
}

function isDuplicateDatasetCard(
  message: ChatMessage,
  index: number,
  messages: ChatMessage[]
): boolean {
  if (
    message.type !== "widget" ||
    !message.widgets?.length ||
    !message.widgets.every((widget) => widget.type === "dataset-card")
  ) {
    return false;
  }
  for (let j = index - 1; j >= 0; j--) {
    if (messages[j].type === "user") {
      return (messages[j].toolSteps?.length ?? 0) > 0;
    }
  }
  return false;
}

export function threadSourceMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.filter((message, index, all) => {
    if (message.type === "system") return false;
    if (isComposerNudge(message.type)) return false;
    if (isDuplicateDatasetCard(message, index, all)) return false;
    return true;
  });
}

function createdAt(message: ChatMessage): Date {
  const date = new Date(message.timestamp);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function toolParts(
  steps: ToolStepData[] | undefined,
  running: boolean
): Extract<ThreadMessageLike["content"], readonly unknown[]> {
  if (!steps?.length) return [];
  return steps.map((step, index) => {
    const isLast = index === steps.length - 1;
    const isError = step.status === "error";
    return {
      type: "tool-call" as const,
      toolCallId: `${step.name}-${step.timestamp}-${index}`,
      toolName: step.name,
      args: {},
      argsText: "{}",
      result: isError ? (step.content ?? "error") : (step.content ?? "ok"),
      isError,
      isPreliminary: running && isLast && !isError,
    };
  });
}

const SPECIAL_TYPES = new Set<ChatMessage["type"]>([
  "widget",
  "area-card",
  "dashboard-card",
  "error",
  "warning",
  "nudge",
  "profile-prompt",
  "profile-nudge",
  "stopped",
]);

export function convertZenoMessage(
  message: ChatMessage,
  messages: ChatMessage[],
  liveToolSteps: ToolStepData[],
  isLoading: boolean
): ThreadMessageLike | ThreadMessageLike[] {
  const index = messages.findIndex((item) => item.id === message.id);
  const isLast = index === messages.length - 1;
  const lastIsUser = messages.at(-1)?.type === "user";

  if (message.id === ZENO_LIVE_ID) {
    return {
      role: "assistant",
      id: ZENO_LIVE_ID,
      createdAt: new Date(),
      status: { type: "running" },
      content: toolParts(liveToolSteps, true),
    };
  }

  if (message.type === "user") {
    const userMessage: ThreadMessageLike = {
      role: "user",
      id: message.id,
      createdAt: createdAt(message),
      content: [{ type: "text", text: message.message }],
    };
    if (isLast && isLoading && lastIsUser) {
      return [
        userMessage,
        {
          role: "assistant",
          id: ZENO_LIVE_ID,
          createdAt: new Date(),
          status: { type: "running" },
          content: toolParts(liveToolSteps, true),
        },
      ];
    }
    return userMessage;
  }

  if (SPECIAL_TYPES.has(message.type)) {
    return {
      role: "assistant",
      id: message.id,
      createdAt: createdAt(message),
      content: [{ type: "data-zeno", data: { id: message.id } }],
    };
  }

  const liveTools = isLast && isLoading ? liveToolSteps : [];
  const running = Boolean(isLoading && isLast);
  const text = message.message ?? "";
  const content = [
    ...toolParts(liveTools, running),
    ...(text || running ? [{ type: "text" as const, text }] : []),
  ];

  return {
    role: "assistant",
    id: message.id,
    createdAt: createdAt(message),
    status: running
      ? { type: "running" }
      : message.type === "stopped"
        ? { type: "incomplete", reason: "cancelled" }
        : { type: "complete", reason: "stop" },
    content: content.length > 0 ? content : [{ type: "text", text: "" }],
  };
}

export function toolMetadataKey(
  message: ChatMessage,
  liveToolSteps: ToolStepData[],
  isLoading: boolean,
  lastUserId: string | undefined
): string {
  return [
    message.id,
    message.message.length,
    message.widgets?.length ?? 0,
    isLoading ? "1" : "0",
    message.id === lastUserId || message.id === ZENO_LIVE_ID
      ? liveToolSteps
          .map((step) => `${step.name}:${step.status ?? ""}:${step.timestamp}`)
          .join("|")
      : "",
  ].join(":");
}

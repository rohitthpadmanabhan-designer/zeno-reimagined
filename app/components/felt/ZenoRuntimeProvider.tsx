import { useCallback, type ReactNode } from "react";
import {
  AssistantRuntimeProvider,
  useExternalMessageConverter,
  useExternalStoreRuntime,
  type AppendMessage,
} from "@assistant-ui/react";
import useChatStore from "@/app/store/chatStore";
import {
  convertZenoMessage,
  threadSourceMessages,
  toolMetadataKey,
} from "./zenoThreadMessages";

function textFromAppend(message: AppendMessage): string {
  return message.content
    .filter(
      (part): part is { type: "text"; text: string } => part.type === "text"
    )
    .map((part) => part.text)
    .join("\n")
    .trim();
}

export function ZenoRuntimeProvider({ children }: { children: ReactNode }) {
  const messages = useChatStore((state) => state.messages);
  const isLoading = useChatStore((state) => state.isLoading);
  const toolSteps = useChatStore((state) => state.toolSteps);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const cancelRequest = useChatStore((state) => state.cancelRequest);

  const source = threadSourceMessages(messages);
  const lastUserId = [...source]
    .reverse()
    .find((item) => item.type === "user")?.id;

  const callback = useCallback(
    (message: (typeof source)[number]) =>
      convertZenoMessage(message, source, toolSteps, isLoading),
    [source, toolSteps, isLoading]
  );

  const getMetadataKey = useCallback(
    (message: (typeof source)[number]) =>
      toolMetadataKey(message, toolSteps, isLoading, lastUserId),
    [toolSteps, isLoading, lastUserId]
  );

  const converted = useExternalMessageConverter({
    messages: source,
    isRunning: isLoading,
    joinStrategy: "none",
    callback,
    getMetadataKey,
  });

  const onNew = useCallback(
    async (message: AppendMessage) => {
      const text = textFromAppend(message);
      if (!text) return;
      await sendMessage(text);
    },
    [sendMessage]
  );

  const onCancel = useCallback(async () => {
    cancelRequest();
  }, [cancelRequest]);

  const runtime = useExternalStoreRuntime({
    messages: converted,
    isRunning: isLoading,
    onNew,
    onCancel,
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}

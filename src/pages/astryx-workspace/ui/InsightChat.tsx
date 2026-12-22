import { useState } from "react";
import {
  ChatComposer,
  ChatMessage,
  ChatMessageBubble,
  ChatMessageList,
} from "@astryxdesign/core/Chat";
import { Heading } from "@astryxdesign/core/Heading";
import { Markdown } from "@astryxdesign/core/Markdown";
import {
  INITIAL_CHAT,
  replyForPrompt,
  SAMPLE_ZONES,
  type ChatTurn,
} from "../model/workspace-data";

export function InsightChat() {
  const [turns, setTurns] = useState<ChatTurn[]>(INITIAL_CHAT);
  const [draft, setDraft] = useState("");

  const send = (value: string) => {
    const text = value.trim();
    if (!text) return;
    setTurns((current) => [
      ...current,
      { id: `user-${current.length}`, sender: "user", text },
      {
        id: `assistant-${current.length}`,
        sender: "assistant",
        text: replyForPrompt(text, SAMPLE_ZONES.length),
      },
    ]);
    setDraft("");
  };

  return (
    <div className="astryx-workspace-chat">
      <Heading level={2}>Insight</Heading>
      <ChatMessageList density="compact">
        {turns.map((turn) => (
          <ChatMessage key={turn.id} sender={turn.sender}>
            <ChatMessageBubble>
              <Markdown density="compact">{turn.text}</Markdown>
            </ChatMessageBubble>
          </ChatMessage>
        ))}
      </ChatMessageList>
      <ChatComposer
        density="compact"
        value={draft}
        onChange={setDraft}
        onSubmit={send}
        placeholder="Ask about this map"
      />
    </div>
  );
}

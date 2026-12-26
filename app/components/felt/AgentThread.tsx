import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useClipboard } from "@chakra-ui/react";
import {
  MessagePrimitive,
  ThreadPrimitive,
  type DataMessagePartProps,
  type TextMessagePartProps,
  type ToolCallMessagePartProps,
} from "@assistant-ui/react";
import {
  CaretDownIcon,
  CheckIcon,
  CopyIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@phosphor-icons/react";
import Markdown, { type Components } from "react-markdown";
import remarkBreaks from "remark-breaks";
import SamplePrompts from "@/app/components/SamplePrompts";
import MessageBubble from "@/app/components/MessageBubble";
import { AnalysisCard } from "@/app/components/AnalysisCard";
import BlogCitation from "@/app/components/BlogCitation";
import BlogCitationsList from "@/app/components/BlogCitationsList";
import {
  getCitedArticleRefsInOrder,
  isBlogCitation,
  resolveCitedArticle,
} from "@/app/lib/blog-citations";
import { formatToolName } from "@/app/lib/tool-display";
import { splitAreaAskTag } from "@/app/components/felt/point-ask";
import useChatStore from "@/app/store/chatStore";
import { apiFetch } from "@/src/shared/api/api-client";
import { toaster } from "@/src/shared/ui/toaster";
import { Tooltip } from "@/src/shared/ui/tooltip";
import type { ChatMessage } from "@/src/entities/chat";

function nodeToText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(nodeToText).join("");
  }
  return "";
}

function AgentMarkdown({ text, status }: TextMessagePartProps) {
  const citedArticlesBySlug = useChatStore(
    (state) => state.citedArticlesBySlug
  );
  const markdownComponents = useMemo<Components>(
    () => ({
      a: ({ node, href, children, ...rest }) => {
        void node;
        const label = nodeToText(children);
        if (href && isBlogCitation(href, label)) {
          return (
            <BlogCitation
              number={label}
              url={href}
              article={resolveCitedArticle(href, citedArticlesBySlug)}
            />
          );
        }
        return (
          <a href={href} {...rest}>
            {children}
          </a>
        );
      },
    }),
    [citedArticlesBySlug]
  );

  if (!text && status?.type !== "running") return null;

  return (
    <div className="ax-msg-md">
      {text ? (
        <Markdown
          remarkPlugins={[remarkBreaks]}
          components={markdownComponents}
        >
          {text}
        </Markdown>
      ) : null}
      {status?.type === "running" ? (
        <span className="ax-msg-caret" aria-hidden />
      ) : null}
    </div>
  );
}

function ToolChip({
  name,
  isError,
  running,
}: {
  name: string;
  isError?: boolean;
  running?: boolean;
}) {
  return (
    <span
      className={
        isError
          ? "ax-tool-chip is-error"
          : running
            ? "ax-tool-chip is-running"
            : "ax-tool-chip"
      }
    >
      <MagnifyingGlassIcon size={12} aria-hidden />
      {formatToolName(name)}
    </span>
  );
}

function AgentToolCall({
  toolName,
  isError,
  isPreliminary,
  status,
}: ToolCallMessagePartProps) {
  const running =
    isPreliminary ||
    status?.type === "running" ||
    status?.type === "requires-action";
  return (
    <div className="ax-tool-chip-row">
      <ToolChip name={toolName} isError={isError} running={running} />
    </div>
  );
}

function ThoughtTrace({
  running,
  duration,
  steps,
}: {
  running: boolean;
  duration?: number;
  steps: { name: string; status?: string }[];
}) {
  const [open, setOpen] = useState(running);

  useEffect(() => {
    if (running) setOpen(true);
  }, [running]);

  const label = running
    ? "Thinking"
    : typeof duration === "number"
      ? `Thought for ${duration.toFixed(1)}s`
      : "Thought";

  return (
    <div className={running ? "ax-thought is-running" : "ax-thought"}>
      <button
        type="button"
        className="ax-thought-toggle"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <CaretDownIcon
          size={12}
          className={open ? "ax-thought-caret is-open" : "ax-thought-caret"}
          aria-hidden
        />
        {label}
      </button>
      {open && steps.length > 0 ? (
        <div className="ax-tool-chip-row">
          {steps.map((step, index) => (
            <ToolChip
              key={`${step.name}-${index}`}
              name={step.name}
              isError={step.status === "error"}
              running={running && index === steps.length - 1}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ZenoDataPart({ data }: DataMessagePartProps<{ id?: string }>) {
  const message = useChatStore((state) =>
    state.messages.find((item) => item.id === data?.id)
  );
  if (!message) return null;
  return <MessageBubble message={message} />;
}

function UserContextChips({ message }: { message: ChatMessage }) {
  const context = message.context;
  const hasContext =
    !!context &&
    ((context.areas?.length ?? 0) > 0 ||
      (context.datasets?.length ?? 0) > 0 ||
      !!context.daterange);
  if (!hasContext || !context) return null;

  return (
    <div className="ax-msg-context">
      {context.datasets?.map((name) => (
        <span key={`ds-${name}`} className="ax-msg-chip">
          {name}
        </span>
      ))}
      {context.areas?.map((name) => (
        <span key={`area-${name}`} className="ax-msg-chip">
          <MapPinIcon size={11} weight="fill" aria-hidden />
          {name}
        </span>
      ))}
      {context.daterange ? (
        <span className="ax-msg-chip">
          {context.daterange.start_date} — {context.daterange.end_date}
        </span>
      ) : null}
    </div>
  );
}

function AgentUserMessage({
  id,
  isLastUser,
}: {
  id: string;
  isLastUser: boolean;
}) {
  const message = useChatStore((state) =>
    state.messages.find((item) => item.id === id)
  );
  const isLoading = useChatStore((state) => state.isLoading);
  const liveToolSteps = useChatStore((state) => state.toolSteps);
  if (!message) return null;

  const historicalTools =
    message.toolSteps &&
    message.toolSteps.length > 0 &&
    !(isLastUser && isLoading);
  const waitingForTools = isLastUser && isLoading && liveToolSteps.length === 0;
  const liveTools = isLastUser && isLoading && liveToolSteps.length > 0;
  const duration = message.reasoningDuration;
  const { body, areaName } = splitAreaAskTag(message.message);

  return (
    <>
      <div className="ax-msg ax-msg-user">
        <UserContextChips message={message} />
        {areaName ? (
          <div className="ax-msg-context">
            <span className="ax-msg-chip">
              <MapPinIcon size={11} weight="fill" aria-hidden />
              Area: {areaName}
            </span>
          </div>
        ) : null}
        {body ? <div className="ax-msg-bubble">{body}</div> : null}
      </div>
      {waitingForTools ? (
        <ThoughtTrace running duration={undefined} steps={[]} />
      ) : null}
      {liveTools ? (
        <ThoughtTrace running duration={undefined} steps={liveToolSteps} />
      ) : null}
      {historicalTools ? (
        <ThoughtTrace
          running={false}
          duration={duration}
          steps={message.toolSteps!}
        />
      ) : null}
    </>
  );
}

function AgentActions({ message }: { message: ChatMessage }) {
  const currentThreadId = useChatStore((state) => state.currentThreadId);
  const [copied, setCopied] = useState(false);
  const [isRating, setIsRating] = useState(false);

  const clipboard = useClipboard({ value: message.message });
  const copy = useCallback(async () => {
    try {
      clipboard.copy();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toaster.create({
        title: "Copy failed",
        type: "error",
      });
    }
  }, [clipboard]);

  const rateMessage = useCallback(
    async (ratingValue: 1 | -1) => {
      if (isRating || !message.traceId) return;
      const threadId = currentThreadId || "";
      if (!threadId) return;
      try {
        setIsRating(true);
        const res = await apiFetch(`/api/threads/${threadId}/rating`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trace_id: message.traceId,
            rating: ratingValue,
          }),
        });
        if (!res.ok) {
          toaster.create({
            title: "Rating failed",
            description: "Please try again.",
            type: "error",
          });
          return;
        }
        toaster.create({
          title:
            ratingValue === 1
              ? "Thanks for the feedback"
              : "Marked as not helpful",
          type: "success",
          duration: 2200,
        });
      } finally {
        setIsRating(false);
      }
    },
    [currentThreadId, isRating, message.traceId]
  );

  if (!message.message) return null;

  return (
    <div className="ax-msg-actions">
      <Tooltip content={copied ? "Copied" : "Copy response"}>
        <button
          type="button"
          className="ax-msg-action"
          onClick={() => void copy()}
        >
          {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
        </button>
      </Tooltip>
      <Tooltip content="Good response">
        <button
          type="button"
          className="ax-msg-action"
          disabled={isRating || !message.traceId}
          onClick={() => void rateMessage(1)}
        >
          <ThumbsUpIcon size={14} />
        </button>
      </Tooltip>
      <Tooltip content="Not helpful">
        <button
          type="button"
          className="ax-msg-action"
          disabled={isRating || !message.traceId}
          onClick={() => void rateMessage(-1)}
        >
          <ThumbsDownIcon size={14} />
        </button>
      </Tooltip>
    </div>
  );
}

function AgentAssistantMessage({
  id,
  isLast,
}: {
  id: string;
  isLast: boolean;
}) {
  const message = useChatStore((state) =>
    state.messages.find((item) => item.id === id)
  );
  const citedArticlesBySlug = useChatStore(
    (state) => state.citedArticlesBySlug
  );
  const analysisWidgets =
    message?.type === "assistant"
      ? (message.widgets ?? []).filter(
          (widget) =>
            widget.type !== "dataset-card" && widget.type !== "imagery-card"
        )
      : [];
  const citedArticleRefs =
    message?.type === "assistant"
      ? getCitedArticleRefsInOrder(message.message, citedArticlesBySlug)
      : [];

  return (
    <div className="ax-msg ax-msg-assistant">
      <MessagePrimitive.Parts
        components={{
          Text: AgentMarkdown,
          tools: { Fallback: AgentToolCall },
          data: {
            by_name: {
              zeno: ZenoDataPart,
            },
          },
        }}
      />
      {analysisWidgets.length > 0 && message ? (
        <div className="ax-msg-widgets">
          {analysisWidgets.map((widget, idx) => (
            <AnalysisCard
              key={`${message.id}-analysis-${idx}`}
              widget={widget}
              timestamp={message.timestamp}
            />
          ))}
        </div>
      ) : null}
      {citedArticleRefs.length > 0 ? (
        <BlogCitationsList refs={citedArticleRefs} />
      ) : null}
      {isLast &&
      message &&
      !message.suppressFooter &&
      message.type === "assistant" ? (
        <AgentActions message={message} />
      ) : null}
    </div>
  );
}

function ThreadEmpty() {
  return (
    <div className="ax-chat-empty">
      <div className="ax-chat-empty-copy">
        <p className="ax-chat-empty-lead">What should we look at?</p>
        <p className="ax-chat-empty-sub">
          Ask about a place, a layer, or how something has changed.
        </p>
      </div>
      <SamplePrompts variant="agent" />
    </div>
  );
}

export function AgentThread() {
  return (
    <ThreadPrimitive.Root className="ax-thread">
      <ThreadPrimitive.Viewport
        className="ax-thread-viewport"
        turnAnchor="top"
        autoScroll
      >
        <ThreadPrimitive.Empty>
          <ThreadEmpty />
        </ThreadPrimitive.Empty>
        <ThreadPrimitive.Messages>
          {({ message }) =>
            message.role === "user" ? (
              <AgentUserMessage id={message.id} isLastUser={message.isLast} />
            ) : (
              <AgentAssistantMessage id={message.id} isLast={message.isLast} />
            )
          }
        </ThreadPrimitive.Messages>
        <ThreadPrimitive.ViewportFooter>
          <ThreadPrimitive.ScrollToBottom className="ax-thread-jump">
            Latest
          </ThreadPrimitive.ScrollToBottom>
        </ThreadPrimitive.ViewportFooter>
      </ThreadPrimitive.Viewport>
    </ThreadPrimitive.Root>
  );
}

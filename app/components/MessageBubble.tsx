import { Tooltip } from "@/src/shared/ui/tooltip";
import { ChatMessage } from "@/src/entities/chat";
import WidgetMessage from "./WidgetMessage";
import { AnalysisCard } from "./AnalysisCard";
import { AreaCard } from "./AreaCard";
import { DashboardChatCard } from "./DashboardChatCard";
import Markdown, { type Components } from "react-markdown";
import {
  ArrowBendDownRightIcon,
  CheckIcon,
  CopyIcon,
  InfoIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import LclLogo from "@/src/shared/ui/LclLogo";
import ContextTag from "@/src/shared/ui/ContextTag";
import { useEffect, useState, useCallback, useMemo, ReactNode } from "react";
import remarkBreaks from "remark-breaks";
import { useTranslation } from "@/src/shared/lib/i18n";
import useChatStore from "../store/chatStore";
import { toaster } from "@/src/shared/ui/toaster";
import { apiFetch } from "@/src/shared/api/api-client";
import CopySelectionTooltip from "@/src/shared/ui/CopySelectionTooltip";
import ChatNudge from "./ChatNudge";
import AnalyseNudge from "./AnalyseNudge";
import { ViewAnalysisNudge } from "@/src/features/analysis";
import { CreateDashboardNudge } from "@/src/features/dashboards";
import {
  ProfileNudgeMessage,
  ProfilePromptMessage,
} from "@/src/features/front-door";
import BlogCitation from "./BlogCitation";
import BlogCitationsList from "./BlogCitationsList";
import {
  getCitedArticleRefsInOrder,
  isBlogCitation,
  resolveCitedArticle,
} from "@/app/lib/blog-citations";
import { TOUR_ANCHORS, tourAnchor } from "@/src/shared/lib/tour-anchors";
import { useCopyToClipboard } from "@/src/shared/lib/hooks/use-copy-to-clipboard";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { Textarea } from "@/src/shared/ui/coss/textarea";
import { cn } from "@/src/shared/lib/cn";

function nodeToText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(nodeToText).join("");
  }
  return "";
}

interface MessageBubbleProps {
  message: ChatMessage;
  isConsecutive?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  bubbleRef?: React.Ref<HTMLDivElement>;
}

function MessageBubble({
  message,
  isConsecutive = false,
  isFirst = false,
  isLast = false,
  bubbleRef,
}: MessageBubbleProps) {
  const { t } = useTranslation();
  const [formattedTimestamp, setFormattedTimestamp] = useState("");
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  const [isRating, setIsRating] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const { currentThreadId, citedArticlesBySlug } = useChatStore();

  useEffect(() => {
    const date = new Date(message.timestamp);
    const time = date.toLocaleString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const day = date.toLocaleDateString([], {
      year: "numeric",
      day: "2-digit",
      month: "short",
    });
    setFormattedTimestamp(`${time} on ${day}`);
  }, [message.timestamp]);

  const rateMessage = useCallback(
    async (ratingValue: 1 | -1, comment?: string) => {
      if (isRating) return;
      try {
        setIsRating(true);
        const threadId = currentThreadId || "";
        if (!threadId) {
          toaster.create({
            title: "Unable to rate",
            description: "No active thread.",
            type: "error",
          });
          return;
        }
        if (!message.traceId) return;
        const res = await apiFetch(`/api/threads/${threadId}/rating`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            trace_id: message.traceId,
            rating: ratingValue,
            comment,
          }),
        });
        if (!res.ok) {
          const text = await res.text();
          console.error("Failed to submit rating", text);
          toaster.create({
            title: "Rating failed",
            description: "Please try again.",
            type: "error",
          });
        } else {
          if (ratingValue === 1) {
            toaster.create({
              title: "Thanks for the feedback",
              description: "Glad it helped!",
              duration: 2500,
              type: "success",
            });
          } else {
            const hasComment =
              typeof comment === "string" && comment.trim().length > 0;
            toaster.create({
              title: hasComment ? "Feedback sent" : "Marked as not helpful",
              description: hasComment
                ? "Thanks for helping us improve."
                : "You can add a comment.",
              duration: 2500,
              type: "success",
            });
          }
        }
      } finally {
        setIsRating(false);
      }
    },
    [isRating, message.traceId, currentThreadId]
  );

  const submitFeedback = useCallback(async () => {
    if (!feedbackText.trim()) {
      setFeedbackOpen(false);
      return;
    }
    await rateMessage(-1, feedbackText.trim());
    setFeedbackText("");
    setFeedbackOpen(false);
  }, [feedbackText, rateMessage]);

  const isUser = message.type === "user";
  const isWidget = message.type === "widget";
  const isAreaCard = message.type === "area-card";
  const isSystem = message.type === "system";
  const isError = message.type === "error";
  const isWarning = message.type === "warning";
  const isStopped = message.type === "stopped";
  const isAssistant = message.type === "assistant";
  const citedArticleRefs = useMemo(
    () =>
      isAssistant
        ? getCitedArticleRefsInOrder(message.message, citedArticlesBySlug)
        : [],
    [isAssistant, message.message, citedArticlesBySlug]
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
  const analysisWidgets = isAssistant
    ? (message.widgets ?? []).filter(
        (w) => w.type !== "dataset-card" && w.type !== "imagery-card"
      )
    : [];
  const context = isUser ? message.context : undefined;
  const hasContext =
    !!context &&
    ((context.areas?.length ?? 0) > 0 ||
      (context.datasets?.length ?? 0) > 0 ||
      !!context.daterange);
  const showFooter =
    !isUser &&
    !isAreaCard &&
    !isError &&
    !isWarning &&
    !isStopped &&
    !isFirst &&
    !message.suppressFooter &&
    (!isConsecutive || analysisWidgets.length > 0 || isLast);

  if (isSystem) {
    return (
      <div className="mb-4 [&>p:not(:last-of-type)]:mb-2 [&_a]:text-[var(--zeno-fg-link)] [&_a]:underline [&_p]:text-xs [&_p]:leading-normal [&_p:first-of-type>strong]:mb-2 [&_p:first-of-type>strong]:block [&_p:first-of-type>strong]:text-base [&_p:first-of-type>strong]:leading-normal [&_p:first-of-type>strong]:font-medium [&_p:first-of-type>strong]:text-[var(--zeno-fg-link)]">
        <Markdown remarkPlugins={[remarkBreaks]}>{t("chat.welcome")}</Markdown>
      </div>
    );
  }

  if (isAreaCard && message.aoiSelection) {
    return (
      <div className="my-2 w-full">
        <AreaCard aoiSelection={message.aoiSelection} />
      </div>
    );
  }

  if (message.type === "dashboard-card" && message.dashboardId) {
    return (
      <div className="my-2 w-full">
        <DashboardChatCard
          dashboardId={message.dashboardId}
          dashboardName={message.dashboardName}
        />
      </div>
    );
  }

  if (message.type === "nudge" && message.nudge) {
    return (
      <div className="my-2">
        <ChatNudge nudge={message.nudge} />
      </div>
    );
  }

  if (message.type === "analyse-nudge" && message.analyseSuggestion) {
    return (
      <div
        className={cn(
          "mt-2",
          message.analyseSuggestion.accepted ? "mb-6" : "mb-2"
        )}
      >
        <AnalyseNudge
          messageId={message.id}
          suggestion={message.analyseSuggestion}
        />
      </div>
    );
  }

  if (
    message.type === "view-analysis-nudge" &&
    message.viewAnalysisSuggestion
  ) {
    return (
      <div
        className={cn(
          "mt-2",
          message.viewAnalysisSuggestion.accepted ? "mb-6" : "mb-2"
        )}
        {...tourAnchor(TOUR_ANCHORS.viewAnalysisNudge)}
      >
        <ViewAnalysisNudge
          messageId={message.id}
          suggestion={message.viewAnalysisSuggestion}
        />
      </div>
    );
  }

  if (
    message.type === "create-dashboard-nudge" &&
    message.createDashboardSuggestion
  ) {
    return (
      <div className="my-2">
        <CreateDashboardNudge suggestion={message.createDashboardSuggestion} />
      </div>
    );
  }

  if (message.type === "profile-prompt") {
    return (
      <div className="my-2">
        <ProfilePromptMessage messageId={message.id} />
      </div>
    );
  }

  if (message.type === "profile-nudge") {
    return (
      <div className="my-2">
        <ProfileNudgeMessage messageId={message.id} />
      </div>
    );
  }

  if (isWidget && message.widgets) {
    return message.widgets.map((widget, idx) => (
      <div
        className="my-4 scroll-mt-8"
        key={`${widget.title} ${message.id}`}
        id={`widget-${message.id}-${idx}`}
      >
        <WidgetMessage widget={widget} />
      </div>
    ));
  }

  const markdownHeadingProse =
    "[&>p:not(:last-of-type)]:mb-2 [&>h1,&>h2,&>h3,&>h4,&>h5,&>h6]:border-b [&>h1,&>h2,&>h3,&>h4,&>h5,&>h6]:border-muted [&>h1,&>h2,&>h3,&>h4,&>h5,&>h6]:pb-2";

  return (
    <div
      ref={bubbleRef}
      className={cn(
        "flex",
        isUser ? "justify-end" : "justify-start",
        isConsecutive || message.suppressFooter ? "mb-1" : "mb-4",
        isFirst && "mt-3 md:mt-6"
      )}
    >
      <div
        className={cn(
          "flex flex-col rounded-lg",
          isUser
            ? "w-fit max-w-[80%] items-end rounded-br-sm"
            : "w-full items-start rounded-bl-sm",
          isError
            ? "border border-red-200 bg-red-50 text-red-800"
            : isStopped
              ? "border border-gray-200 bg-gray-50 text-muted-foreground"
              : isWarning
                ? "border border-gray-200 bg-white text-xs text-muted-foreground italic"
                : isUser
                  ? "bg-[var(--zeno-primary-100)] text-foreground"
                  : "border-transparent bg-transparent text-foreground",
          (isUser || isError || isWarning || isStopped) && "px-4 py-3"
        )}
      >
        {hasContext && context && (
          <div className="mb-1 flex flex-wrap gap-2">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowBendDownRightIcon /> Context:
            </div>
            {context.datasets?.map((name) => (
              <ContextTag
                key={`ds-${name}`}
                contextType="layer"
                content={name}
              />
            ))}
            {context.areas?.map((name) => (
              <ContextTag
                key={`area-${name}`}
                contextType="area"
                content={name}
              />
            ))}
            {context.daterange && (
              <ContextTag
                contextType="date"
                content={`${context.daterange.start_date} — ${context.daterange.end_date}`}
              />
            )}
          </div>
        )}
        {isError ? (
          <div className="flex items-center gap-2">
            <WarningIcon weight="fill" color="red" className="shrink-0" />
            <div className={markdownHeadingProse}>
              <Markdown remarkPlugins={[remarkBreaks]}>
                {message.message}
              </Markdown>
            </div>
          </div>
        ) : isWarning ? (
          <div className="flex items-center gap-2">
            <WarningIcon className="shrink-0" />
            <div>{message.message}</div>
          </div>
        ) : isStopped ? (
          <div className="flex items-center gap-2">
            <InfoIcon weight="regular" className="shrink-0" />
            <div>{message.message}</div>
          </div>
        ) : (
          <div
            className={cn(
              markdownHeadingProse,
              "[&_a:not([data-citation])]:text-primary [&_a:not([data-citation])]:underline [&_a:not([data-citation])]:transition-all [&_a:not([data-citation])]:duration-200 [&_a:not([data-citation]):hover]:opacity-65"
            )}
          >
            <CopySelectionTooltip enabled={!isUser}>
              <Markdown
                remarkPlugins={[remarkBreaks]}
                components={markdownComponents}
              >
                {message.message}
              </Markdown>
            </CopySelectionTooltip>
          </div>
        )}
        {analysisWidgets.length > 0 && (
          <div className="mt-2 flex w-full flex-col gap-2">
            {analysisWidgets.map((widget, idx) => (
              <AnalysisCard
                key={`${message.id}-analysis-${idx}`}
                widget={widget}
                timestamp={message.timestamp}
              />
            ))}
          </div>
        )}
        {citedArticleRefs.length > 0 && (
          <BlogCitationsList refs={citedArticleRefs} />
        )}
        {showFooter && (
          <div className="flex w-full items-center justify-between gap-2 opacity-50 transition-all duration-300 ease-in-out hover:opacity-100">
            <div
              className={cn(
                "flex gap-2 text-xs text-muted-foreground",
                isUser ? "text-right" : "text-left"
              )}
            >
              <LclLogo width={11} avatarOnly />
              {formattedTimestamp}
            </div>
            <div className="flex">
              <Tooltip
                content={
                  isCopied ? "Response copied to clipboard" : "Copy response"
                }
              >
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => copyToClipboard(message.message)}
                >
                  {isCopied ? <CheckIcon /> : <CopyIcon />}
                </Button>
              </Tooltip>
              <Tooltip content="Good response">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => rateMessage(1)}
                  disabled={isRating || !message.traceId}
                >
                  <ThumbsUpIcon />
                </Button>
              </Tooltip>
              <Popover open={feedbackOpen} onOpenChange={setFeedbackOpen}>
                <Tooltip content="Bad response">
                  <div className="inline-block">
                    <PopoverTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          disabled={isRating || !message.traceId}
                          onClick={async () => {
                            await rateMessage(-1);
                            setFeedbackOpen(true);
                          }}
                        />
                      }
                    >
                      <ThumbsDownIcon />
                    </PopoverTrigger>
                  </div>
                </Tooltip>
                <PopoverPopup side="bottom" align="end" className="w-64 p-3">
                  <Textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Tell us what went wrong (optional)"
                    rows={3}
                    className="text-sm"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setFeedbackOpen(false);
                        setFeedbackText("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="xs"
                      disabled={isRating}
                      onClick={submitFeedback}
                    >
                      Send feedback
                    </Button>
                  </div>
                </PopoverPopup>
              </Popover>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MessageBubble;

import { Link } from "@/src/shared/lib/router";

import ChatStatusInfo from "@/src/shared/ui/ChatStatusInfo";
import { usePromptQuota } from "./hooks/usePromptQuota";

/**
 * The "you've hit today's prompt limit" banner shown above the chat input.
 * Self-guarding: renders nothing until the quota is exhausted.
 */
function PromptQuotaNotice({ className }: { className?: string }) {
  const { promptsExhausted, totalPrompts } = usePromptQuota();
  if (!promptsExhausted) return null;

  return (
    <div className={className}>
      <ChatStatusInfo type="error">
        <p>
          <strong>
            You&apos;ve reached today&apos;s limit of {totalPrompts} prompts.
          </strong>
          <br />
          Wait until tomorrow for new prompts, or{" "}
          <Link href="/app/classic" className="text-primary underline">
            continue without AI
          </Link>
          .
        </p>
      </ChatStatusInfo>
    </div>
  );
}

export default PromptQuotaNotice;

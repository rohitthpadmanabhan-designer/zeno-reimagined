import { useState } from "react";
import { SAMPLE_PROMPT_KEYS } from "../constants/sample-prompts";
import useChatStore from "../store/chatStore";
import { useRouter, usePathname } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import { firstMessageRedirectPath } from "../utils/threadNavigation";

const SAMPLE_COUNT = 3;

/** `count` distinct random indices below `length`. */
function randomIndices(length: number, count: number): number[] {
  const pool = Array.from({ length }, (_, i) => i);
  return Array.from(
    { length: Math.min(count, length) },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  );
}

/**
 * Three sample prompts in the UI language. The picks are drawn once, by
 * index, so switching language translates the same three prompts.
 */
export default function SamplePrompts() {
  const { sendMessage } = useChatStore();
  const { t } = useTranslation();
  const [picks] = useState(() =>
    randomIndices(SAMPLE_PROMPT_KEYS.length, SAMPLE_COUNT)
  );
  const router = useRouter();
  const pathname = usePathname();
  const prompts = picks.map((i) => t(SAMPLE_PROMPT_KEYS[i]));

  const submitPrompt = async (prompt: string) => {
    const result = await sendMessage(prompt);
    if (result.isNew) {
      const redirect = firstMessageRedirectPath(
        pathname,
        result.id,
        window.location.search
      );
      if (redirect) router.replace(redirect);
    }
  };

  return (
    <div className="mt-4 mb-2 flex flex-col gap-2">
      {prompts.map((prompt) => (
        <div
          key={prompt}
          className="rounded-md border border-border bg-background p-2 text-xs transition-all duration-[240ms] ease-in-out hover:cursor-pointer hover:border-primary hover:bg-muted"
          onClick={() => submitPrompt(prompt)}
        >
          {prompt}
        </div>
      ))}
    </div>
  );
}

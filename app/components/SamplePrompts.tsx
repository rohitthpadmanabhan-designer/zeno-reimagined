import { Box } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SAMPLE_PROMPT_KEYS } from "../constants/sample-prompts";
import useChatStore from "../store/chatStore";
import { useRouter, usePathname } from "@/src/shared/lib/router";
import { useTranslation } from "@/src/shared/lib/i18n";
import { firstMessageRedirectPath } from "../utils/threadNavigation";

const SAMPLE_COUNT = 3;
const CYCLE_MS = 4800;
const EASE = [0.22, 1, 0.36, 1] as const;

/** `count` distinct random indices below `length`. */
function randomIndices(length: number, count: number): number[] {
  const pool = Array.from({ length }, (_, i) => i);
  return Array.from(
    { length: Math.min(count, length) },
    () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
  );
}

function nextUnusedIndex(current: number[], length: number): number {
  const used = new Set(current);
  const next = Math.floor(Math.random() * length);
  for (let i = 0; i < length; i++) {
    const candidate = (next + i) % length;
    if (!used.has(candidate)) return candidate;
  }
  return next;
}

/**
 * Three sample prompts in the UI language. The agent fan cycles through the
 * catalogue so the front card keeps changing.
 */
export default function SamplePrompts({
  variant = "default",
}: {
  variant?: "default" | "agent";
} = {}) {
  const { sendMessage } = useChatStore();
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [picks, setPicks] = useState(() =>
    randomIndices(SAMPLE_PROMPT_KEYS.length, SAMPLE_COUNT)
  );
  const [paused, setPaused] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const prompts = picks.map((i) => t(SAMPLE_PROMPT_KEYS[i]));

  useEffect(() => {
    // Agent empty state keeps a stable trio — cycling the cards made the
    // panel jump and overlap while the thread was still empty.
    if (variant === "agent") return;
    if (paused || reduceMotion) return;
    if (SAMPLE_PROMPT_KEYS.length <= SAMPLE_COUNT) return;

    const id = window.setInterval(() => {
      setPicks((current) => [
        ...current.slice(1),
        nextUnusedIndex(current, SAMPLE_PROMPT_KEYS.length),
      ]);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [variant, paused, reduceMotion]);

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

  if (variant === "agent") {
    return (
      <div
        className="ax-chat-suggestions"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setPaused(false);
          }
        }}
      >
        <AnimatePresence initial={false}>
          {picks.map((pick, i) => (
            <motion.button
              key={SAMPLE_PROMPT_KEYS[pick]}
              type="button"
              className="ax-chat-prompt"
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 0.28, ease: EASE }
              }
              onClick={() => void submitPrompt(prompts[i])}
            >
              {prompts[i]}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Box display="flex" flexDir="column" gap={1.5} mt={4} mb={2}>
      {prompts.map((prompt) => (
        <Box
          key={prompt}
          px={3}
          py={2}
          rounded="lg"
          border="1px solid"
          borderColor="var(--gui-line)"
          fontSize="12px"
          lineHeight="1.4"
          color="var(--gui-fg)"
          bg="var(--gui-surface)"
          transition="background-color 140ms var(--gui-ease-out), border-color 140ms var(--gui-ease-out)"
          _hover={{
            cursor: "pointer",
            bg: "var(--gui-hover)",
            borderColor: "var(--gui-line-strong)",
          }}
          onClick={() => submitPrompt(prompt)}
        >
          {prompt}
        </Box>
      ))}
    </Box>
  );
}

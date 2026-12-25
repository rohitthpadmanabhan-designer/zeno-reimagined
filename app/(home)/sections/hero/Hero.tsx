import { useCallback, useEffect, useState } from "react";
import { useRouter } from "@/src/shared/lib/router";
import {
  ArrowsClockwiseIcon,
  CaretRightIcon,
  QuestionIcon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import { Textarea } from "@/src/shared/ui/coss/textarea";
import { Tooltip } from "@/src/shared/ui/tooltip";
import GlobalHeader from "../../../components/GlobalHeader";
import SystemBanner from "../../../components/SystemBanner";

type PromptMarqueeProps = {
  prompts: string[];
  promptIndex: number;
  setPromptIndex: React.Dispatch<React.SetStateAction<number>>;
};

export default function LandingHero({
  prompts,
  promptIndex,
  setPromptIndex,
}: PromptMarqueeProps) {
  const router = useRouter();
  const [promptTimer, setPromptTimer] = useState(10);
  const [animationKey, setAnimationKey] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const [sendingPrompt, setSendingPrompt] = useState(false);
  const hasPrompts = prompts.length > 0;
  const activePrompt = hasPrompts ? prompts[promptIndex] : "";

  const advancePrompt = useCallback(() => {
    if (!hasPrompts) return;
    setPromptIndex((idx) => (idx + 1) % prompts.length);
  }, [hasPrompts, prompts.length, setPromptIndex]);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    setSendingPrompt(false);
  }, []);

  useEffect(() => {
    if (!ready || isInputFocused || inputValue.length > 0 || sendingPrompt)
      return; // Pause timer if typing or sendingPrompt
    const interval = setInterval(() => {
      setPromptTimer((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [
    prompts.length,
    setPromptIndex,
    isInputFocused,
    inputValue,
    sendingPrompt,
    advancePrompt,
    ready,
  ]);

  useEffect(() => {
    if (!ready || isInputFocused || inputValue.length > 0 || sendingPrompt)
      return;
    if (promptTimer !== 1) return;
    advancePrompt();
    setAnimationKey((k) => k + 1);
    setPromptTimer(10);
  }, [
    ready,
    isInputFocused,
    inputValue,
    sendingPrompt,
    promptTimer,
    advancePrompt,
  ]);
  // Measure the width of one set of prompts after render

  const LANDING_PAGE_VERSION = import.meta.env.NEXT_PUBLIC_LANDING_PAGE_VERSION;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without Shift) or Command+Enter
    if (
      (e.key === "Enter" && !e.shiftKey && !e.metaKey) ||
      (e.key === "Enter" && e.metaKey)
    ) {
      e.preventDefault(); // Prevents newline
      submitPrompt();
    }
    // If Shift+Enter, do nothing: allow newline
  };

  const submitPrompt = async () => {
    if (sendingPrompt) return;
    setSendingPrompt(true);
    const message = inputValue.trim() || activePrompt;
    localStorage.setItem("bypassWelcomeModal", "true");
    const encodedMessage = encodeURI(message);
    router.push(`/app?prompt=${encodedMessage}`);
  };

  return (
    <div
      className="relative top-0 left-0 z-10 h-full w-full overflow-hidden"
      style={{
        backgroundColor: "hsla(225, 52%, 11%, 1)",
        backgroundImage:
          "radial-gradient(circle at 80% 80%, hsl(225deg 70% 15%) 0%, hsl(224deg 65% 11%) 50%)",
      }}
    >
      <GlobalHeader />
      {/* Rebrand announcement — full-width, not dismissible on the landing page */}
      <div className="relative z-10">
        <SystemBanner />
      </div>
      <div className="pointer-events-none absolute top-28 z-0 h-full w-full bg-[#0D1429] [&>video]:h-full [&>video]:w-full [&>video]:object-cover [&>video]:object-top">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/landing-hero-poster.jpg"
        >
          <source src={"/landing-hero-bg.webm"} type="video/webm" />
          <source src={"/landing-hero-bg.mp4"} type="video/mp4" />
        </video>
      </div>
      {/* Hero Container */}
      <div className="relative z-10 min-h-0 py-20 pt-14 pb-24 md:pt-24 md:pb-32 xl:min-h-[45vh]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 md:gap-10 md:px-0">
          <div className="mx-auto flex max-w-2xl flex-col gap-2 px-0 text-center text-background">
            <h1
              className="mb-0 text-3xl font-bold text-background md:text-5xl"
              style={{ textShadow: "2px 2px 5px hsla(225, 52%, 11%, 0.75)" }}
            >
              Tackle nature&rsquo;s toughest monitoring challenges
            </h1>
            <p
              className="text-lg"
              style={{ textShadow: "2px 2px 5px hsla(225, 52%, 11%, 0.75)" }}
            >
              Global Nature Watch Horizon is an open, AI-powered system that
              transforms cutting-edge land monitoring data into intelligence for
              understanding Earth&rsquo;s landscapes. Explore the preview and
              help shape the future of land monitoring.
            </p>
          </div>
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-0">
            {(LANDING_PAGE_VERSION === "public" ||
              LANDING_PAGE_VERSION === "limited") && (
              <div className="z-10 rounded-xl bg-background p-4">
                <Textarea
                  key={
                    !isInputFocused && inputValue === ""
                      ? promptIndex
                      : undefined
                  }
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onKeyDown={handleKeyDown}
                  className={cn(
                    "min-h-[20px] max-h-[3lh] w-full resize-none border-0 p-0 text-base shadow-none outline-none focus:shadow-none focus:outline-none focus-visible:ring-0 disabled:opacity-100",
                    sendingPrompt
                      ? "text-muted-foreground placeholder:text-muted-foreground"
                      : "text-foreground placeholder:text-foreground"
                  )}
                  placeholder={activePrompt}
                  aria-label="Ask a question..."
                  disabled={sendingPrompt}
                />
                <div className="mt-4 flex justify-between gap-4">
                  <div className="flex flex-col items-start gap-2">
                    <Button
                      key={animationKey}
                      variant="outline"
                      className="relative overflow-hidden rounded-lg"
                      onClick={() => {
                        setPromptTimer(10);
                        advancePrompt();
                        setAnimationKey((k) => k + 1);
                      }}
                    >
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 -z-10 h-full w-[10%] bg-[var(--zeno-secondary-100)]"
                        style={{
                          animation: ready ? "fillWidth 10s linear" : "none",
                          animationPlayState:
                            isInputFocused ||
                            inputValue.length > 0 ||
                            sendingPrompt
                              ? "paused"
                              : "running",
                        }}
                      />
                      <ArrowsClockwiseIcon />
                      New Suggestion
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Automatically updating in {promptTimer}s
                    </p>
                  </div>
                  <Button
                    className="rounded-lg"
                    onClick={submitPrompt}
                    title="Submit prompt to assistant and go to application"
                    disabled={sendingPrompt}
                  >
                    {sendingPrompt ? <Spinner className="mr-2 size-4" /> : null}
                    {sendingPrompt ? "Sending" : "Go"}
                    <CaretRightIcon weight="bold" />
                  </Button>
                </div>
              </div>
            )}
            <div className="z-10 flex flex-wrap items-start justify-between gap-2 rounded-md bg-neutral-950/40 px-2 py-1 text-xs text-background backdrop-blur-xs md:items-center">
              <p>
                <Badge className="mr-1 rounded-[4px] px-1 py-0 text-[8px]">
                  PREVIEW
                </Badge>
                Global Nature Watch Horizon is
                {LANDING_PAGE_VERSION === "closed"
                  ? " in closed preview."
                  : LANDING_PAGE_VERSION === "limited"
                    ? " in limited preview."
                    : " in preview."}
              </p>
              <Tooltip
                openDelay={100}
                closeDelay={300}
                content="This is an early version of Global Nature Watch. Our agent may make mistakes and some features are still in development. Your usage and feedback will help us enhance it!"
              >
                <div className="flex cursor-pointer items-center gap-1 text-background underline decoration-dotted">
                  <QuestionIcon />
                  What does preview mean?
                </div>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

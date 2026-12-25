"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Loader2 } from "lucide-react";
import { cn } from "@/src/shared/lib/cn";
import { Button } from "@/src/shared/ui/coss/button";
import { Checkbox } from "@/src/shared/ui/coss/checkbox";
import { personNames } from "../lib/person-names";
import { TermsConsentLabel } from "./TermsConsentLabel";

export interface WelcomeConsentProps {
  /** Display name from the Resource Watch account; only the first word is shown. */
  name?: string | null;
  /** The question that runs after Continue, if the person arrived with one. */
  pendingPrompt?: string | null;
  isSubmitting?: boolean;
  onContinue: () => void;
}

/**
 * The waiting question, clamped to three lines so the consent checkbox and
 * Continue stay in view; the toggle shows only when the clamp hides text.
 */
function PendingPrompt({ prompt }: { prompt: string }) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [expanded, setExpanded] = useState(false);

  // Measured once while clamped; expanding removes the clamp, not the toggle.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (el) setOverflows(el.scrollHeight > el.clientHeight);
  }, [prompt]);

  return (
    <div className="rounded-lg bg-[var(--zeno-primary-100)] p-3 text-sm leading-normal text-foreground shadow-lg">
      <p ref={textRef} className={cn(!expanded && "line-clamp-3")}>
        {prompt}
      </p>
      {overflows && (
        <Button
          variant="link"
          size="xs"
          className="mt-1 h-auto px-0 text-primary underline"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Show less" : "Show full question"}
        </Button>
      )}
    </div>
  );
}

/**
 * The one screen between sign-in and the first answer. Consent is the only
 * input; everything else about the person is asked for later, in the chat.
 */
export function WelcomeConsent({
  name,
  pendingPrompt,
  isSubmitting = false,
  onContinue,
}: WelcomeConsentProps) {
  const [accepted, setAccepted] = useState(false);
  const consentId = useId();
  const { firstName } = personNames({}, name);

  return (
    <div className="mx-auto w-full max-w-lg rounded-lg border border-border bg-background p-6 md:p-8">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-normal">
            {firstName ? (
              <>
                Welcome, <span className="font-bold">{firstName}</span>
              </>
            ) : (
              "Welcome to Global Nature Watch"
            )}
          </h1>
          {pendingPrompt ? (
            <p className="text-muted-foreground">
              Your question is ready to run:
            </p>
          ) : (
            <p className="text-muted-foreground">
              One step before you start exploring.
            </p>
          )}
        </div>

        {pendingPrompt && <PendingPrompt prompt={pendingPrompt} />}

        <div className="flex items-start gap-2.5 text-sm font-normal">
          <Checkbox
            id={consentId}
            className="mt-0.5"
            checked={accepted}
            onCheckedChange={(checked) => setAccepted(Boolean(checked))}
          />
          <label htmlFor={consentId} className="cursor-pointer">
            <TermsConsentLabel />
          </label>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            disabled={!accepted || isSubmitting}
            onClick={onContinue}
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {pendingPrompt ? "Continue to your answer" : "Continue to Horizon"}
            <ArrowRightIcon />
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            You can tell us about yourself later. It takes about 30 seconds.
          </p>
          <p className="rounded-sm bg-yellow-50 px-2 py-1.5 text-center text-xs text-muted-foreground">
            By creating an account, you agree to receive periodic account and
            system-related email updates related to Global Nature Watch.
          </p>
        </div>
      </div>
    </div>
  );
}

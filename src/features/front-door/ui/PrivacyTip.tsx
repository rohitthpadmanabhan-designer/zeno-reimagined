"use client";

import { useId, useState } from "react";
import { QuestionIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { GNW_AI_PRIVACY_POLICY, WRI_PRIVACY_POLICY } from "../model/terms";
import { TermsAnchor } from "./TermsConsentLabel";

/**
 * "How we use your data": a "?" next to the card's title that toggles a
 * line linking the privacy policies. A click toggle rather than a hover
 * tooltip, so it works on touch and its links can be reached.
 */
export function usePrivacyTip() {
  const [open, setOpen] = useState(false);
  const id = useId();

  const button = (
    <Button
      size="icon-xs"
      variant={open ? "default" : "ghost"}
      className="h-5 w-5 rounded-full"
      aria-label="How we use your data"
      aria-expanded={open}
      aria-controls={id}
      onClick={() => setOpen((o) => !o)}
    >
      <QuestionIcon />
    </Button>
  );

  const tip = open ? (
    <div
      id={id}
      className="rounded-md bg-foreground px-2.5 py-2 text-xs text-background"
    >
      How we store and use your data:{" "}
      <TermsAnchor link={WRI_PRIVACY_POLICY} className="text-background" /> ·{" "}
      <TermsAnchor link={GNW_AI_PRIVACY_POLICY} className="text-background" />
    </div>
  ) : null;

  return { button, tip };
}

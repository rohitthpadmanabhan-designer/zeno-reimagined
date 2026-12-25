"use client";

import { cn } from "@/src/shared/lib/cn";
import {
  GNW_AI_PRIVACY_POLICY,
  GNW_AI_TERMS_OF_USE,
  WRI_PRIVACY_POLICY,
  WRI_TERMS_OF_USE,
  type TermsLink,
} from "../model/terms";

/** One of the policy documents, opened in a new tab. */
export function TermsAnchor({
  link,
  className,
}: {
  link: TermsLink;
  className?: string;
}) {
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("underline", className)}
    >
      {link.label}
    </a>
  );
}

/**
 * The consent sentence and its four links, for /welcome's Checkbox.Label:
 * word for word what the old onboarding form asked people to agree to.
 */
export function TermsConsentLabel() {
  return (
    <>
      I accept the <TermsAnchor link={WRI_TERMS_OF_USE} /> and{" "}
      <TermsAnchor link={GNW_AI_TERMS_OF_USE} />
      {", "}
      and I acknowledge the privacy practices described in the{" "}
      <TermsAnchor link={WRI_PRIVACY_POLICY} /> and the{" "}
      <TermsAnchor link={GNW_AI_PRIVACY_POLICY} />.
    </>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { SignOutIcon, UserIcon } from "@phosphor-icons/react";
import {
  CompleteProfileMenuItem,
  NUDGE_CONVERSATIONS,
  ProfileIncompleteDot,
  ProfileNudgeBanner,
  ProfilePromptCard,
  WelcomeConsent,
  personNames,
  type ProfileCardPatch,
} from "@/src/features/front-door";
import { MOCK_PROFILE_CONFIG } from "./mock-profile-config";
import { DEBUG_NAV_OFFSET, DEBUG_SECTIONS } from "./sections";
import { AskRulesSimulator } from "./AskRulesSimulator";
import { LONG_QUESTION, PERSONAS, QUESTION, type PersonaId } from "./personas";

/** Two to four pill buttons that pick one value. */
function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<[T, string]>;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map(([id, label]) => (
        <Button
          key={id}
          size="xs"
          className="rounded-full"
          variant={id === value ? "default" : "outline"}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

/** One component: when it shows on the left, the live component on the right. */
function ComponentSection({
  id,
  title,
  rules,
  controls,
  children,
}: {
  id: string;
  title: string;
  rules: string[];
  controls?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      style={{ scrollMarginTop: DEBUG_NAV_OFFSET }}
      className="border-t border-border pt-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-4 lg:gap-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Triggers when
          </p>
          <ul className="pl-4 text-sm text-muted-foreground list-disc">
            {rules.map((rule) => (
              <li key={rule} className="mb-1">
                {rule}
              </li>
            ))}
          </ul>
          {controls}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

const TERMS_QUESTIONS = {
  yes: QUESTION,
  long: LONG_QUESTION,
  no: null,
} as const;

function TermsSection() {
  const [question, setQuestion] = useState<keyof typeof TERMS_QUESTIONS>("yes");
  return (
    <ComponentSection
      id={DEBUG_SECTIONS.terms.id}
      title={DEBUG_SECTIONS.terms.label}
      rules={[
        "After the Resource Watch sign-in, when the account hasn't accepted the current terms (replaces the /onboarding form).",
        "With ?prompt= in the URL, the question shows and Continue runs it.",
        "The question is clamped to three lines; Show full question appears only when that hides text.",
        "Never for someone who already has a GNW profile.",
      ]}
      controls={
        <Segmented
          value={question}
          options={[
            ["yes", "Arrived with a question"],
            ["long", "Long question"],
            ["no", "No question"],
          ]}
          onChange={setQuestion}
        />
      }
    >
      <WelcomeConsent
        key={question}
        name="Maria Silva"
        pendingPrompt={TERMS_QUESTIONS[question]}
        onContinue={() => undefined}
      />
    </ComponentSection>
  );
}

function ProfileCardSection() {
  const [personaId, setPersonaId] = useState<PersonaId>("new");
  const [saved, setSaved] = useState<ProfileCardPatch | null>(null);
  const [version, setVersion] = useState(0);
  const persona = PERSONAS[personaId];
  const reset = () => {
    setSaved(null);
    setVersion((v) => v + 1);
  };

  return (
    <ComponentSection
      id={DEBUG_SECTIONS.profileCard.id}
      title={DEBUG_SECTIONS.profileCard.label}
      rules={[
        "After the person's first answer ever (live answers only; replaying a thread never counts).",
        "From “Add details” on the banner.",
        "One-click confirmation when GFW covers country, sector and organisation; the fields otherwise.",
        "Save ends every ask. “Not now” removes the card.",
      ]}
      controls={
        <div className="flex flex-col gap-2">
          <Segmented
            value={personaId}
            options={Object.values(PERSONAS).map((p) => [p.id, p.label])}
            onChange={(id) => {
              setPersonaId(id);
              reset();
            }}
          />
          <p className="text-xs text-muted-foreground">{persona.summary}</p>
        </div>
      }
    >
      <div className="flex flex-col gap-3 max-w-[420px]">
        {saved ? (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">
              Saved. The PATCH /api/auth/profile body:
            </p>
            <pre className="block whitespace-pre p-3 text-xs font-mono bg-muted rounded-md overflow-x-auto">
              {JSON.stringify(saved, null, 2)}
            </pre>
            <Button
              size="xs"
              variant="outline"
              className="self-start"
              onClick={reset}
            >
              Show the card again
            </Button>
          </div>
        ) : (
          <ProfilePromptCard
            key={`${personaId}-${version}`}
            options={MOCK_PROFILE_CONFIG}
            suggestion={persona.suggestion}
            names={personNames({}, persona.name)}
            defaultCountry={persona.defaultCountry}
            onSave={setSaved}
            onDismiss={reset}
          />
        )}
      </div>
    </ComponentSection>
  );
}

function BannerSection() {
  return (
    <ComponentSection
      id={DEBUG_SECTIONS.banner.id}
      title={DEBUG_SECTIONS.banner.label}
      rules={[
        "The card was shown and the profile still isn't saved.",
        `In the chat after the first answer of a new conversation, in the next ${NUDGE_CONVERSATIONS} new conversations only.`,
        "Goes when the next question is sent or the conversation is left; × closes it.",
        "“Add details” replaces it with the profile card. No banner for the email list.",
      ]}
    >
      <div className="flex flex-col gap-6 max-w-[420px]">
        <ProfileNudgeBanner
          onOpen={() => undefined}
          onDismiss={() => undefined}
        />
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Try the rules</p>
          <AskRulesSimulator />
        </div>
      </div>
    </ComponentSection>
  );
}

function AccountMenuSection() {
  return (
    <ComponentSection
      id={DEBUG_SECTIONS.accountMenu.id}
      title={DEBUG_SECTIONS.accountMenu.label}
      rules={[
        "Whenever the profile is incomplete, including after the banners stop.",
        "“Complete your profile” replaces User Profile, and goes to the same page (/dashboard).",
      ]}
    >
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-muted-foreground"
            />
          }
        >
          <UserIcon size={16} />
          maria@example.org
          <ProfileIncompleteDot />
        </MenuTrigger>
        <MenuPopup side="bottom" align="start">
          <CompleteProfileMenuItem onSelect={() => undefined} />
          <MenuSeparator />
          <MenuItem disabled className="text-destructive">
            <SignOutIcon />
            Logout
          </MenuItem>
        </MenuPopup>
      </Menu>
    </ComponentSection>
  );
}

/**
 * The front door's interactive pieces, each with the rules for when it
 * appears. Offline: mock options and people, nothing is saved.
 */
export default function FrontDoorSections() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Front door components</h2>
        <p className="text-muted-foreground max-w-[70ch]">
          Each piece of the lower-friction sign-up, live, with when it appears.
          Built from the front-door slice with mock options; no API calls,
          nothing is saved.
        </p>
      </div>
      <TermsSection />
      <ProfileCardSection />
      <BannerSection />
      <AccountMenuSection />
    </div>
  );
}

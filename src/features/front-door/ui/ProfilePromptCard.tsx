"use client";

import { useState } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { Loader2 } from "lucide-react";
import { useLocale } from "@/src/shared/lib/i18n";
import { Link } from "@/src/shared/lib/router";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import type { PersonNames } from "../lib/person-names";
import {
  draftFromSuggestion,
  isProfileDraftComplete,
  known,
  profileCardMode,
  toProfilePatch,
  type ProfileCardMode,
  type ProfileCardOptions,
  type ProfileCardPatch,
  type ProfileDraft,
  type ProfileSuggestion,
} from "../model/profile-card";
import { OptionCombobox, OptionSelect } from "./ProfileCardOptionFields";
import { ProfileCardOptIns, type DraftUpdate } from "./ProfileCardOptIns";
import { usePrivacyTip } from "./PrivacyTip";

export interface ProfilePromptCardProps {
  options: ProfileCardOptions;
  /** A profile found elsewhere (MyGFW), already mapped to GNW codes. */
  suggestion?: ProfileSuggestion;
  /** Prefill for the email list's name fields (GFW, else the account). */
  names?: PersonNames;
  /** Pre-selects country when nothing better is known, e.g. from the browser locale. */
  defaultCountry?: string;
  isSaving?: boolean;
  onSave: (patch: ProfileCardPatch) => void;
  onDismiss: () => void;
}

/** Where the full profile form lives (User Profile). */
const FULL_PROFILE_HREF = "/dashboard";

function initialDraft(
  suggestion: ProfileSuggestion | undefined,
  options: ProfileCardOptions,
  names: PersonNames | undefined,
  defaultCountry: string | undefined,
  defaultLanguage: string
): ProfileDraft {
  const draft = draftFromSuggestion(suggestion, options, names);
  return {
    ...draft,
    country: draft.country || known(defaultCountry, options.countries),
    language: draft.language || known(defaultLanguage, options.languages),
  };
}

function headingFor(
  mode: ProfileCardMode,
  suggestion: ProfileSuggestion | undefined,
  editing: boolean
): { title: string; body: string } {
  if (mode === "confirm") {
    return {
      title: "We found your Global Forest Watch profile",
      body: "Use these details in Global Nature Watch? Nothing is saved until you confirm.",
    };
  }
  if (editing) {
    return {
      title: "Check your details",
      body: "We filled these in from your Global Forest Watch profile.",
    };
  }
  if (suggestion) {
    return {
      title: "We found part of your Global Forest Watch profile",
      body: "Fill in the rest to finish. It takes about 30 seconds.",
    };
  }
  return {
    title: "Help us tailor Global Nature Watch",
    body: "About 30 seconds. We use this to improve answers for people in your field.",
  };
}

function ConfirmRows({
  draft,
  options,
}: {
  draft: ProfileDraft;
  options: ProfileCardOptions;
}) {
  const rows: Array<[string, string | undefined]> = [
    ["Country", options.countries[draft.country]],
    ["Language", options.languages[draft.language]],
    ["Sector", options.sectors[draft.sector]],
    ["Organisation", draft.organisation],
  ];
  return (
    <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-6 gap-y-1.5 text-sm">
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function ProfileFields({
  draft,
  options,
  onChange,
}: {
  draft: ProfileDraft;
  options: ProfileCardOptions;
  onChange: DraftUpdate;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(max(13rem,calc(50%-0.375rem)),1fr))] gap-3">
      <OptionCombobox
        id="profile-card-country"
        label="Country"
        placeholder="Select country"
        options={options.countries}
        value={draft.country}
        onChange={(country) => onChange((d) => ({ ...d, country }))}
      />
      <OptionCombobox
        id="profile-card-language"
        label="Preferred language"
        optional
        placeholder="Select language"
        options={options.languages}
        value={draft.language}
        onChange={(language) => onChange((d) => ({ ...d, language }))}
      />
      <OptionSelect
        id="profile-card-sector"
        label="Sector"
        placeholder="Select sector"
        options={options.sectors}
        value={draft.sector}
        onChange={(sector) => onChange((d) => ({ ...d, sector }))}
      />
      <Field className="col-span-full">
        <FieldLabel htmlFor="profile-card-organisation">
          Organisation
        </FieldLabel>
        <Input
          id="profile-card-organisation"
          size="sm"
          required
          className="bg-background"
          placeholder="e.g. Kenya Forest Service"
          autoComplete="organization"
          value={draft.organisation}
          onChange={(e) => {
            const organisation = e.target.value;
            onChange((d) => ({ ...d, organisation }));
          }}
        />
        <FieldDescription>
          Please write the full name. Avoid acronyms.
        </FieldDescription>
      </Field>
    </div>
  );
}

/**
 * Asks for the profile after an answer instead of before it.
 */
export function ProfilePromptCard({
  options,
  suggestion,
  names,
  defaultCountry,
  isSaving = false,
  onSave,
  onDismiss,
}: ProfilePromptCardProps) {
  const [editing, setEditing] = useState(false);
  const [suggestedMode] = useState(() => profileCardMode(suggestion, options));
  const mode: ProfileCardMode = editing ? "fields" : suggestedMode;
  const locale = useLocale();
  const [draft, setDraft] = useState<ProfileDraft>(() =>
    initialDraft(suggestion, options, names, defaultCountry, locale)
  );
  const privacy = usePrivacyTip();
  const { title, body } = headingFor(mode, suggestion, editing);
  const canSave = isProfileDraftComplete(draft, options) && !isSaving;
  const save = () => onSave(toProfilePatch(draft, options));

  return (
    <section
      aria-label={title}
      className="rounded-lg border border-[var(--zeno-primary-200)] bg-[var(--zeno-primary-25)] p-4"
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1">
            <p className="font-semibold">{title}</p>
            {privacy.button}
          </div>
          {privacy.tip}
          <p className="text-sm text-muted-foreground">{body}</p>
        </div>

        {mode === "confirm" ? (
          <ConfirmRows draft={draft} options={options} />
        ) : (
          <ProfileFields draft={draft} options={options} onChange={setDraft} />
        )}

        <ProfileCardOptIns
          options={options}
          draft={draft}
          onChange={setDraft}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" disabled={!canSave} onClick={save}>
            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
            {mode === "confirm" ? "Looks right" : "Save"}
          </Button>
          {mode === "confirm" ? (
            <Button
              variant="outline"
              size="sm"
              className="bg-background"
              onClick={() => setEditing(true)}
            >
              Edit details
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={onDismiss}>
              Not now
            </Button>
          )}
          <Link
            href={FULL_PROFILE_HREF}
            className="ml-auto inline-flex min-h-9 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Full profile
            <ArrowUpRightIcon aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

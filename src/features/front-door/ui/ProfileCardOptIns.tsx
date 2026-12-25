"use client";

import { useId } from "react";
import { Checkbox } from "@/src/shared/ui/coss/checkbox";
import { Field, FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import { TopicPills, toggleTopic } from "@/src/shared/ui/TopicPills";
import type { ProfileCardOptions, ProfileDraft } from "../model/profile-card";

/** Changes the draft from its latest value, like a setState updater. */
export type DraftUpdate = (
  update: (draft: ProfileDraft) => ProfileDraft
) => void;

interface OptInsProps {
  options: ProfileCardOptions;
  draft: ProfileDraft;
  onChange: DraftUpdate;
}

function OptInCheckbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-2 text-sm font-normal">
      <Checkbox
        id={id}
        className="mt-0.5 bg-background"
        checked={checked}
        onCheckedChange={(val) => onChange(Boolean(val))}
      />
      <label htmlFor={id} className="cursor-pointer">
        {children}
      </label>
    </div>
  );
}

function NameField({
  id,
  label,
  autoComplete,
  value,
  onChange,
}: {
  id: string;
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>
        {label} <span aria-hidden="true">*</span>
      </FieldLabel>
      <Input
        id={id}
        size="sm"
        required
        className="bg-background"
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

function TopicPicker({ options, draft, onChange }: OptInsProps) {
  if (Object.keys(options.topics ?? {}).length === 0) return null;
  return (
    <div
      className="flex flex-col gap-1.5"
      role="group"
      aria-labelledby="profile-card-topics-label"
    >
      <p id="profile-card-topics-label" className="text-sm font-medium">
        Topics you are interested in
      </p>
      <TopicPills
        className="gap-1.5"
        topics={options.topics}
        selected={draft.topics}
        onToggle={(code) =>
          onChange((d) => ({ ...d, topics: toggleTopic(d.topics, code) }))
        }
      />
    </div>
  );
}

/**
 * The card's two opt-ins. Ticking the email list reveals what it needs:
 * names (prefilled from GFW or the account) and topics. Never pre-ticked.
 */
export function ProfileCardOptIns({ options, draft, onChange }: OptInsProps) {
  return (
    <div className="flex flex-col gap-3">
      <OptInCheckbox
        checked={draft.helpTestFeatures}
        onChange={(helpTestFeatures) =>
          onChange((d) => ({ ...d, helpTestFeatures }))
        }
      >
        I would like to help test new features.
      </OptInCheckbox>
      <OptInCheckbox
        checked={draft.receiveNewsEmails}
        onChange={(receiveNewsEmails) =>
          onChange((d) => ({ ...d, receiveNewsEmails }))
        }
      >
        Send me emails with news, resources and opportunities from Global Nature
        Watch.
      </OptInCheckbox>
      {draft.receiveNewsEmails && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-3">
            <NameField
              id="profile-card-first"
              label="First name"
              autoComplete="given-name"
              value={draft.firstName}
              onChange={(firstName) => onChange((d) => ({ ...d, firstName }))}
            />
            <NameField
              id="profile-card-last"
              label="Last name"
              autoComplete="family-name"
              value={draft.lastName}
              onChange={(lastName) => onChange((d) => ({ ...d, lastName }))}
            />
          </div>
          <TopicPicker options={options} draft={draft} onChange={onChange} />
        </div>
      )}
    </div>
  );
}

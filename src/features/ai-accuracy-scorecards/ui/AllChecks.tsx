/**
 * Every check the run's questions use, per step, in plain words; then the
 * checks that are tracked but not scored, and the ones no question calls for
 * yet. Shown in the methodology under "Show all checks"; wording lives in
 * `model/checks.ts`.
 */

import type { ReactNode } from "react";
import { Swatch } from "@/src/shared/ui/Swatch";
import { Badge } from "@/src/shared/ui/coss/badge";
import type { CheckInfo } from "../model/checks";
import { STAGE_COPY, STAGE_LABELS, STAGE_ORDER } from "../model/config";
import type { Question, StageKey } from "../model/types";
import { groupChecks } from "../lib/checks";
import { STAGE_COLORS } from "./palette";
import { Panel } from "./parts";

const BASICS: readonly (readonly [string, string])[] = [
  [
    "A check runs only when it applies",
    "Each question is scored only on the checks that are relevant to it. Checks that aren't relevant are skipped, so they don't count toward the score as a pass or a fail.",
  ],
  [
    "One miss and the try is wrong",
    "A try is accurate only if every check that applies to it passes.",
  ],
  [
    "Code decides most checks",
    "The few that must read what a reply means use an AI reviewer. The AI reviewer is never asked to do arithmetic: where figures must match, code compares them.",
  ],
  [
    "A few checks count toward two steps",
    "When one of these fails, we cannot tell which step went wrong, so the dashboard counts it as unattributed.",
  ],
];

function CheckItem({
  check,
  stage,
}: {
  readonly check: CheckInfo;
  /** The step it is listed under; a shared check names its other step. */
  readonly stage?: StageKey;
}) {
  const others = check.stages.filter((s) => s !== stage);
  return (
    <li className="border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold">{check.label}</p>
        <div className="flex items-center gap-1.5">
          {stage
            ? others.map((s) => (
                <Badge key={s} size="sm" variant="outline">
                  Shared with {STAGE_LABELS[s]}
                </Badge>
              ))
            : null}
          <Badge
            size="sm"
            variant={check.scoredBy === "ai" ? "info" : "secondary"}
          >
            {check.scoredBy === "ai" ? "AI reviewer" : "Code"}
          </Badge>
        </div>
      </div>
      <p className="mt-1 text-sm">{check.what}</p>
      {check.notScored ? (
        <p className="mt-1 text-sm text-muted-foreground">{check.notScored}</p>
      ) : null}
      <p className="mt-1.5 text-xs text-muted-foreground">
        Applies when {check.when}.{" "}
        <span className="font-mono text-muted-foreground/70">{check.key}</span>
      </p>
    </li>
  );
}

function CheckGroup({
  id,
  title,
  lead,
  color,
  children,
}: {
  readonly id?: string;
  readonly title: ReactNode;
  readonly lead: string;
  readonly color?: string;
  readonly children: ReactNode;
}) {
  return (
    <section id={id} className="pt-6">
      <h4 className="flex items-center gap-2 text-base font-semibold">
        {color ? <Swatch color={color} width={12} height={12} /> : null}
        {title}
      </h4>
      <p className="mt-1 mb-3 max-w-[72ch] text-sm text-muted-foreground">
        {lead}
      </p>
      <Panel
        className="border-l-[3px]"
        style={{ borderLeftColor: color ?? "var(--color-border)" }}
      >
        <ul className="list-none ps-0">{children}</ul>
      </Panel>
    </section>
  );
}

export function AllChecks({
  questions,
}: {
  readonly questions: readonly Question[];
}) {
  const { byStage, tracked, unused } = groupChecks(questions);
  return (
    <>
      <ul className="grid list-none grid-cols-1 gap-3 ps-0 sm:grid-cols-2">
        {BASICS.map(([title, text]) => (
          <li key={title}>
            <Panel className="h-full p-3 text-sm">
              <p className="font-semibold">{title}</p>
              <p className="mt-0.5 text-muted-foreground">{text}</p>
            </Panel>
          </li>
        ))}
      </ul>

      {byStage.map(({ stage, checks }) => (
        <CheckGroup
          key={stage}
          id={`checks-${stage}`}
          title={`${STAGE_ORDER.indexOf(stage) + 1} · ${STAGE_LABELS[stage]}`}
          lead={STAGE_COPY[stage].question}
          color={STAGE_COLORS[stage]}
        >
          {checks.map((c) => (
            <CheckItem key={c.key} check={c} stage={stage} />
          ))}
        </CheckGroup>
      ))}

      {tracked.length ? (
        <CheckGroup
          title="Tracked, not scored yet"
          lead="These checks run and are reported, but never decide whether an answer is right."
        >
          {tracked.map((c) => (
            <CheckItem key={c.key} check={c} />
          ))}
        </CheckGroup>
      ) : null}

      {unused.length ? (
        <CheckGroup
          title="Not used by this benchmark yet"
          lead={`The test harness has ${unused.length} more checks. We use them in our internal evals; no benchmark question calls for them yet, and they will count here once questions that need them are added. Several compare the reply or chart with a fixed expected answer; this benchmark instead recalculates each asked figure from the data Horizon fetched ("Reply gives the right figure from the data").`}
        >
          {unused.map((c) => (
            <li
              key={c.key}
              className="border-t border-border py-3 first:border-t-0 first:pt-0 last:pb-0"
            >
              <p className="font-semibold">{c.label}</p>
              <p className="mt-1 text-sm">{c.what}</p>
            </li>
          ))}
        </CheckGroup>
      ) : null}
    </>
  );
}

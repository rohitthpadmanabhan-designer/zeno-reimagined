import { useMemo, useState } from "react";
import { InfoTooltip } from "@/src/shared/ui/InfoTooltip";
import { STAGE_COPY, STAGE_LABELS } from "../../model/config";
import type { BenchmarkPage } from "../../model/types";
import { failureFlow } from "../../lib/failures";
import { STANDARDS, TIER_COPY, type Standard } from "../../lib/tiers";
import { STAGE_COLORS } from "../palette";
import { Panel, Section, Segmented } from "../parts";
import { FailureFlowChart, flowHeight, flowStages } from "./FailureFlowChart";

// "Checked" comes from the checks that ran, so a step can check fewer
// questions than the flow carries through it; and a question wrong at two
// steps counts only at the first, so this is not the step's own failure
// rate (AJ, 2026-10-29).
const FAILED_FIRST_INFO =
  "Of the questions where this step had something to check, how many went wrong here first. A question with nothing to check at a step counts as passing it. A question already wrong at an earlier step is counted there, not here.";

const STANDARD_OPTIONS = STANDARDS.map(
  (s) => [s, TIER_COPY[s].option] as const
);

export function FailureFlowSection({ page }: { readonly page: BenchmarkPage }) {
  // The headline's measure by default, so the two agree on first read.
  const [standard, setStandard] = useState<Standard>("every");
  const flows = useMemo(
    () => ({
      every: failureFlow(page.questions, "every"),
      most: failureFlow(page.questions, "most"),
      some: failureFlow(page.questions, "some"),
    }),
    [page.questions]
  );
  const stages = useMemo(() => flowStages(flows), [flows]);
  const height = useMemo(() => flowHeight(stages, flows), [stages, flows]);
  const flow = flows[standard];
  return (
    <Section
      id="fail"
      title="Where answers fail"
      sub="Horizon answers in five steps. Each wrong answer is counted once, at the step where it first went wrong."
      action={
        <Segmented
          label="Count a question as accurate when it is right"
          options={STANDARD_OPTIONS}
          value={standard}
          onChange={setStandard}
        />
      }
    >
      <Panel>
        <p className="font-semibold">
          Where the {flow.scored} scored questions end up
        </p>
        <p className="mb-1 text-sm text-muted-foreground">
          A question counts as accurate when it was right on{" "}
          {TIER_COPY[standard].tries}
          {standard === "every" ? ", the same measure as the headline" : ""}. A
          wrong question stays at the same step whichever measure you pick; a
          stricter measure only adds questions.
        </p>
        <p className="mb-3 text-sm text-muted-foreground">
          Not every check applies to every question. Questions skip checks that
          don&rsquo;t apply to them, and count as passing those steps.
        </p>
        <FailureFlowChart
          flow={flow}
          stages={stages}
          height={height}
          standard={standard}
        />
      </Panel>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {page.stages.map((s, i) => (
          <Panel
            key={s.key}
            className="flex flex-col gap-1 rounded-md border-t-[3px] p-3 text-sm"
            style={{ borderTopColor: STAGE_COLORS[s.key] }}
          >
            <p className="font-mono text-xs text-muted-foreground/70">
              Check {i + 1}
            </p>
            <p className="font-semibold">{STAGE_LABELS[s.key]}</p>
            <p className="flex-1 text-xs text-muted-foreground">
              {STAGE_COPY[s.key].card}
            </p>
            {/* Label and count stacked: side by side they wrap into each
                other on the five-column cards. */}
            <div className="mt-1 flex items-center gap-1 text-xs">
              Failed here first
              <InfoTooltip
                size={12}
                about={`"Failed here first" for ${STAGE_LABELS[s.key]}`}
              >
                {FAILED_FIRST_INFO}
              </InfoTooltip>
            </div>
            <p className="text-xs">
              <b>{flow.counts[s.key]}</b> of {s.checked} checked
            </p>
          </Panel>
        ))}
      </div>
    </Section>
  );
}

import { memo, useCallback, useDeferredValue, useState } from "react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { checkLabel } from "../model/checks";
import { STAGE_LABELS } from "../model/config";
import type {
  Attempt,
  AttemptError,
  BenchmarkPage,
  Question,
  QuestionStatus,
} from "../model/types";
import {
  filterQuestions,
  NO_FILTER,
  type QuestionFilter,
  type StatusFilter,
} from "../lib/questions";
import { STAGE_COLORS } from "./palette";
import { Eyebrow, Panel, Segmented } from "./parts";

const STATUS_FILTERS: readonly (readonly [StatusFilter, string])[] = [
  ["all", "All"],
  ["failed", "Failed"],
  ["inconsistent", "Inconsistent passes"],
];

const STATUS_BADGE: Readonly<
  Record<
    QuestionStatus,
    [string, "success" | "warning" | "error" | "secondary"]
  >
> = {
  pass: ["Passed", "success"],
  inconsistent: ["Inconsistent", "warning"],
  fail: ["Failed", "error"],
  error: ["Error", "error"],
  uncovered: ["Unchecked", "secondary"],
};

function AttemptMarks({ trials }: { readonly trials: readonly boolean[] }) {
  return (
    <div
      className="flex items-center gap-0.5 font-mono"
      aria-label={trials
        .map((ok, i) => `attempt ${i + 1} ${ok ? "right" : "wrong"}`)
        .join(", ")}
    >
      {trials.map((ok, i) => (
        <span
          key={i}
          className={
            ok
              ? "font-bold text-emerald-600 dark:text-emerald-400"
              : "font-bold text-destructive"
          }
        >
          {ok ? "✓" : "✗"}
        </span>
      ))}
    </div>
  );
}

function patternText(perTrial: readonly (boolean | null)[]): string {
  return perTrial
    .map(
      (v, i) =>
        `attempt ${i + 1}: ${v == null ? "did not run" : v ? "passed" : "failed"}`
    )
    .join(" · ");
}

const ATTEMPT_ERRORS: Readonly<Record<AttemptError["kind"], string>> = {
  no_answer: "no reply, counted as wrong",
  unscored: "could not be scored, left out",
};

function AttemptDetail({
  attempt,
  error,
  index,
}: {
  readonly attempt: Attempt | null;
  readonly error: AttemptError | null;
  readonly index: number;
}) {
  const note = error ? `${ATTEMPT_ERRORS[error.kind]} (${error.reason})` : null;
  if (!attempt) {
    return (
      <div className="text-xs">
        <b>Attempt {index + 1}</b>: {note ?? "no record"}
      </div>
    );
  }
  const bits = [
    `tools: ${attempt.tools.length ? attempt.tools.join(" → ") : "none"}`,
  ];
  if (attempt.aoiIds.length) {
    const shown = attempt.aoiIds.slice(0, 4).join(", ");
    bits.push(
      `place: ${shown}${attempt.aoiIds.length > 4 ? ` and ${attempt.aoiIds.length - 4} more` : ""}`
    );
  }
  bits.push(
    `dataset: ${attempt.datasetId ?? "none"}${attempt.contextLayer ? ` (${attempt.contextLayer})` : ""}`
  );
  if (attempt.dates)
    bits.push(`dates: ${attempt.dates[0]} to ${attempt.dates[1] ?? "open"}`);
  if (attempt.nudge) bits.push(`asked the user to choose (${attempt.nudge})`);
  if (attempt.charts)
    bits.push(`${attempt.charts} chart${attempt.charts > 1 ? "s" : ""}`);
  return (
    <div className="border-l-2 border-border pl-3 text-xs">
      <p className="font-semibold">Attempt {index + 1}</p>
      {note ? <p className="text-destructive">{note}</p> : null}
      <p className="font-mono break-words text-muted-foreground">
        {bits.join(" · ")}
      </p>
      {attempt.answerExcerpt ? (
        <p className="mt-1">&ldquo;{attempt.answerExcerpt}&hellip;&rdquo;</p>
      ) : null}
    </div>
  );
}

function QuestionDetail({ q }: { readonly q: Question }) {
  return (
    <div className="grid grid-cols-1 gap-6 py-2 lg:grid-cols-2">
      <div className="min-w-0">
        <h4 className="mb-2 text-xs font-semibold">Checks failed</h4>
        {q.failedChecks.length ? (
          <div className="grid gap-2">
            {q.failedChecks.map((f) => (
              <div key={f.check} className="text-xs">
                <p className="font-semibold">
                  {f.check}{" "}
                  <span className="font-normal text-muted-foreground/70">
                    · {STAGE_LABELS[f.stage]}
                  </span>
                </p>
                <p>
                  {checkLabel(f.check)}:{" "}
                  {f.verdict === "fail" ? (
                    <b>failed on at least 2 of 3 attempts</b>
                  ) : (
                    "passed overall, failed on 1 attempt"
                  )}
                </p>
                <p className="text-muted-foreground/70">
                  {patternText(f.perTrial)}
                  {f.actual ? ` · got ${f.actual}` : ""}
                </p>
                {f.reason ? (
                  <p className="text-muted-foreground/70">{f.reason}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs">Every check passed on every attempt.</p>
        )}
        <h4 className="mt-4 mb-2 text-xs font-semibold">
          Expected answer{q.drafted ? " (drafted, not yet reviewed)" : ""}
        </h4>
        <div className="font-mono text-xs break-words text-muted-foreground">
          {Object.entries(q.expected).map(([k, v]) => (
            <p key={k}>
              {k} = {v}
            </p>
          ))}
        </div>
        {q.traceUrl ? (
          <a
            href={q.traceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-xs text-primary hover:underline"
          >
            Open the trace (team access) →
          </a>
        ) : null}
      </div>
      <div className="min-w-0">
        <h4 className="mb-2 text-xs font-semibold">
          What it did on each attempt
        </h4>
        <div className="grid gap-3">
          {q.attempts.map((a, i) => (
            <AttemptDetail
              key={i}
              attempt={a}
              error={q.attemptErrors[i]}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** One question and, when open, its detail. Memoised so a keystroke or an
 * expanded row re-renders only the rows whose props changed. */
const QuestionRow = memo(function QuestionRow({
  q,
  isOpen,
  onToggle,
}: {
  readonly q: Question;
  readonly isOpen: boolean;
  readonly onToggle: (id: string) => void;
}) {
  const [badgeLabel, badgeVariant] = STATUS_BADGE[q.status];
  return (
    <>
      <TableRow
        tabIndex={0}
        aria-expanded={isOpen}
        className="cursor-pointer hover:bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        onClick={() => onToggle(q.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggle(q.id);
          }
        }}
      >
        <TableCell className="max-w-[28rem] whitespace-normal">
          <p>
            {q.query}
            {q.drafted ? (
              <Badge
                className="ml-2"
                size="sm"
                variant="warning"
                title="Expected answer drafted, not yet reviewed"
              >
                DRAFT
              </Badge>
            ) : null}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/70">
            {q.id} · {q.place}
            {q.synthetic ? " · synthetic" : ""}
          </p>
        </TableCell>
        <TableCell>{q.typeLabel}</TableCell>
        <TableCell>
          <Badge variant={badgeVariant} size="sm">
            {badgeLabel}
          </Badge>
        </TableCell>
        <TableCell>
          <AttemptMarks trials={q.trialsRight} />
        </TableCell>
        <TableCell>
          {q.primaryFailure ? (
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: STAGE_COLORS[q.primaryFailure] }}
              />
              <span>{STAGE_LABELS[q.primaryFailure]}</span>
            </div>
          ) : (
            <span className="text-muted-foreground/70">–</span>
          )}
        </TableCell>
        <TableCell className="whitespace-normal text-xs">
          {q.failedChecks.length ? (
            q.failedChecks.map((f) => (
              <p key={f.check}>
                {checkLabel(f.check)}
                {f.verdict === "pass" ? " (1 attempt)" : ""}
              </p>
            ))
          ) : (
            <span className="text-muted-foreground/70">none</span>
          )}
        </TableCell>
      </TableRow>
      {isOpen ? (
        <TableRow className="bg-muted/40">
          <TableCell colSpan={6} className="whitespace-normal">
            <QuestionDetail q={q} />
          </TableCell>
        </TableRow>
      ) : null}
    </>
  );
});

export function QuestionsView({
  page,
  initialUseCase,
}: {
  readonly page: BenchmarkPage;
  readonly initialUseCase: string;
}) {
  const [filter, setFilter] = useState<QuestionFilter>({
    ...NO_FILTER,
    useCase: initialUseCase,
  });
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const search = useDeferredValue(filter.search);
  const rows = filterQuestions(page.questions, { ...filter, search });

  function update(patch: Partial<QuestionFilter>) {
    setFilter((f) => ({ ...f, ...patch }));
  }

  const toggle = useCallback((id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <section aria-labelledby="questions-title" className="py-6 md:py-10">
      <Eyebrow>All questions</Eyebrow>
      <h1 id="questions-title" className="mt-1 text-2xl font-semibold">
        All {page.questions.length} benchmark questions
      </h1>
      <p className="mt-2 max-w-[70ch] text-sm text-muted-foreground">
        Each question, its result over three attempts, and which checks it
        failed. Select a row to see what the assistant did on each attempt.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Segmented
          label="Show"
          options={STATUS_FILTERS}
          value={filter.status}
          onChange={(status) => update({ status })}
        />
        <select
          id="questions-type"
          aria-label="Question type"
          className="h-8 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={filter.type}
          onChange={(e) => update({ type: e.target.value })}
        >
          <option value="">All types</option>
          {page.types.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
        <select
          id="questions-use-case"
          aria-label="Use case"
          className="h-8 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={filter.useCase}
          onChange={(e) => update({ useCase: e.target.value })}
        >
          <option value="">All use cases</option>
          {page.useCases.map((u) => (
            <option key={u.key} value={u.key}>
              {u.key}: {u.label}
            </option>
          ))}
        </select>
        <Input
          id="questions-search"
          size="sm"
          type="search"
          className="max-w-72"
          placeholder="Search questions or checks"
          aria-label="Search questions or checks"
          value={filter.search}
          onChange={(e) => update({ search: e.target.value })}
        />
        <span className="text-sm text-muted-foreground/70" aria-live="polite">
          {rows.length} of {page.questions.length} questions
        </span>
      </div>

      <Panel className="mt-4 overflow-x-auto p-0">
        <Table className="min-w-[860px] text-sm">
          <TableHeader>
            <TableRow>
              <TableHead>Question</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Result</TableHead>
              <TableHead>Attempts</TableHead>
              <TableHead>First failed check</TableHead>
              <TableHead>Checks failed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground/70">
                  No questions match these filters.
                </TableCell>
              </TableRow>
            ) : null}
            {rows.map((q) => (
              <QuestionRow
                key={q.id}
                q={q}
                isOpen={open.has(q.id)}
                onToggle={toggle}
              />
            ))}
          </TableBody>
        </Table>
      </Panel>
    </section>
  );
}

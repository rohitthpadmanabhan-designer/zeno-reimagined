/** Shared date-range / environment filter controls (tracey sidebar port). */

import { ReactNode } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { Checkbox } from "@/src/shared/ui/coss/checkbox";
import { Input } from "@/src/shared/ui/coss/input";
import { ENVIRONMENT_OPTIONS, type EnvironmentOption } from "../model/config";
import {
  DATE_PRESETS,
  useFiltersStore,
  type AnalysisGrain,
  type DatePreset,
} from "../model/filtersStore";

interface FiltersBarProps {
  readonly showExcludeInternal?: boolean;
  /** Show the turns/conversations unit toggle (Analytics view only). */
  readonly showGrain?: boolean;
}

const GRAIN_LABELS: Readonly<Record<AnalysisGrain, string>> = {
  turn: "Turns",
  conversation: "Conversations",
};

/** GNW metadata-label style: small uppercase mono. */
function FieldLabel({ children }: { readonly children: ReactNode }) {
  return (
    <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70">
      {children}
    </p>
  );
}

export function FiltersBar({
  showExcludeInternal = true,
  showGrain = false,
}: FiltersBarProps) {
  const {
    preset,
    startDate,
    endDate,
    environment,
    excludeInternal,
    grain,
    setPreset,
    setCustomRange,
    setEnvironment,
    setExcludeInternal,
    setGrain,
  } = useFiltersStore();

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div>
        <FieldLabel>Date preset</FieldLabel>
        <select
          className="h-8 w-[150px] rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={preset}
          onChange={(e) => setPreset(e.currentTarget.value as DatePreset)}
        >
          {DATE_PRESETS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <FieldLabel>Start date</FieldLabel>
        <Input
          size="sm"
          type="date"
          className="w-[150px]"
          value={startDate}
          max={endDate}
          onChange={(e) => setCustomRange(e.currentTarget.value, endDate)}
        />
      </div>

      <div>
        <FieldLabel>End date</FieldLabel>
        <Input
          size="sm"
          type="date"
          className="w-[150px]"
          value={endDate}
          min={startDate}
          onChange={(e) => setCustomRange(startDate, e.currentTarget.value)}
        />
      </div>

      <div>
        <FieldLabel>Environment</FieldLabel>
        <select
          className="h-8 w-[140px] rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={environment}
          onChange={(e) =>
            setEnvironment(e.currentTarget.value as EnvironmentOption)
          }
        >
          {ENVIRONMENT_OPTIONS.map((env) => (
            <option key={env} value={env}>
              {env}
            </option>
          ))}
        </select>
      </div>

      {showGrain ? (
        <div>
          <FieldLabel>Analyse by</FieldLabel>
          <div className="flex gap-1">
            {(["turn", "conversation"] as const).map((g) => (
              <Button
                key={g}
                size="sm"
                variant={grain === g ? "default" : "outline"}
                onClick={() => setGrain(g)}
              >
                {GRAIN_LABELS[g]}
              </Button>
            ))}
          </div>
        </div>
      ) : null}

      {showExcludeInternal ? (
        <div className="flex items-center gap-2 pb-1">
          <Checkbox
            id="exclude-internal-users"
            checked={excludeInternal}
            onCheckedChange={(checked) => setExcludeInternal(Boolean(checked))}
          />
          <label
            htmlFor="exclude-internal-users"
            className="cursor-pointer text-xs"
          >
            Exclude internal users
          </label>
        </div>
      ) : null}
    </div>
  );
}

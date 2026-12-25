/**
 * Evals screen: Overview, Trends, Runs and Coverage as URL-synced tabs on
 * one route (`/evals?tab=…&set=…&run=…`), so deep links survive sharing.
 *
 * The superuser gate lives in the route page and is UX-only — the data is
 * the public gnw-gold-evals repo, fetched straight from GitHub raw.
 */

import {
  ChartLineUpIcon,
  ExamIcon,
  ListChecksIcon,
  TargetIcon,
} from "@phosphor-icons/react";
import { useRouter, useSearchParams } from "@/src/shared/lib/router";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/src/shared/ui/coss/tabs";
import type { EvalSet } from "../model/types";
import { EVALS_DATA_BRANCH } from "../api/github";
import { CoverageTab } from "./CoverageTab";
import { OverviewTab } from "./OverviewTab";
import { RunsTab } from "./RunsTab";
import { TrendsTab } from "./TrendsTab";
import { InlineAlert } from "./primitives/InlineAlert";
import { isEvalSet, isEvalsTab, tabHref, type EvalsTab } from "./links";

export function EvalsScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams?.get("tab") ?? null;
  const activeTab: EvalsTab = isEvalsTab(tabParam) ? tabParam : "overview";
  const setParam = searchParams?.get("set") ?? null;
  const activeSet: EvalSet = isEvalSet(setParam) ? setParam : "gold";
  const runParam = searchParams?.get("run") ?? null;

  function navigate(
    tab: EvalsTab,
    params: Readonly<Record<string, string | undefined>> = {}
  ) {
    router.replace(tabHref(tab, params), { scroll: false });
  }

  function handleTabChange(value: string) {
    if (!isEvalsTab(value)) return;
    // Keep the set selection across tabs; drop the run deep link.
    navigate(value, { set: setParam ?? undefined });
  }

  return (
    <div className="max-w-[1560px] p-4 lg:p-6">
      <div className="mb-4">
        <InlineAlert
          status="info"
          title="Reads the public gnw-gold-evals ledger"
          message={`Data comes from committed artefacts on branch "${EVALS_DATA_BRANCH}" of github.com/wri/gnw-gold-evals, cached ~5 minutes by GitHub raw. New runs appear once they are pushed.`}
        />
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="mb-4">
          <TabsTab value="overview">
            <ExamIcon size={16} />
            Overview
          </TabsTab>
          <TabsTab value="trends">
            <ChartLineUpIcon size={16} />
            Trends
          </TabsTab>
          <TabsTab value="runs">
            <ListChecksIcon size={16} />
            Runs
          </TabsTab>
          <TabsTab value="coverage">
            <TargetIcon size={16} />
            Coverage
          </TabsTab>
        </TabsList>

        <TabsPanel value="overview">
          <OverviewTab
            set={activeSet}
            onSetChange={(nextSet) => navigate("overview", { set: nextSet })}
          />
        </TabsPanel>
        <TabsPanel value="trends">
          <TrendsTab
            set={activeSet}
            onSetChange={(set) => navigate("trends", { set })}
            onOpenRun={(runId) =>
              navigate("runs", { set: activeSet, run: runId })
            }
          />
        </TabsPanel>
        <TabsPanel value="runs">
          <RunsTab
            set={activeSet}
            onSetChange={(set) => navigate("runs", { set })}
            runId={runParam}
            onRunChange={(runId) =>
              navigate("runs", { set: activeSet, run: runId })
            }
          />
        </TabsPanel>
        <TabsPanel value="coverage">
          <CoverageTab
            set={activeSet}
            onSetChange={(set) => navigate("coverage", { set })}
          />
        </TabsPanel>
      </Tabs>
    </div>
  );
}

/**
 * Trace-analytics screen: Analytics, Trace Explorer and Conversation Browser
 * as URL-synced tabs on a single route (`/trace-analytics?tab=…`), so
 * deep links (?trace= / ?session= / ?user=) keep working when shared.
 *
 * The superuser gate lives in the route page; the Zeno API enforces the same
 * restriction server-side on every endpoint.
 */

import {
  ChartBarIcon,
  ChatsCircleIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { useRouter, useSearchParams } from "@/src/shared/lib/router";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/src/shared/ui/coss/tabs";
import { AnalyticsView } from "./AnalyticsView";
import { ConversationsView } from "./ConversationsView";
import { TracesView } from "./TracesView";
import { InlineAlert } from "./primitives/InlineAlert";
import { isTraceAnalyticsTab, tabHref, type TraceAnalyticsTab } from "./links";

export function TraceAnalyticsScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tabParam = searchParams?.get("tab") ?? null;
  const activeTab: TraceAnalyticsTab = isTraceAnalyticsTab(tabParam)
    ? tabParam
    : "analytics";

  function handleTabChange(value: string) {
    if (!isTraceAnalyticsTab(value)) return;
    // Drop stale deep-link params (session/trace/user) when switching by hand.
    router.replace(tabHref(value), { scroll: false });
  }

  return (
    <div className="max-w-[1560px] p-4 lg:p-6">
      <div className="mb-4">
        <InlineAlert
          status="warning"
          title="Trace API under active development"
          message="Underlying data and outcome classification are still changing. Treat analytics as directional, not final, until this notice is removed."
        />
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="mb-4">
          <TabsTab value="analytics">
            <ChartBarIcon size={16} />
            Analytics
          </TabsTab>
          <TabsTab value="traces">
            <MagnifyingGlassIcon size={16} />
            Trace Explorer
          </TabsTab>
          <TabsTab value="conversations">
            <ChatsCircleIcon size={16} />
            Conversations
          </TabsTab>
        </TabsList>

        <TabsPanel value="analytics">
          <AnalyticsView />
        </TabsPanel>
        <TabsPanel value="traces">
          <TracesView />
        </TabsPanel>
        <TabsPanel value="conversations">
          <ConversationsView />
        </TabsPanel>
      </Tabs>
    </div>
  );
}

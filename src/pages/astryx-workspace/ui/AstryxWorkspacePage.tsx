import { useState } from "react";
import { DownloadIcon, PanelLeftIcon } from "lucide-react";
import { Button } from "@/src/shared/coss/ui/button";
import { Toolbar, ToolbarGroup } from "@/src/shared/coss/ui/toolbar";
import { WORKSPACE_TITLE } from "../model/workspace-data";
import { AttributeTable } from "./AttributeTable";
import { ExportDialog } from "./ExportDialog";
import { InsightChat } from "./InsightChat";
import { LegendPanel } from "./LegendPanel";
import { WorkspaceMap } from "./WorkspaceMap";
import "@/src/shared/coss/coss.css";
import "./astryx-workspace.css";

export default function AstryxWorkspacePage() {
  const [legendOpen, setLegendOpen] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <div className="dark coss-root astryx-workspace">
      <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-2">
        <div className="flex min-w-0 items-baseline gap-3">
          <h1 className="font-heading font-semibold">Horizon</h1>
          <p className="truncate text-muted-foreground text-sm">
            {WORKSPACE_TITLE}
          </p>
        </div>
        <Toolbar aria-label="Workspace actions">
          <ToolbarGroup>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={legendOpen ? "Hide legend" : "Show legend"}
              onClick={() => setLegendOpen((open) => !open)}
            >
              <PanelLeftIcon />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setExportOpen(true)}
            >
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
          </ToolbarGroup>
        </Toolbar>
      </header>
      <div
        className={
          legendOpen
            ? "astryx-workspace-body"
            : "astryx-workspace-body is-legend-hidden"
        }
      >
        {legendOpen ? <LegendPanel /> : null}
        <WorkspaceMap />
        <InsightChat />
      </div>
      <section className="astryx-workspace-table" aria-label="Attribute table">
        <AttributeTable />
      </section>
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}

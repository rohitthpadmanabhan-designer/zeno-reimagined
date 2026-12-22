import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { Theme } from "@astryxdesign/core/theme";
import { Toolbar } from "@astryxdesign/core/Toolbar";
import { DownloadSimpleIcon, SidebarSimpleIcon } from "@phosphor-icons/react";
import { horizonTheme } from "@/src/shared/ui/horizon-astryx-theme";
import { WORKSPACE_TITLE } from "../model/workspace-data";
import { AttributeTable } from "./AttributeTable";
import { ExportDialog } from "./ExportDialog";
import { InsightChat } from "./InsightChat";
import { LegendPanel } from "./LegendPanel";
import { WorkspaceMap } from "./WorkspaceMap";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./astryx-workspace.css";

export default function AstryxWorkspacePage() {
  const [legendOpen, setLegendOpen] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <Theme theme={horizonTheme} mode="light">
      <div className="astryx-workspace">
        <Toolbar
          label="Map workspace"
          startContent={
            <div className="astryx-workspace-brand">
              <Heading level={1}>Horizon</Heading>
              <Text color="secondary">{WORKSPACE_TITLE}</Text>
            </div>
          }
          endContent={
            <div className="astryx-workspace-actions">
              <IconButton
                label={legendOpen ? "Hide legend" : "Show legend"}
                variant="ghost"
                icon={<SidebarSimpleIcon />}
                onClick={() => setLegendOpen((open) => !open)}
              />
              <Button
                label="Export"
                variant="secondary"
                icon={<DownloadSimpleIcon />}
                onClick={() => setExportOpen(true)}
              />
            </div>
          }
        />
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
        <section
          className="astryx-workspace-table"
          aria-label="Attribute table"
        >
          <AttributeTable />
        </section>
        <ExportDialog isOpen={exportOpen} onOpenChange={setExportOpen} />
      </div>
    </Theme>
  );
}

import {
  ChartLineIcon,
  DotsThreeVerticalIcon,
  FloppyDiskIcon,
  SparkleIcon,
  SquaresFourIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";

import { useAoiActions, type AoiActionsTarget } from "./useAoiActions";
import {
  AOI_LABEL_BG,
  AOI_LABEL_BG_HOVER,
  AOI_LABEL_HEIGHT,
  AOI_LABEL_RADIUS,
} from "./aoiLabelStyle";

const ITEM_ICON_COLOR = "var(--zeno-primary-500)";

/**
 * The actions menu on an area's map label — the map-side entry point of
 * PZB-1119, sibling to the in-chat nudges.
 */
export default function AoiActionsMenu({
  target,
}: {
  target: AoiActionsTarget;
}) {
  const actions = useAoiActions(target);
  if (!actions) return null;

  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Actions for ${actions.areaName}`}
            className="shrink-0 text-white hover:bg-(--aoi-label-hover)"
            style={
              {
                backgroundColor: AOI_LABEL_BG,
                "--aoi-label-hover": AOI_LABEL_BG_HOVER,
                width: AOI_LABEL_HEIGHT,
                minWidth: AOI_LABEL_HEIGHT,
                height: AOI_LABEL_HEIGHT,
                borderRadius: AOI_LABEL_RADIUS,
              } as React.CSSProperties
            }
            onClick={(e) => e.stopPropagation()}
          />
        }
      >
        <DotsThreeVerticalIcon size={16} weight="bold" />
      </MenuTrigger>
      <MenuPopup side="bottom" align="start" className="min-w-56">
        {actions.hasDataset && (
          <MenuGroup>
            <MenuGroupLabel className="text-[10px] text-muted-foreground">
              ANALYSIS
            </MenuGroupLabel>
            <MenuItem onClick={actions.generateInsights}>
              <SparkleIcon size={16} color={ITEM_ICON_COLOR} />
              Generate Insights
            </MenuItem>
            {actions.canViewAnalysis && (
              <MenuItem onClick={actions.viewAnalysis}>
                <ChartLineIcon size={16} color={ITEM_ICON_COLOR} />
                View Analysis
              </MenuItem>
            )}
          </MenuGroup>
        )}
        <MenuGroup>
          <MenuGroupLabel className="text-[10px] text-muted-foreground">
            MANAGE
          </MenuGroupLabel>
          {actions.canUseDashboard && (
            <MenuItem
              disabled={actions.isCreatingDashboard}
              onClick={actions.openOrCreateDashboard}
            >
              <SquaresFourIcon size={16} color={ITEM_ICON_COLOR} />
              {actions.dashboardLabel}
            </MenuItem>
          )}
          {actions.canSaveArea && (
            <MenuItem
              disabled={actions.isSavingArea}
              onClick={() => void actions.saveArea()}
            >
              <FloppyDiskIcon size={16} color={ITEM_ICON_COLOR} />
              Save Area
            </MenuItem>
          )}
          <MenuItem onClick={actions.removeFromMap}>
            <XIcon size={16} />
            Remove from map
          </MenuItem>
        </MenuGroup>
      </MenuPopup>
    </Menu>
  );
}

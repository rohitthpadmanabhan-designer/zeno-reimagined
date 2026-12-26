import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  CaretDownIcon,
  CaretRightIcon,
  EyeIcon,
  EyeSlashIcon,
  FolderSimpleIcon,
  GlobeIcon,
  LockSimpleIcon,
  MapPinIcon,
  PlusIcon,
  PolygonIcon,
  SidebarSimpleIcon,
  StackSimpleIcon,
  XIcon,
} from "@phosphor-icons/react";
import useInsightStore from "@/app/store/insightStore";
import useSidebarStore from "@/app/store/sidebarStore";
import useFeltStore, {
  FELT_INSET_PX,
  FELT_LEFT_PANEL_WIDTH_PX,
  FELT_PROJECT_TITLE,
  FELT_TOPBAR_HEIGHT_PX,
} from "./feltStore";
import { useFeltLayers, type FeltLayerRow } from "./useFeltLayers";
import { FeltInsightsView } from "./FeltInsightsView";
import "./felt-layers.css";

const TABS = [
  { id: "legend" as const, label: "Layer" },
  { id: "insights" as const, label: "Insights" },
];

/**
 * Floating left column: CodeBler-style layer tree (Astryx TreeList density).
 */
export function FeltLayersPanel() {
  const layersView = useFeltStore((s) => s.layersView);
  const setLayersView = useFeltStore((s) => s.setLayersView);
  const leftPanelOpen = useFeltStore((s) => s.leftPanelOpen);
  const setLeftPanelOpen = useFeltStore((s) => s.setLeftPanelOpen);
  const selectedLayerId = useFeltStore((s) => s.selectedLayerId);
  const selectLayer = useFeltStore((s) => s.selectLayer);
  const toggleDataCatalog = useSidebarStore((s) => s.toggleDataCatalog);
  const insightCount = useInsightStore((s) => s.insights.length);

  const { rows, areas, setVisible, removeArea } = useFeltLayers();
  const [areasOpen, setAreasOpen] = useState(true);
  const [layersOpen, setLayersOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (selectedLayerId && !rows.some((r) => r.id === selectedLayerId)) {
      selectLayer(null);
    }
  }, [rows, selectedLayerId, selectLayer]);

  const groups = useMemo(() => {
    const map = new Map<string, FeltLayerRow[]>();
    for (const row of rows) {
      const key = row.group || "Layers";
      const list = map.get(key);
      if (list) list.push(row);
      else map.set(key, [row]);
    }
    return [...map.entries()];
  }, [rows]);

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
  };

  const isGroupOpen = (key: string) => openGroups[key] !== false;
  if (!leftPanelOpen) {
    return (
      <aside
        className="ax-layers-col"
        style={{
          top: `${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`,
          left: `${FELT_INSET_PX}px`,
        }}
      >
        <button
          type="button"
          className="ax-layers-reopen"
          aria-label="Open layers panel"
          onClick={() => setLeftPanelOpen(true)}
        >
          <SidebarSimpleIcon size={16} />
        </button>
      </aside>
    );
  }

  return (
    <aside
      className="ax-layers-col"
      style={{
        top: `${FELT_TOPBAR_HEIGHT_PX + FELT_INSET_PX}px`,
        left: `${FELT_INSET_PX}px`,
        bottom: `${FELT_INSET_PX}px`,
        width: `${FELT_LEFT_PANEL_WIDTH_PX}px`,
      }}
    >
      <div className="ax-layers-card">
        <div className="ax-layers-head">
          <span className="ax-layers-project">{FELT_PROJECT_TITLE}</span>
          <button
            type="button"
            className="ax-layers-close"
            aria-label="Close layers panel"
            onClick={() => setLeftPanelOpen(false)}
          >
            <SidebarSimpleIcon size={16} />
          </button>
        </div>
        <div className="ax-layers-tabs-wrap">
          <div
            className="ax-layers-tabs"
            role="tablist"
            aria-label="Layers panel"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={layersView === tab.id}
                className={
                  layersView === tab.id
                    ? "ax-layers-tab is-active"
                    : "ax-layers-tab"
                }
                onClick={() => setLayersView(tab.id)}
              >
                {tab.label}
                {tab.id === "insights" && insightCount > 0 ? (
                  <span className="ax-tab-badge">{insightCount}</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="ax-layers-body">
          {layersView === "insights" ? (
            <FeltInsightsView />
          ) : (
            <div className="ax-tree-frame" role="tree">
              <TreeItem
                depth={0}
                expanded={areasOpen}
                icon={<PolygonIcon size={14} />}
                label="Areas"
                visible
                onSelect={() => setAreasOpen((v) => !v)}
              />
              {areasOpen
                ? areas.length === 0
                  ? <p className="ax-tree-empty">No areas yet</p>
                  : areas.map((area) => (
                      <TreeItem
                        key={area.id}
                        depth={1}
                        icon={<MapPinIcon size={14} />}
                        label={area.name}
                        trailing="remove"
                        onTrailing={() => removeArea(area)}
                      />
                    ))
                : null}

              <TreeItem
                depth={0}
                expanded={layersOpen}
                icon={<StackSimpleIcon size={14} />}
                label="Layer"
                visible
                onSelect={() => setLayersOpen((v) => !v)}
              />
              {layersOpen ? (
                <>
                  {rows.length === 0 ? (
                    <p className="ax-tree-empty">Add a dataset to see layers</p>
                  ) : groups.length > 1 ? (
                    groups.map(([name, items]) => (
                      <Fragment key={name}>
                        <TreeItem
                          depth={1}
                          expanded={isGroupOpen(name)}
                          icon={<FolderSimpleIcon size={14} />}
                          label={name}
                          visible
                          onSelect={() => toggleGroup(name)}
                        />
                        {isGroupOpen(name)
                          ? items.map((row) => (
                              <TreeItem
                                key={row.id}
                                depth={2}
                                icon={<StackSimpleIcon size={14} />}
                                label={row.title}
                                selected={row.id === selectedLayerId}
                                visible={row.visible}
                                onSelect={() => selectLayer(row.id)}
                                onTrailing={
                                  row.canToggle
                                    ? () => setVisible(row.id, !row.visible)
                                    : undefined
                                }
                              />
                            ))
                          : null}
                      </Fragment>
                    ))
                  ) : (
                    rows.map((row) => (
                      <TreeItem
                        key={row.id}
                        depth={1}
                        icon={<StackSimpleIcon size={14} />}
                        label={row.title}
                        selected={row.id === selectedLayerId}
                        visible={row.visible}
                        onSelect={() => selectLayer(row.id)}
                        onTrailing={
                          row.canToggle
                            ? () => setVisible(row.id, !row.visible)
                            : undefined
                        }
                      />
                    ))
                  )}
                  <TreeItem
                    depth={1}
                    icon={<GlobeIcon size={14} />}
                    label="Basemap"
                    trailing="lock"
                  />
                </>
              ) : null}
            </div>
          )}
        </div>

        <div className="ax-layers-footer">
          <button
            type="button"
            className="ax-add-btn"
            onClick={toggleDataCatalog}
          >
            <PlusIcon size={14} />
            Add Dataset
          </button>
        </div>
      </div>
    </aside>
  );
}

function TreeItem({
  depth,
  expanded,
  icon,
  label,
  selected = false,
  visible = true,
  trailing,
  onSelect,
  onTrailing,
}: {
  depth: number;
  expanded?: boolean;
  icon: ReactNode;
  label: string;
  selected?: boolean;
  visible?: boolean;
  trailing?: "remove" | "lock";
  onSelect?: () => void;
  onTrailing?: () => void;
}) {
  const expandable = expanded !== undefined;
  const className = [
    "ax-tree-row",
    selected ? "is-selected" : "",
    trailing === "lock" ? "is-locked" : "",
    !visible ? "is-hidden" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role="treeitem"
      aria-selected={selected}
      aria-expanded={expandable ? expanded : undefined}
      data-depth={depth}
      tabIndex={onSelect ? 0 : undefined}
      className={className}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
    >
      <span className="ax-tree-row-left">
        <span className="ax-tree-disclosure" aria-hidden>
          {expandable ? (
            expanded ? (
              <CaretDownIcon size={12} />
            ) : (
              <CaretRightIcon size={12} />
            )
          ) : null}
        </span>
        <span className="ax-tree-lead" aria-hidden>
          {icon}
        </span>
        <span className="ax-tree-title">{label}</span>
      </span>
      {trailing === "lock" ? (
        <span className="ax-tree-action is-lock" aria-label="Basemap is locked">
          <LockSimpleIcon size={13} />
        </span>
      ) : trailing === "remove" ? (
        <button
          type="button"
          className="ax-tree-action"
          aria-label={`Remove ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onTrailing?.();
          }}
        >
          <XIcon size={12} />
        </button>
      ) : (
        <button
          type="button"
          className={visible ? "ax-tree-action" : "ax-tree-action is-off"}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onTrailing?.();
          }}
        >
          {visible ? <EyeIcon size={13} /> : <EyeSlashIcon size={13} />}
        </button>
      )}
    </div>
  );
}

export default FeltLayersPanel;

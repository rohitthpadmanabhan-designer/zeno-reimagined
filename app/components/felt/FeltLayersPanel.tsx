import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CaretDownIcon,
  CaretRightIcon,
  EyeIcon,
  EyeSlashIcon,
  GlobeIcon,
  LockSimpleIcon,
  MapPinIcon,
  PlusIcon,
  PolygonIcon,
  SidebarSimpleIcon,
  StackIcon,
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
import {
  useFeltLayers,
  type FeltAreaRow,
  type FeltLayerRow,
} from "./useFeltLayers";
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
            <div className="ax-tree-frame">
              <TreeGroup
                icon={<PolygonIcon size={14} />}
                label="Areas"
                open={areasOpen}
                onToggle={() => setAreasOpen((v) => !v)}
              >
                {areas.length === 0 ? (
                  <p className="ax-tree-empty">No areas yet</p>
                ) : (
                  areas.map((area) => (
                    <AreaRow
                      key={area.id}
                      area={area}
                      onRemove={() => removeArea(area)}
                    />
                  ))
                )}
              </TreeGroup>

              <TreeGroup
                icon={<StackIcon size={14} />}
                label="Layer"
                open={layersOpen}
                onToggle={() => setLayersOpen((v) => !v)}
              >
                {rows.length === 0 ? (
                  <p className="ax-tree-empty">Add a dataset to see layers</p>
                ) : groups.length > 1 ? (
                  groups.map(([name, items]) => (
                    <div key={name}>
                      <button
                        type="button"
                        className="ax-tree-row ax-tree-folder"
                        data-depth="1"
                        aria-expanded={isGroupOpen(name)}
                        onClick={() => toggleGroup(name)}
                      >
                        <span className="ax-tree-row-left">
                          <span className="ax-tree-disclosure" aria-hidden>
                            {isGroupOpen(name) ? (
                              <CaretDownIcon size={10} weight="bold" />
                            ) : (
                              <CaretRightIcon size={10} weight="bold" />
                            )}
                          </span>
                          <span className="ax-tree-lead" aria-hidden>
                            <span
                              className="ax-tree-swatch"
                              style={{ backgroundColor: items[0]?.color }}
                            />
                          </span>
                          <span className="ax-tree-title">{name}</span>
                        </span>
                      </button>
                      {isGroupOpen(name) &&
                        items.map((row) => (
                          <LayerTreeRow
                            key={row.id}
                            row={row}
                            depth={2}
                            selected={row.id === selectedLayerId}
                            onSelect={() => selectLayer(row.id)}
                            onToggleVisible={() =>
                              setVisible(row.id, !row.visible)
                            }
                          />
                        ))}
                    </div>
                  ))
                ) : (
                  rows.map((row) => (
                    <LayerTreeRow
                      key={row.id}
                      row={row}
                      depth={1}
                      selected={row.id === selectedLayerId}
                      onSelect={() => selectLayer(row.id)}
                      onToggleVisible={() => setVisible(row.id, !row.visible)}
                    />
                  ))
                )}

                <div className="ax-tree-row is-locked" data-depth="1">
                  <div className="ax-tree-row-left">
                    <span className="ax-tree-disclosure" aria-hidden />
                    <span className="ax-tree-lead" aria-hidden>
                      <GlobeIcon size={14} weight="regular" />
                    </span>
                    <span className="ax-tree-title">Basemap</span>
                  </div>
                  <span className="ax-tree-action is-lock" aria-label="Basemap is locked">
                    <LockSimpleIcon size={13} weight="regular" />
                  </span>
                </div>
              </TreeGroup>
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

function TreeGroup({
  icon,
  label,
  open,
  onToggle,
  children,
}: {
  icon: ReactNode;
  label: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="ax-tree-section">
      <button
        type="button"
        className="ax-tree-section-trigger"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="ax-tree-section-left">
          <span className="ax-tree-disclosure" aria-hidden>
            {open ? (
              <CaretDownIcon size={10} weight="bold" />
            ) : (
              <CaretRightIcon size={10} weight="bold" />
            )}
          </span>
          <span className="ax-tree-section-icon" aria-hidden>
            {icon}
          </span>
          <span className="ax-tree-title">{label}</span>
        </span>
      </button>
      {open ? (
        <div className="ax-tree-branch" role="group">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function AreaRow({
  area,
  onRemove,
}: {
  area: FeltAreaRow;
  onRemove: () => void;
}) {
  return (
    <div className="ax-tree-row is-static" data-depth="1">
      <div className="ax-tree-row-left">
        <span className="ax-tree-disclosure" aria-hidden />
        <span className="ax-tree-lead" aria-hidden>
          <MapPinIcon size={14} />
        </span>
        <span className="ax-tree-title">{area.name}</span>
      </div>
      <button
        type="button"
        className="ax-tree-action"
        aria-label={`Remove ${area.name}`}
        onClick={onRemove}
      >
        <XIcon size={12} />
      </button>
    </div>
  );
}

function LayerTreeRow({
  row,
  depth,
  selected,
  onSelect,
  onToggleVisible,
}: {
  row: FeltLayerRow;
  depth: number;
  selected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      data-depth={depth}
      className={selected ? "ax-tree-row is-selected" : "ax-tree-row"}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <div className="ax-tree-row-left">
        <span className="ax-tree-disclosure" aria-hidden />
        <span className="ax-tree-lead" aria-hidden>
          <span
            className="ax-tree-swatch"
            style={{
              backgroundColor: row.color,
              opacity: row.visible ? 1 : 0.4,
            }}
          />
        </span>
        <span
          className={row.visible ? "ax-tree-title" : "ax-tree-title is-hidden"}
        >
          {row.title}
        </span>
      </div>

      {row.canToggle ? (
        <button
          type="button"
          className={row.visible ? "ax-tree-action" : "ax-tree-action is-off"}
          aria-label={row.visible ? `Hide ${row.title}` : `Show ${row.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisible();
          }}
        >
          {row.visible ? <EyeIcon size={14} /> : <EyeSlashIcon size={14} />}
        </button>
      ) : null}
    </div>
  );
}

export default FeltLayersPanel;

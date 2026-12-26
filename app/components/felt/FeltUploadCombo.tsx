import { useState, type ReactElement } from "react";
import { Menu, Portal } from "@chakra-ui/react";
import {
  ArrowSquareOutIcon,
  ArrowUpRightIcon,
  FileArrowUpIcon,
  LinkIcon,
  PlusCircleIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import {
  EsaMark,
  NasaMark,
  OvertureMark,
  TerrainMark,
} from "./integration-marks";

const INTEGRATIONS: {
  id: string;
  label: string;
  mark: () => ReactElement;
}[] = [
  { id: "nasa", label: "NASA", mark: NasaMark },
  { id: "overture", label: "Overture Maps", mark: OvertureMark },
  { id: "esa", label: "ESA", mark: EsaMark },
  { id: "terrain", label: "Terrain tiles", mark: TerrainMark },
];

/**
 * Felt-style upload combo on the canvas toolbar.
 * “Upload file” opens the custom-area dialog. Integrations open the catalog.
 */
export function FeltUploadCombo({
  active,
  onUploadFile,
  onBrowseSources,
}: {
  active: boolean;
  onUploadFile: () => void;
  onBrowseSources: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pressed = active || open;

  return (
    <Menu.Root
      open={open}
      onOpenChange={(e) => setOpen(e.open)}
      positioning={{ placement: "top", gutter: 8 }}
    >
      <Menu.Trigger asChild>
        <button
          type="button"
          className={pressed ? "ax-canvas-tool is-active" : "ax-canvas-tool"}
          aria-label="Upload area"
          aria-pressed={pressed}
          data-canvas-tool="upload"
        >
          <UploadSimpleIcon
            size={18}
            weight={pressed ? "fill" : "regular"}
            aria-hidden
          />
        </button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className="ax-upload-combo-positioner">
          <Menu.Content className="ax-upload-combo">
            <Menu.ItemGroup>
              <Menu.ItemGroupLabel className="ax-upload-combo-label">
                Upload directly
              </Menu.ItemGroupLabel>
              <Menu.Item
                value="file"
                className="ax-upload-combo-item"
                onSelect={onUploadFile}
              >
                <FileArrowUpIcon size={16} aria-hidden />
                <span>Upload file</span>
                <kbd className="ax-upload-combo-kbd">Ctrl+U</kbd>
              </Menu.Item>
              <Menu.Item value="url" className="ax-upload-combo-item">
                <LinkIcon size={16} aria-hidden />
                <span>From URL</span>
                <kbd className="ax-upload-combo-kbd">Ctrl+Shift+U</kbd>
              </Menu.Item>
              <Menu.Item value="qgis" className="ax-upload-combo-item">
                <ArrowSquareOutIcon size={16} aria-hidden />
                <span>From QGIS</span>
                <ArrowUpRightIcon
                  size={13}
                  className="ax-upload-combo-ext"
                  aria-hidden
                />
              </Menu.Item>
            </Menu.ItemGroup>

            <Menu.ItemGroup>
              <Menu.ItemGroupLabel className="ax-upload-combo-label">
                Integrations
              </Menu.ItemGroupLabel>
              {INTEGRATIONS.map(({ id, label, mark: BrandMark }) => (
                <Menu.Item
                  key={id}
                  value={id}
                  className="ax-upload-combo-item"
                  onSelect={onBrowseSources}
                >
                  <BrandMark />
                  <span>{label}</span>
                </Menu.Item>
              ))}
              <Menu.Item
                value="all-sources"
                className="ax-upload-combo-item"
                onSelect={onBrowseSources}
              >
                <PlusCircleIcon size={16} aria-hidden />
                <span>View all</span>
                <ArrowUpRightIcon
                  size={13}
                  className="ax-upload-combo-ext"
                  aria-hidden
                />
              </Menu.Item>
            </Menu.ItemGroup>

            <button
              type="button"
              className="ax-upload-combo-card"
              onClick={onUploadFile}
            >
              <div className="ax-upload-combo-thumbs" aria-hidden>
                <span className="ax-upload-combo-thumb is-map" />
                <span className="ax-upload-combo-thumb is-geojson" />
                <span className="ax-upload-combo-thumb is-latlng" />
                <span className="ax-upload-combo-thumb is-csv" />
              </div>
              <strong>Upload anything</strong>
              <em>Map, GeoJSON, lat/lng, or CSV</em>
              <small>.shp, .geojson, .csv, and more</small>
            </button>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

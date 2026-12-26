import { useRef, useState, type DragEvent, type ReactElement } from "react";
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
import { toaster } from "@/src/shared/ui/toaster";
import { Tooltip } from "@/src/shared/ui/tooltip";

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
 * File / drop / URL open the custom-area dialog. Integrations open the catalog.
 */
export function FeltUploadCombo({
  active,
  onUploadFile,
  onBrowseSources,
}: {
  active: boolean;
  onUploadFile: (file?: File) => void;
  onBrowseSources: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pressed = active || open;

  const close = () => {
    setOpen(false);
    setUrlMode(false);
    setUrl("");
    setDragging(false);
  };

  const pickFile = (file?: File) => {
    close();
    onUploadFile(file);
  };

  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) pickFile(file);
  };

  const loadFromUrl = async () => {
    const src = url.trim();
    if (!src) return;
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const name =
        src.split("/").filter(Boolean).pop()?.split("?")[0] || "upload.geojson";
      pickFile(
        new File([blob], name, { type: blob.type || "application/geo+json" })
      );
    } catch {
      toaster.create({
        title: "Couldn’t load that URL",
        description: "The file has to be publicly reachable from this browser.",
        type: "error",
      });
    }
  };

  return (
    <Menu.Root
      open={open}
      closeOnSelect={false}
      onOpenChange={(e) => {
        setOpen(e.open);
        if (!e.open) {
          setUrlMode(false);
          setUrl("");
        }
      }}
      positioning={{ placement: "top", gutter: 8 }}
    >
      <Tooltip
        content="Upload area"
        openDelay={400}
        positioning={{ placement: "top" }}
        showArrow
        disabled={open}
      >
        <span className="ax-canvas-tool-wrap">
          <Menu.Trigger asChild>
            <button
              type="button"
              className={
                pressed ? "ax-canvas-tool is-active" : "ax-canvas-tool"
              }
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
        </span>
      </Tooltip>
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
                onSelect={() => pickFile()}
              >
                <FileArrowUpIcon size={16} aria-hidden />
                <span>Upload file</span>
                <kbd className="ax-upload-combo-kbd">Ctrl+U</kbd>
              </Menu.Item>
              {urlMode ? (
                <div className="ax-upload-combo-url">
                  <input
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://…/area.geojson"
                    aria-label="File URL"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void loadFromUrl();
                    }}
                  />
                  <button
                    type="button"
                    className="ax-upload-combo-url-go"
                    onClick={() => void loadFromUrl()}
                    disabled={!url.trim()}
                  >
                    Load
                  </button>
                </div>
              ) : (
                <Menu.Item
                  value="url"
                  className="ax-upload-combo-item"
                  onSelect={() => setUrlMode(true)}
                >
                  <LinkIcon size={16} aria-hidden />
                  <span>From URL</span>
                  <kbd className="ax-upload-combo-kbd">Ctrl+Shift+U</kbd>
                </Menu.Item>
              )}
              <Menu.Item value="qgis" className="ax-upload-combo-item" disabled>
                <ArrowSquareOutIcon size={16} aria-hidden />
                <span>From QGIS</span>
                <span className="ax-upload-combo-ext">Soon</span>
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
                  onSelect={() => {
                    close();
                    onBrowseSources();
                  }}
                >
                  <BrandMark />
                  <span>{label}</span>
                </Menu.Item>
              ))}
              <Menu.Item
                value="all-sources"
                className="ax-upload-combo-item"
                onSelect={() => {
                  close();
                  onBrowseSources();
                }}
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
              className={
                dragging
                  ? "ax-upload-combo-card is-drop"
                  : "ax-upload-combo-card"
              }
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <div className="ax-upload-combo-thumbs" aria-hidden>
                <span className="ax-upload-combo-thumb is-map" />
                <span className="ax-upload-combo-thumb is-geojson" />
                <span className="ax-upload-combo-thumb is-latlng" />
                <span className="ax-upload-combo-thumb is-csv" />
              </div>
              <strong>{dragging ? "Drop to upload" : "Upload anything"}</strong>
              <em>Map, GeoJSON, lat/lng, or CSV</em>
              <small>.shp, .geojson, .csv, and more</small>
              <input
                ref={fileRef}
                type="file"
                hidden
                accept=".geojson,.json,.csv,.zip,.shp,.kml,.gpkg"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) pickFile(file);
                }}
              />
            </button>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}

import { useState } from "react";
import {
  CaretDownIcon,
  CaretRightIcon,
  DotsThreeVerticalIcon,
} from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/src/shared/ui/coss/menu";
import { Skeleton } from "@/src/shared/ui/coss/skeleton";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { AreaThumbnail } from "@/app/components/AreaThumbnail";
import type { AOISelection } from "@/src/entities/aoi";

import { useMessageText, useTranslation } from "@/src/shared/lib/i18n";
import type { AreaPickerRow } from "../model/area-picker-rows";
import {
  areaRowKey,
  flattenAreaTree,
  type AreaTreeNode,
} from "../model/area-tree";
import { areaTypeText, subtypeText } from "./areaLabels";

const ACTION_COLOR = "#0049AA";
const MUTED_TEXT = "#656E7B";
const FAINT_TEXT = "#9AA3B2";
const LEAF_DOT = "#C2C7D0";

const CARET_COL_PX = 24;
const THUMBNAIL_PX = 64;
const CELL_GAP_PX = 12;
/** Explicit start padding on the name cell so the header label can be aligned
 * with the name text independently of the table-size default padding. */
const NAME_CELL_PL_PX = 12;

const columnHeaderClass =
  "text-[12px] font-normal leading-[16px] tracking-normal text-[#656E7B] whitespace-nowrap";

const cellTextClass =
  "text-[14px] font-normal leading-[16px] tracking-normal text-[#656E7B]";

/** Per-level indent of the name cell, mirroring the design's 0 / 24 / 56px
 * stepping (deeper levels keep adding 28px). */
function indentForDepth(depth: number): number {
  if (depth <= 0) return 0;
  if (depth === 1) return 24;
  return 56 + (depth - 2) * 28;
}

function toAoiSelection(row: AreaPickerRow): AOISelection {
  const bbox =
    row.bbox?.length === 4
      ? (row.bbox as [number, number, number, number])
      : undefined;
  return {
    name: row.name,
    aois: [
      {
        name: row.name,
        src_id: row.src_id,
        source: row.source,
        subtype: row.subtype,
        ...(bbox ? { bbox } : {}),
      },
    ],
  };
}

/** Highlights the first occurrence of the search term inside the area name.
 * Fuzzy matches without a literal occurrence render unhighlighted. */
function HighlightedName({ name, term }: { name: string; term: string }) {
  const trimmed = term.trim();
  const index = trimmed
    ? name.toLowerCase().indexOf(trimmed.toLowerCase())
    : -1;
  if (index < 0) return <>{name}</>;
  const end = index + trimmed.length;
  return (
    <>
      {name.slice(0, index)}
      <mark className="inline bg-lime-400 px-[2px] rounded-[2px]">
        {name.slice(index, end)}
      </mark>
      {name.slice(end)}
    </>
  );
}

function ExpandToggle({
  node,
  collapsed,
  onToggle,
}: {
  node: AreaTreeNode;
  collapsed: boolean;
  onToggle: (key: string) => void;
}) {
  const { t } = useTranslation();
  if (node.children.length === 0) {
    return (
      <div
        className="flex justify-center shrink-0"
        style={{ width: `${CARET_COL_PX}px` }}
      >
        <div
          className="size-[6px] rounded-full"
          style={{ backgroundColor: LEAF_DOT }}
        />
      </div>
    );
  }
  return (
    <Button
      aria-label={t(collapsed ? "disclosure.expand" : "disclosure.collapse", {
        name: node.row.name,
      })}
      aria-expanded={!collapsed}
      variant="ghost"
      size="icon-xs"
      className="shrink-0 text-[#656E7B] hover:bg-[#E7EEFF]"
      style={{
        minWidth: `${CARET_COL_PX}px`,
        width: `${CARET_COL_PX}px`,
        height: `${CARET_COL_PX}px`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(areaRowKey(node.row));
      }}
    >
      {collapsed ? <CaretRightIcon size={16} /> : <CaretDownIcon size={16} />}
    </Button>
  );
}

const SKELETON_ROW_COUNT = 4;

/** Shimmer placeholder mirroring a row's layout (thumbnail + two text lines)
 * so the table doesn't jump when real results land. */
function SkeletonRow() {
  return (
    <TableRow data-testid="area-picker-skeleton-row">
      <TableCell
        className="py-[8px]"
        style={{ paddingLeft: `${NAME_CELL_PL_PX}px` }}
      >
        <div className="flex items-center" style={{ gap: `${CELL_GAP_PX}px` }}>
          <div className="shrink-0" style={{ width: `${CARET_COL_PX}px` }} />
          <Skeleton
            className="rounded-[4px] shrink-0"
            style={{ width: `${THUMBNAIL_PX}px`, height: `${THUMBNAIL_PX}px` }}
          />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-[14px] max-w-[180px] mb-[8px]" />
            <Skeleton className="h-[10px] max-w-[120px]" />
          </div>
        </div>
      </TableCell>
      <TableCell className="py-[8px]">
        <Skeleton className="h-[12px] max-w-[120px]" />
      </TableCell>
      <TableCell className="py-[8px]">
        <Skeleton className="h-[12px] max-w-[40px]" />
      </TableCell>
      <TableCell className="py-[8px]">
        <Skeleton className="h-[12px] max-w-[100px] ml-auto" />
      </TableCell>
    </TableRow>
  );
}

export interface AreaPickerTableProps {
  nodes: AreaTreeNode[];
  /** Replaces the rows with shimmer placeholders while data loads — both the
   * initial fetch and in-flight server-side searches over stale rows. */
  isLoading?: boolean;
  /** The (debounced) term that produced `nodes` — used for match highlight. */
  searchTerm: string;
  creatingRowKey: string | null;
  renamingId: string | null;
  renameValue: string;
  isDeleting: boolean;
  onSelect: (row: AreaPickerRow) => void;
  onRenameStart: (row: AreaPickerRow) => void;
  onRenameChange: (value: string) => void;
  onRenameSubmit: (areaId: string) => void;
  onRenameCancel: () => void;
  onDelete: (row: AreaPickerRow) => void;
}

interface RowProps extends Omit<AreaPickerTableProps, "nodes" | "isLoading"> {
  node: AreaTreeNode;
  collapsed: boolean;
  onToggle: (key: string) => void;
}

function AreaNameCell(props: RowProps) {
  const { t } = useTranslation();
  const text = useMessageText();
  const { node, searchTerm } = props;
  const { row } = node;
  const isCustom = row.source === "custom";
  const isRenamingThisRow = isCustom && props.renamingId === row.src_id;
  const crumb =
    node.ancestorNames.length > 0
      ? [...node.ancestorNames, row.name].join(" › ")
      : null;

  return (
    <TableCell
      className="overflow-hidden py-[8px]"
      style={{ paddingLeft: `${NAME_CELL_PL_PX}px` }}
    >
      <div
        className="flex items-center"
        style={{
          gap: `${CELL_GAP_PX}px`,
          paddingLeft: `${indentForDepth(node.depth)}px`,
        }}
      >
        <ExpandToggle
          node={node}
          collapsed={props.collapsed}
          onToggle={props.onToggle}
        />
        <div
          className="rounded-[4px] overflow-hidden shrink-0 border border-border"
          style={{ width: `${THUMBNAIL_PX}px`, height: `${THUMBNAIL_PX}px` }}
        >
          <AreaThumbnail
            aoiSelection={toAoiSelection(row)}
            alt={t("dashboards.picker.thumbnail", { name: row.name })}
            size={THUMBNAIL_PX}
          />
        </div>
        {isRenamingThisRow ? (
          <Input
            size="sm"
            value={props.renameValue}
            onChange={(e) => props.onRenameChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Enter") props.onRenameSubmit(row.src_id);
              if (e.key === "Escape") props.onRenameCancel();
            }}
            autoFocus
          />
        ) : (
          <div className="min-w-0">
            <p
              className={`whitespace-nowrap overflow-hidden text-ellipsis ${
                node.depth === 0
                  ? "font-semibold text-[15px]"
                  : "font-medium text-[14px]"
              }`}
            >
              <HighlightedName name={row.name} term={searchTerm} />
            </p>
            {crumb ? (
              <p
                className="font-mono text-[12px] mt-[2px] whitespace-nowrap overflow-hidden text-ellipsis"
                style={{ color: FAINT_TEXT }}
              >
                {crumb}
              </p>
            ) : (
              !isCustom &&
              row.subtype && (
                <p
                  className="font-mono text-[12px] mt-[2px] whitespace-nowrap overflow-hidden text-ellipsis"
                  style={{ color: MUTED_TEXT }}
                >
                  {text(subtypeText(row.subtype))}
                </p>
              )
            )}
          </div>
        )}
      </div>
    </TableCell>
  );
}

function AreaActionsCell(props: RowProps) {
  const { t } = useTranslation();
  const { row } = props.node;
  const isCustom = row.source === "custom";
  const isCreatingThisRow = props.creatingRowKey === areaRowKey(row);

  return (
    <TableCell className="py-[8px]">
      <div className="flex items-center gap-2 justify-end">
        {isCreatingThisRow ? (
          <Spinner className="size-4" />
        ) : (
          <div
            data-row-action
            className="flex items-center gap-[4px] opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100 transition-opacity"
          >
            <span
              className="text-[14px] font-medium leading-[150%] whitespace-nowrap"
              style={{ color: ACTION_COLOR }}
            >
              {t("dashboards.picker.newDashboard")}
            </span>
            <CaretRightIcon size={14} color={ACTION_COLOR} />
          </div>
        )}
        {isCustom && (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  aria-label={t("dashboards.picker.areaActions")}
                  variant="ghost"
                  size="icon-xs"
                  disabled={props.isDeleting}
                  onClick={(e) => e.stopPropagation()}
                />
              }
            >
              <DotsThreeVerticalIcon />
            </MenuTrigger>
            <MenuPopup>
              <MenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  props.onRenameStart(row);
                }}
              >
                {t("dashboards.action.rename")}
              </MenuItem>
              <MenuItem
                variant="destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  props.onDelete(row);
                }}
              >
                {t("dashboards.action.delete")}
              </MenuItem>
            </MenuPopup>
          </Menu>
        )}
      </div>
    </TableCell>
  );
}

function AreaPickerRowView(props: RowProps) {
  const { t } = useTranslation();
  const text = useMessageText();
  const { node, creatingRowKey, renamingId } = props;
  const { row } = node;
  const key = areaRowKey(row);
  const isRenamingThisRow =
    row.source === "custom" && renamingId === row.src_id;
  const isCreatingThisRow = creatingRowKey === key;

  return (
    <TableRow
      tabIndex={creatingRowKey || isRenamingThisRow ? -1 : 0}
      aria-label={
        isRenamingThisRow
          ? undefined
          : t("dashboards.picker.createFor", { name: row.name })
      }
      className={`group hover:bg-[#F7F9FF] focus-visible:bg-[#F7F9FF] focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2 ${
        creatingRowKey ? "cursor-default" : "cursor-pointer"
      } ${creatingRowKey && !isCreatingThisRow ? "opacity-50" : "opacity-100"}`}
      onClick={() => {
        if (!isRenamingThisRow) props.onSelect(row);
      }}
      onKeyDown={(e) => {
        // Only react to keys on the row itself — Enter on the expand toggle
        // or the actions menu must not create a dashboard.
        if (e.target !== e.currentTarget) return;
        if (isRenamingThisRow || creatingRowKey) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          props.onSelect(row);
        }
      }}
    >
      <AreaNameCell {...props} />
      <TableCell className="py-[8px]">
        <p className={cellTextClass}>{text(areaTypeText(row))}</p>
      </TableCell>
      <TableCell className="py-[8px]">
        <p className={cellTextClass}>{row.previousAnalyses}</p>
      </TableCell>
      <AreaActionsCell {...props} />
    </TableRow>
  );
}

/**
 * The nested new-dashboard area table (per the "Area Search Table" design):
 * expandable admin-area hierarchy with map thumbnails, match highlight and
 * breadcrumb context lines. Expansion state lives here; everything else is
 * controlled by the parent screen.
 */
export function AreaPickerTable({
  nodes,
  isLoading = false,
  ...rowProps
}: AreaPickerTableProps) {
  const { t } = useTranslation();
  const [collapsedKeys, setCollapsedKeys] = useState<ReadonlySet<string>>(
    new Set()
  );

  const handleToggle = (key: string) => {
    setCollapsedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const visibleNodes = flattenAreaTree(nodes, collapsedKeys);
  // Header label aligns with the name text, past the caret + thumbnail columns.
  const nameHeaderIndent =
    NAME_CELL_PL_PX + CARET_COL_PX + THUMBNAIL_PX + 2 * CELL_GAP_PX;

  return (
    <Table className="table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead
            className={columnHeaderClass}
            style={{ paddingLeft: `${nameHeaderIndent}px` }}
          >
            {t("dashboards.picker.column.name")}
          </TableHead>
          <TableHead className={`${columnHeaderClass} w-[180px]`}>
            {t("dashboards.picker.column.type")}
          </TableHead>
          <TableHead className={`${columnHeaderClass} w-[140px]`}>
            {t("dashboards.picker.column.analyses")}
          </TableHead>
          <TableHead className={`${columnHeaderClass} w-[200px] text-right`}>
            {t("dashboards.picker.column.actions")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading
          ? Array.from({ length: SKELETON_ROW_COUNT }, (_, i) => (
              <SkeletonRow key={i} />
            ))
          : visibleNodes.map((node) => (
              <AreaPickerRowView
                key={areaRowKey(node.row)}
                node={node}
                collapsed={collapsedKeys.has(areaRowKey(node.row))}
                onToggle={handleToggle}
                {...rowProps}
              />
            ))}
      </TableBody>
    </Table>
  );
}

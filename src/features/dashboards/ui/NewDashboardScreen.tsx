import { useMemo, useState } from "react";
import { useRouter } from "@/src/shared/lib/router";
import { useDebounced } from "@/src/shared/lib/use-debounced";
import { useTranslation } from "@/src/shared/lib/i18n";
import { MagnifyingGlassIcon, UploadSimpleIcon } from "@phosphor-icons/react";

import { Button } from "@/src/shared/ui/coss/button";
import { Input } from "@/src/shared/ui/coss/input";
import { Spinner } from "@/src/shared/ui/coss/spinner";

import {
  useCustomAreasDelete,
  useCustomAreasUpdate,
} from "@/app/hooks/useCustomAreasMutations";
import { toaster } from "@/src/shared/ui/toaster";
import {
  AOI_SEARCH_DEBOUNCE_MS,
  AOI_SEARCH_MIN_CHARS,
} from "@/src/entities/aoi";
import {
  AreaUploadDialog,
  type UploadedAreas,
} from "@/src/features/area-upload";

import { useAreaPickerRows } from "../hooks/useAreaPickerRows";
import { useCreateDashboard } from "../hooks/useCreateDashboard";
import {
  AREA_PICKER_SECTIONS,
  type AreaPickerSectionId,
} from "../model/dashboard-area";
import { customAreaToRow, type AreaPickerRow } from "../model/area-picker-rows";
import { areaRowKey, buildAreaPickerTree } from "../model/area-tree";
import { AreaPickerTable } from "./AreaPickerTable";
import { CATEGORY_KEYS } from "./areaLabels";

const CATEGORY_PILLS: (AreaPickerSectionId | "all")[] = [
  "all",
  ...AREA_PICKER_SECTIONS,
];

function rowToDashboardAoi(row: AreaPickerRow) {
  return {
    source: row.source,
    src_id: row.src_id,
    subtype: row.subtype,
    name: row.name,
  };
}

export function NewDashboardScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<
    AreaPickerSectionId | "all"
  >("all");
  const [search, setSearch] = useState("");
  // Debounced so each keystroke doesn't fire a server-side AOI search.
  const debouncedSearch = useDebounced(search, AOI_SEARCH_DEBOUNCE_MS);
  const [creatingRowKey, setCreatingRowKey] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);

  // Search kicks in as the user types (no Enter needed) once the term reaches
  // AOI_SEARCH_MIN_CHARS (below it the fuzzy search is too low-signal);
  // shorter terms fall back to the unfiltered browse list.
  const effectiveSearch =
    debouncedSearch.trim().length >= AOI_SEARCH_MIN_CHARS
      ? debouncedSearch
      : "";

  const {
    rows,
    isLoading,
    isSearching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useAreaPickerRows(activeCategory, effectiveSearch);
  const { createDashboardAsync } = useCreateDashboard();
  const { renameAreaAsync, isRenaming } = useCustomAreasUpdate();
  const { deleteAreaAsync, isDeleting } = useCustomAreasDelete();

  // Admin areas nest under matched ancestors (Panama › Panamá › Panama City);
  // other sources stay flat.
  const tree = useMemo(() => buildAreaPickerTree(rows), [rows]);
  const hasNestedAreas = tree.some((node) => node.children.length > 0);
  const trimmedSearch = effectiveSearch.trim();
  const typedSearch = search.trim();
  const showMinSearchHint =
    typedSearch.length > 0 && typedSearch.length < AOI_SEARCH_MIN_CHARS;
  // One flag for both load flavours: the initial fetch and an in-flight
  // search whose stale keepPreviousData rows shouldn't be shown as results.
  const showSkeletons = isLoading || isSearching;

  const handleRowSelect = async (row: AreaPickerRow) => {
    if (creatingRowKey) return;
    setCreatingRowKey(areaRowKey(row));
    try {
      const dashboard = await createDashboardAsync({
        aois: [rowToDashboardAoi(row)],
      });
      toaster.create({
        title: t("dashboards.create.success.title"),
        description: t("dashboards.create.success.description", {
          name: dashboard.name,
        }),
        type: "success",
        duration: 3000,
      });
      router.push(`/dashboards/${dashboard.id}`);
    } catch (err) {
      toaster.create({
        title: t("dashboards.create.failed"),
        description: (err as Error).message,
        type: "error",
        duration: 5000,
      });
    } finally {
      setCreatingRowKey(null);
    }
  };

  // One uploaded area is picked for the user, exactly as if its row had been
  // clicked. Several are left in the picker (the upload dialog has already
  // refreshed the custom-areas list) for the user to choose from.
  const handleAreasUploaded = (areas: UploadedAreas) => {
    if (areas.length === 1) {
      void handleRowSelect(customAreaToRow(areas[0], new Map()));
      return;
    }
    toaster.create({
      title: t("dashboards.picker.uploaded.title", { count: areas.length }),
      description: t("dashboards.picker.uploaded.description"),
      type: "success",
      duration: 5000,
    });
  };

  const handleRename = async (areaId: string) => {
    const trimmed = renameValue.trim();
    if (!trimmed) return;
    try {
      await renameAreaAsync({ areaId, name: trimmed });
      setRenamingId(null);
      toaster.create({
        title: t("dashboards.picker.renamed"),
        type: "success",
        duration: 2500,
      });
    } catch (err) {
      toaster.create({
        title: t("dashboards.picker.renameFailed"),
        description: (err as Error).message,
        type: "error",
        duration: 4000,
      });
    }
  };

  const handleDelete = async (row: AreaPickerRow) => {
    if (
      !window.confirm(t("dashboards.picker.deleteConfirm", { name: row.name }))
    )
      return;
    try {
      await deleteAreaAsync(row.src_id);
      toaster.create({
        title: t("dashboards.picker.deleted"),
        type: "success",
        duration: 2500,
      });
    } catch (err) {
      toaster.create({
        title: t("dashboards.picker.deleteFailed"),
        description: (err as Error).message,
        type: "error",
        duration: 4000,
      });
    }
  };

  return (
    <>
      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Input
            className="h-[40px] pl-[16px] pr-[40px] rounded-[4px] border-[#C2C7D0] bg-white shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)] text-[16px] font-normal leading-[150%] placeholder:text-[#9AA3B2]"
            placeholder={t("dashboards.picker.search")}
            aria-label={t("dashboards.picker.search.label")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <MagnifyingGlassIcon
            size={16}
            color="#9AA3B2"
            style={{
              position: "absolute",
              right: 16,
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
          />
        </div>
        <Button
          variant="outline"
          className="h-[40px] gap-[8px] text-[#0049AA] text-[14px] font-medium leading-[24px]"
          onClick={() => setUploadOpen(true)}
        >
          <UploadSimpleIcon size={16} weight="bold" color="#0049AA" />
          {t("dashboards.picker.upload")}
        </Button>
      </div>
      <AreaUploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onUploaded={handleAreasUploaded}
      />
      {showMinSearchHint && (
        <p className="text-xs text-muted-foreground -mt-2 mb-4">
          {t("dashboards.picker.minChars", { count: AOI_SEARCH_MIN_CHARS })}
        </p>
      )}
      <div className="flex gap-2 mb-6 flex-wrap">
        {CATEGORY_PILLS.map((pill) => {
          const isActive = activeCategory === pill;
          return (
            <Button
              key={pill}
              variant={isActive ? "default" : "outline"}
              size="xs"
              onClick={() => setActiveCategory(pill)}
              className={`h-[24px] min-h-[24px] px-[8px] py-[4px] gap-[4px] rounded-full text-[12px] font-medium leading-[16px] ${
                isActive
                  ? "bg-[#0049AA] text-white border-[#0049AA] hover:bg-[#0049AA]/90"
                  : ""
              }`}
            >
              {t(CATEGORY_KEYS[pill])}
            </Button>
          );
        })}
      </div>

      <div className="border border-[#E1E2E6] rounded-[4px] overflow-hidden">
        <AreaPickerTable
          nodes={tree}
          isLoading={showSkeletons}
          searchTerm={effectiveSearch}
          creatingRowKey={creatingRowKey}
          renamingId={renamingId}
          renameValue={renameValue}
          isDeleting={isDeleting}
          onSelect={(row) => void handleRowSelect(row)}
          onRenameStart={(row) => {
            setRenamingId(row.src_id);
            setRenameValue(row.name);
          }}
          onRenameChange={setRenameValue}
          onRenameSubmit={(areaId) => void handleRename(areaId)}
          onRenameCancel={() => setRenamingId(null)}
          onDelete={(row) => void handleDelete(row)}
        />

        {!showSkeletons && rows.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-muted-foreground">
              {trimmedSearch
                ? t("dashboards.picker.noMatch")
                : t("dashboards.picker.noAreas")}
            </p>
          </div>
        )}

        {!showSkeletons && hasNextPage && (
          <div className="flex justify-center py-4">
            <Button
              size="sm"
              variant="outline"
              disabled={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              {isFetchingNextPage && <Spinner className="size-3.5" />}
              {t("dashboards.picker.loadMore")}
            </Button>
          </div>
        )}
      </div>

      {trimmedSearch && !showSkeletons && rows.length > 0 && (
        <p className="mt-[10px] font-mono text-[11px] tracking-[0.4px] text-[#9AA3B2] uppercase">
          {t(
            hasNextPage
              ? "dashboards.picker.results.more"
              : "dashboards.picker.results",
            { count: rows.length, search: trimmedSearch }
          )}
          {hasNestedAreas ? ` · ${t("dashboards.picker.results.nested")}` : ""}
        </p>
      )}

      {isRenaming && (
        <p className="text-xs text-muted-foreground mt-2">
          {t("dashboards.picker.savingName")}
        </p>
      )}
    </>
  );
}

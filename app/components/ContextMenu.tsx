import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Card, CardPanel, CardTitle } from "@/src/shared/ui/coss/card";
import { Dialog, DialogPopup } from "@/src/shared/ui/coss/dialog";
import { FieldLabel } from "@/src/shared/ui/coss/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/src/shared/ui/coss/input-group";
import { cn } from "@/src/shared/lib/cn";
import {
  ChatContextType,
  ChatContextOptions,
  useChatContextLabels,
} from "@/src/shared/ui/ContextButton";
import { DatePicker, DatePickerProps } from "@/src/shared/ui/DatePicker";
import useChatStore from "../store/chatStore";
import { DatasetRow } from "./DatasetRow";
import {
  ORDERED_DATASET_CARDS,
  DatasetCardConfig,
} from "../constants/datasets";
import { filterDatasetsByFeatureFlag } from "@/app/utils/filterDatasetsByFeatureFlag";
import { useEnabledFlags } from "@/src/shared/lib/feature-flags";
import { toaster } from "@/src/shared/ui/toaster";
import useMapStore from "../store/mapStore";
import { datasetCardLayers } from "../utils/datasetCardLayerContext";
import { addUserAoiToMap, findUserAoiLayer } from "../utils/userAoiMap";
import { UserAoisBoundary } from "./UserAoisBoundary";
import { useUserAoisSuspense } from "@/src/entities/user-aoi";

const CONTEXT_NAV = (Object.keys(ChatContextOptions) as ChatContextType[])
  .filter((type) => type !== "date")
  .map((type) => ({
    type,
    icon: ChatContextOptions[type].icon,
  }));

const LAYER_CARDS = ORDERED_DATASET_CARDS;

function ContextNav({
  selected,
  onSelect,
  hiddenTypes = [],
}: {
  selected: string;
  onSelect: (type: ChatContextType) => void;
  hiddenTypes?: ChatContextType[];
}) {
  const labels = useChatContextLabels();
  const navItems = CONTEXT_NAV.filter((nav) => !hiddenTypes.includes(nav.type));

  if (navItems.length === 0) return null;

  return (
    <div className="flex w-full shrink-0 flex-row gap-2 bg-background p-3 py-4 md:w-40 md:flex-col md:border-r md:border-border">
      {navItems.map((nav) => (
        <Button
          key={nav.type}
          size="xs"
          variant={selected === nav.type ? "secondary" : "ghost"}
          className={cn(
            "justify-start",
            selected !== nav.type && "text-muted-foreground"
          )}
          onClick={() => onSelect(nav.type)}
        >
          {nav.icon}
          {labels[nav.type]}
        </Button>
      ))}
    </div>
  );
}

function LayerCardList({
  cards,
}: {
  cards: (DatasetCardConfig & { img?: string })[];
}) {
  const { layers, addLayer, removeDatasetLayers } = useMapStore();
  // Same gate as the Data Catalog — a flagged dataset is browsable in neither
  // surface until its flag is on. The menu is a dialog, so this only renders
  // after the user opens it (no SSR/hydration branch).
  const enabledFlags = useEnabledFlags();
  const visibleCards = filterDatasetsByFeatureFlag(cards, enabledFlags);

  function handleToggle(card: DatasetCardConfig, checked: boolean) {
    // Single-dataset selection: clear any existing dataset layers, then add the
    // clicked one when switching it on. The visible layer IS the scope (no
    // separate context item).
    removeDatasetLayers();
    if (checked) {
      datasetCardLayers(card).forEach(addLayer);
    }
  }

  return (
    <div className="flex min-h-0 flex-col gap-1.5 overflow-y-auto">
      {visibleCards.map((card) => (
        <DatasetRow
          key={card.dataset_name}
          dataset={card}
          img={card.img}
          viewOnly={card.viewOnly}
          interaction={{
            mode: "toggle",
            checked: layers.some((l) => l.datasetId === card.dataset_id),
            onChange: (checked) => handleToggle(card, checked),
          }}
        />
      ))}
    </div>
  );
}

function ContextMenu({
  contextType,
  open,
  onOpenChange,
}: {
  contextType: ChatContextType;
  open: boolean;
  onOpenChange: (e: { open: boolean }) => void;
}) {
  const [selectedContextType, setSelectedContextType] = useState(contextType);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => onOpenChange({ open: nextOpen })}
    >
      <DialogPopup
        showCloseButton={false}
        className="mx-2 flex max-h-[75vh] min-h-[30rem] max-w-2xl flex-col overflow-hidden p-0 md:mx-auto md:size-[38rem] md:flex-row"
      >
        <div className="flex h-full min-h-0 flex-1 flex-col md:flex-row">
          {/* Modal Navigation */}
          <ContextNav
            selected={selectedContextType}
            onSelect={setSelectedContextType}
            hiddenTypes={contextType === "area" ? ["layer"] : []}
          />
          {/* Modal Body */}
          {selectedContextType === "layer" && <LayerMenu />}
          {selectedContextType === "area" && (
            <UserAoisBoundary
              loading={
                <div className="flex w-full items-center justify-center">
                  <span className="text-sm text-muted-foreground">
                    Loading areas…
                  </span>
                </div>
              }
            >
              <AreaMenu />
            </UserAoisBoundary>
          )}
          {selectedContextType === "date" && <DateMenu />}
        </div>
      </DialogPopup>
    </Dialog>
  );
}

export default ContextMenu;

export function LayerMenu() {
  const cards = LAYER_CARDS;

  return (
    <div className="flex w-full min-w-0 flex-col bg-muted/40 pt-3">
      <div className="flex min-h-0 flex-1 flex-col border-t border-border px-4 pt-3">
        <LayerCardList cards={cards} />
      </div>
    </div>
  );
}

function AreaCardList({
  cards,
  onCardClick,
}: {
  cards: { id: string; name: string; selected?: boolean }[];
  onCardClick?: (card: { id: string; name: string }) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {cards.map((card) => (
        <Card
          key={card.id}
          className={cn(
            "max-w-xl flex-row overflow-hidden py-0",
            card.selected && "border-2 border-primary",
            onCardClick && "cursor-pointer hover:bg-accent/50"
          )}
          onClick={
            onCardClick
              ? () => onCardClick({ id: card.id, name: card.name })
              : undefined
          }
        >
          <CardPanel className="p-3">
            <CardTitle className="m-0 flex items-center gap-1 text-sm">
              {card.name}
            </CardTitle>
          </CardPanel>
        </Card>
      ))}
    </div>
  );
}

function AreaMenu() {
  const { data: userAois } = useUserAoisSuspense();
  const layers = useMapStore((s) => s.layers);
  const [query, setQuery] = useState("");

  const cards = useMemo(() => {
    const q = query.toLowerCase();
    return userAois
      .filter((userAoi) => !q || userAoi.name.toLowerCase().includes(q))
      .map((userAoi) => ({
        id: userAoi.id,
        name: userAoi.name,
        selected: !!findUserAoiLayer(layers, userAoi),
      }));
  }, [userAois, query, layers]);

  const handleSelectArea = async (card: { id: string; name: string }) => {
    const userAoi = userAois.find((e) => e.id === card.id);
    if (!userAoi) return;
    try {
      await addUserAoiToMap(userAoi);
    } catch (error) {
      console.error(`Failed to add "${userAoi.name}" to the map:`, error);
      toaster.create({
        type: "error",
        title: "Couldn't add this area",
        description: `"${userAoi.name}" couldn't be loaded. Please try again.`,
      });
    }
  };

  return (
    <div className="flex w-full flex-col gap-2 bg-muted/40 py-3">
      <div className="flex gap-2 px-4">
        <InputGroup className="bg-background">
          <InputGroupInput
            size="sm"
            type="text"
            placeholder="Find area by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <InputGroupAddon align="inline-end">
            <MagnifyingGlassIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="flex h-full flex-col overflow-auto border-t border-border px-4 pt-3">
        {cards.length === 0 ? (
          <div className="text-sm text-muted-foreground">No areas found</div>
        ) : (
          <AreaCardList
            cards={cards}
            onCardClick={(card) => void handleSelectArea(card)}
          />
        )}
      </div>
    </div>
  );
}

function DateMenu() {
  const [view, setView] = useState<DatePickerProps["view"]>("day");
  const handleViewChange = (newView: DatePickerProps["view"]) => {
    setView(newView);
  };

  const dateRange = useChatStore((s) => s.dateRange);
  const setDateRange = useChatStore((s) => s.setDateRange);

  // Start with the current chatStore date range if set, otherwise empty.
  const [dateValue, setDateValue] = useState<Date[]>(
    dateRange ? [dateRange.start, dateRange.end] : []
  );

  useEffect(() => {
    if (dateValue.length === 2) {
      setDateRange({ start: dateValue[0], end: dateValue[1] });
    }
  }, [dateValue, setDateRange]);

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-8 rounded-tr-md bg-muted/40 px-4 py-3 md:flex-row">
      <div className="flex w-auto flex-col gap-1">
        <FieldLabel className="text-xs font-normal">Date Resolution</FieldLabel>
        <div className="inline-flex -space-x-px">
          <Button
            size="xs"
            variant={view === "year" ? "default" : "outline"}
            className="rounded-r-none"
            onClick={() => handleViewChange("year")}
          >
            Year
          </Button>
          <Button
            size="xs"
            variant={view === "month" ? "default" : "outline"}
            className="rounded-none"
            onClick={() => handleViewChange("month")}
          >
            Month
          </Button>
          <Button
            size="xs"
            variant={view === "day" ? "default" : "outline"}
            className="rounded-l-none"
            onClick={() => handleViewChange("day")}
          >
            Day
          </Button>
        </div>
      </div>
      <DatePicker onChange={setDateValue} dateRange={dateValue} view={view} />
    </div>
  );
}

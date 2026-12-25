import { CheckIcon, MapTrifoldIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { cn } from "@/src/shared/lib/cn";

export type BasemapTheme = "light" | "dark";

export interface BasemapOption {
  id: string;
  name: string;
  tileUrl: string;
  thumbnailUrl: string;
  theme: BasemapTheme;
}

export const basemapOptions: BasemapOption[] = [
  {
    id: "light",
    name: "Light",
    theme: "light",
    tileUrl: "devseed/cmazl5ws500bz01scaa27dqi4",
    thumbnailUrl:
      "https://api.mapbox.com/styles/v1/devseed/cmazl5ws500bz01scaa27dqi4/static/0,0,0,0,0/200x200@2x?access_token=" +
      import.meta.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN +
      "&attribution=false&logo=false",
  },
  {
    id: "satellite",
    name: "Satellite",
    theme: "dark",
    tileUrl: "mapbox/satellite-v9",
    thumbnailUrl:
      "https://api.mapbox.com/styles/v1/mapbox/satellite-v9/static/0,0,0,0,0/200x200@2x?access_token=" +
      import.meta.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN +
      "&attribution=false&logo=false",
  },
  {
    id: "dark",
    name: "Dark",
    theme: "dark",
    tileUrl: "devseed/cm7nk8rlu01bm01qvb6pues5y",
    thumbnailUrl:
      "https://api.mapbox.com/styles/v1/devseed/cm7nk8rlu01bm01qvb6pues5y/static/0,0,0,0,0/200x200@2x?access_token=" +
      import.meta.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN +
      "&attribution=false&logo=false",
  },
];

interface BasemapSelectorProps {
  display?: Record<string, string> | string;
  currentBasemap: string;
  onBasemapChange: (tileUrl: string) => void;
  leftMd?: string | number;
  bottomMd?: string | number;
  inline?: boolean;
}

export function BasemapSelector({
  display,
  currentBasemap,
  onBasemapChange,
  leftMd = "calc(0.5rem - 2px)",
  bottomMd = "calc(7rem - 2px)",
  inline = false,
}: BasemapSelectorProps) {
  const currentOption =
    basemapOptions.find((option) => option.tileUrl === currentBasemap) ||
    basemapOptions[0];

  const isHidden = display === "none";

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            size="icon-lg"
            aria-label="Basemap style"
            className={cn(
              "pointer-events-all border bg-cover shadow-md",
              inline
                ? "relative"
                : "absolute bottom-[4.25rem] left-3.5 z-510 md:bottom-(--basemap-bottom-md) md:left-(--basemap-left-md)",
              currentOption.id === "light"
                ? "border-border"
                : "border-[var(--zeno-neutral-800)]",
              isHidden && "hidden"
            )}
            style={
              {
                backgroundImage: currentOption
                  ? `url(${currentOption.thumbnailUrl})`
                  : undefined,
                "--basemap-bottom-md":
                  typeof bottomMd === "number" ? `${bottomMd}px` : bottomMd,
                "--basemap-left-md":
                  typeof leftMd === "number" ? `${leftMd}px` : leftMd,
              } as React.CSSProperties
            }
          />
        }
      >
        <MapTrifoldIcon
          fill={
            currentOption.id === "light"
              ? "var(--zeno-neutral-600)"
              : "var(--zeno-neutral-50)"
          }
        />
      </PopoverTrigger>
      <PopoverPopup side="top" align="start" className="w-48 max-w-48 p-3">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
            Basemap Style
          </p>
          {basemapOptions.map((option) => {
            const active = option.tileUrl === currentBasemap;
            return (
              <button
                key={option.id}
                type="button"
                className="flex cursor-pointer items-center gap-2 overflow-hidden border-none bg-transparent p-0 text-left transition-colors hover:text-primary"
                onClick={() => onBasemapChange(option.tileUrl)}
              >
                <img
                  src={option.thumbnailUrl}
                  alt={option.name}
                  className={cn(
                    "h-10 w-10 shrink-0 rounded-md border-2 object-cover",
                    active ? "border-primary" : "border-border"
                  )}
                />
                <span
                  className={cn(
                    "mr-auto text-sm font-semibold",
                    active ? "text-primary" : "text-foreground"
                  )}
                >
                  {option.name}
                </span>
                {active && (
                  <CheckIcon fill="var(--zeno-primary-500)" weight="bold" />
                )}
              </button>
            );
          })}
        </div>
      </PopoverPopup>
    </Popover>
  );
}

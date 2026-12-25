import type { ReactNode } from "react";
import { DotsThreeVerticalIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { Menu, MenuPopup, MenuTrigger } from "@/src/shared/ui/coss/menu";

import { ENTITY_KINDS } from "@/src/shared/ui/entity-card";

/** Compact 16px icon styling shared by the area card title actions. */
export const areaActionIconClassName =
  "h-4 w-4 min-h-4 min-w-4 max-h-4 max-w-4 p-0 [&_svg]:h-4 [&_svg]:w-4";

/**
 * Kebab (⋮) menu shell for an area card's title actions: compact trigger,
 * portalled content, and the z-index override in one place — menus opening
 * over the exploration panel column (CATALOG_COLUMN_Z_INDEX = 1095) must sit
 * above it.
 */
export function AreaCardMenu({
  label,
  children,
}: {
  /** Accessible name for the trigger, e.g. `Actions for ${areaName}`. */
  label: string;
  /** The `MenuItem`s to render. */
  children: ReactNode;
}) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={label}
            className={areaActionIconClassName}
            style={{ color: ENTITY_KINDS.area.color }}
            onClick={(e) => e.stopPropagation()}
          />
        }
      >
        <DotsThreeVerticalIcon size={16} color={ENTITY_KINDS.area.color} />
      </MenuTrigger>
      <MenuPopup side="bottom" align="end" className="z-1500">
        {children}
      </MenuPopup>
    </Menu>
  );
}

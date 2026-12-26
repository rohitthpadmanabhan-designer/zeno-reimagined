# Paper Pb8 (`hx-*`) — Horizon component library

Source of truth: [HorizonX · Horizon / Components (Pb8)](https://app.paper.design/file/01MAKPTZN3Z2WESZ168XWJF21J/Pb8).

## Non-destructive adoption

- **`pb8-tokens.css`** sets Paper Oats values (`--primary: #5B6F00`, `--radius-md: 6px`, …). It does not override `--gui-*` or Chakra theme tokens.
- **`hx-*` classes** are separate from **`ax-*`** (Astryx/felt craft). Chat (`section.ax-chat`, `.ax-thread*`, `.ax-composer`) stays frozen. The `/app` top bar uses Pb8 `HxButton`, `HxIconButton`, `HxIcon`, and `hx-nav-item` for Share, New Project, tabs, and icon actions.
- Load **`pb8-app.css`** on the GNW `/app` shell only (`app/app/(chat)/layout.tsx`).

## Visual preview (separate port)

With `NEXT_PUBLIC_ENABLE_DEBUG_TOOLS=true`, open **`/pb8-lab`** (not `/app`):

```bash
# From a worktree on `cursor/paper-pb8-library-3d60` (keeps your :3001 session free)
pnpm dev:pb8-preview   # http://localhost:3002/pb8-lab
```

## Imports

```ts
import { HxButton } from "@/src/shared/ui/hx/HxButton";
import { HxIconButton } from "@/src/shared/ui/hx/HxIconButton";
import { HxTextInput } from "@/src/shared/ui/hx/HxTextInput";
import { HxIcon } from "@/src/shared/ui/hx/HxIcon";
```

## Pb8 in Paper vs repo

| Pb8 component                                                 | In repo             | Notes                                         |
| ------------------------------------------------------------- | ------------------- | --------------------------------------------- |
| HxButton, HxIconButton, HxTextInput, HxIcon, HxBadge, HxToken | `src/shared/ui/hx/` | React + `hx-controls.css`                     |
| HxTopNav tabs                                                 | `.hx-nav-item`      | Map / Dashboards / Docs on `FeltTopBar`       |
| HxToolbar, HxSideNav                                          | —                   | Still `felt-canvas-toolbar.css` / side panels |
| HxCard, HxListItem, HxTreeList                                | —                   | `EntityCard`, `PanelList`, Chakra             |
| HxChatComposer, HxChatMessage                                 | —                   | Frozen `ax-composer` / Agent thread           |
| HxTooltip, HxPopover, HxDialog                                | —                   | Chakra + `tooltip.tsx`                        |
| HxSegmentedControl                                            | —                   | Chakra / custom pills                         |

## Token mapping

| Paper (Pb8)    | `hx-*` runtime             | Felt `ax-*` / `--gui-*`       |
| -------------- | -------------------------- | ----------------------------- |
| `--primary`    | `#5B6F00` (Oats Green 500) | `#788C15` (`--gui-primary`)   |
| `--background` | `#F7F7F2`                  | `--gui-canvas`                |
| `--card`       | `#FFFFFF`                  | `--gui-raised`                |
| `--foreground` | `#292929`                  | `--gui-fg`                    |
| `--radius-md`  | 6px                        | 8px on leftover felt controls |

Chat, composer, and leftover `ax-*` surfaces keep `--gui-*`. Hx controls on the top bar read Paper tokens.

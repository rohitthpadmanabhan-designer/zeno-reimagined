# Paper Pb8 (`hx-*`) — Horizon component library

Source of truth: [HorizonX · Horizon / Components (Pb8)](https://app.paper.design/file/01MAKPTZN3Z2WESZ168XWJF21J/Pb8).

## Non-destructive adoption

- **`pb8-tokens.css`** aliases Paper semantic tokens onto existing `--gui-*` values. It does not override `--gui-*` or Chakra theme tokens.
- **`hx-*` classes** are separate from **`ax-*`** (Astryx/felt craft). New code can import `HxButton`, `HxIconButton`, `HxTextInput`; existing top bar, toolbars, panels, and chat stay on their current CSS until explicitly migrated.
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

| Pb8 component                               | In repo             | Notes                                              |
| ------------------------------------------- | ------------------- | -------------------------------------------------- |
| HxButton, HxIconButton, HxTextInput, HxIcon, HxBadge, HxToken | `src/shared/ui/hx/` | React + `hx-controls.css`                          |
| HxTopNav, HxToolbar, HxSideNav              | —                   | Still `felt-topbar.css`, `felt-canvas-toolbar.css` |
| HxCard, HxListItem, HxTreeList              | —                   | `EntityCard`, `PanelList`, Chakra                  |
| HxChatComposer, HxChatMessage               | —                   | Frozen `ax-composer` / Agent thread                |
| HxTooltip, HxPopover, HxDialog              | —                   | Chakra + `tooltip.tsx`                             |
| HxSegmentedControl                          | —                   | Chakra / custom pills                              |

## Token mapping

| Paper (Pb8)    | GNW runtime                                          |
| -------------- | ---------------------------------------------------- |
| `--primary`    | `var(--gui-primary)` (#788C15 on chat-polish)        |
| `--background` | `var(--gui-canvas)`                                  |
| `--card`       | `var(--gui-raised)`                                  |
| `--foreground` | `var(--gui-fg)`                                      |
| `--radius-md`  | 6px (Pb8 Gui; felt chrome may still use 8px locally) |

Oats light surfaces in `app/components/felt/globalCss.tsx` are reference-only until a coordinated theme pass — not wired globally, to avoid shifting non-map routes.
